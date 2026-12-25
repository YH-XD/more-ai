(() => {
  const data = window.KAIGE_DATA;
  const waUrl = data.config.whatsappUrl;

  const isEventsPage = Boolean(document.body && document.body.dataset.page === 'events');
  const ASSET_ROOT = (document.body && document.body.dataset.root) || '.';
  const viewHome = document.getElementById('view-home');
  const viewLibrary = document.getElementById('view-library');
  const navLinks = document.querySelectorAll('.top-nav .nav-link, .mobile-nav-drawer .mobile-nav-link');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalKicker = document.getElementById('modal-kicker');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalFoot = document.getElementById('modal-foot');
  const toastEl = document.getElementById('toast');

  let currentFilter = 'all';
  let currentQuery = '';
  let toastTimer = null;

  // Active Event Button support
  if (data.config.currentEventUrl) {
    ['header-event-btn', 'hero-event-btn'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.href = data.config.currentEventUrl;
        btn.textContent = data.config.currentEventLabel || '活动报名';
        btn.hidden = false;
      }
    });
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3000);
  }

  // Modal
  function openModal({ kicker, title, html, panelClass = '', hideFoot = false }) {
    const panel = modalBackdrop.querySelector('.modal-panel');
    const classes = panelClass ? String(panelClass).trim().split(/\s+/).filter(Boolean) : [];
    const isEvent = classes.includes('is-event-modal');
    modalBackdrop.classList.toggle('is-event-backdrop', isEvent);
    if (panel) {
      panel.classList.remove('is-portrait', 'is-wide', 'is-claim-modal', 'is-claim-status', 'is-event-modal', 'is-event-success');
      if (classes.length) panel.classList.add(...classes);
    }
    modalKicker.textContent = kicker || '';
    modalTitle.textContent = title || '';
    modalBody.innerHTML = html || '';
    modalFoot.innerHTML = '';
    modalFoot.hidden = Boolean(hideFoot);

    if (!hideFoot) {
      const td = window.__MORE_AI_T__;
      const waBtn = document.createElement('a');
      waBtn.href = getDefaultWaUrl();
      waBtn.target = '_blank';
      waBtn.rel = 'noopener noreferrer';
      waBtn.className = 'btn-primary';
      waBtn.dataset.waIntent = 'general';
      waBtn.dataset.waLoc = '弹窗底部';
      waBtn.textContent = td ? td.modalWa : 'WhatsApp 聊聊合作';
      modalFoot.appendChild(waBtn);

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'btn-ghost';
      closeBtn.textContent = td ? td.modalClose : '关闭';
      closeBtn.addEventListener('click', closeModal);
      modalFoot.appendChild(closeBtn);
    }

    modalBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const panel = modalBackdrop.querySelector('.modal-panel');
    modalBackdrop.classList.remove('is-event-backdrop');
    if (panel) panel.classList.remove('is-portrait', 'is-wide', 'is-claim-modal', 'is-claim-status', 'is-event-modal', 'is-event-success');
    modalBackdrop.hidden = true;
    modalBody.innerHTML = '';
    modalFoot.hidden = false;
    document.body.style.overflow = '';
    activeClaimModalState = null;
    if (modalSubmitState) {
      clearTimeout(modalSubmitState.timerId);
      modalSubmitState = null;
    }
    activeArticleId = null;
    if (activeEventModal || eventDeepLinkActive) {
      eventDeepLinkDismissed = true;
      eventDeepLinkActive = false;
    }
    activeEventModal = null;
    activeEventStatusKind = null;
    if (eventWaRedirectTimer) {
      clearTimeout(eventWaRedirectTimer);
      eventWaRedirectTimer = null;
    }
  }

  document.getElementById('modal-close').addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modalBackdrop.hidden) closeModal();
  });

  function setActiveNav(sectionId) {
    navLinks.forEach((l) => {
      const match =
        (sectionId === 'library' && (l.dataset.nav === 'knowledge' || l.dataset.route === 'library')) ||
        l.dataset.nav === sectionId;
      l.classList.toggle('is-active', Boolean(match));
    });
  }

  // Navigation & View Switching
  function showLibrary(pushHash = true) {
    viewHome.hidden = true;
    viewLibrary.hidden = false;
    document.body.classList.add('is-subview');
    hideFolderShelf();
    setActiveNav('library');
    if (pushHash && window.location.hash !== '#library') {
      history.pushState(null, '', '#library');
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function scrollToSection(sectionId, pushHash = true) {
    const wasHidden = viewHome.hidden;
    viewHome.hidden = false;
    viewLibrary.hidden = true;
    document.body.classList.remove('is-subview');
    setActiveNav(sectionId === 'top' ? '' : sectionId);
    if (wasHidden) recalcFolderSticky();

    const hash = sectionId === 'top' ? '#top' : `#${sectionId}`;
    if (pushHash && window.location.hash !== hash) {
      history.pushState(null, '', hash);
    }

    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: wasHidden ? 'instant' : 'smooth' });
      updateFolderShelf('');
      return;
    }

    const el = document.getElementById(sectionId);
    if (el) {
      const naturalTop = typeof folderNaturalTops[sectionId] === 'number'
        ? folderNaturalTops[sectionId]
        : el.getBoundingClientRect().top + window.scrollY;
      const assumeCollapsed = window.innerWidth <= 768 && naturalTop > 120;
      const headerOffset = getStickyTop(assumeCollapsed);
      const y = naturalTop - headerOffset;
      window.scrollTo({ top: Math.max(0, y), behavior: wasHidden ? 'instant' : 'smooth' });
    }
  }

  function syncFromHash() {
    if (!viewHome || !viewLibrary) return;
    const raw = (window.location.hash || '#top').replace(/^#/, '');
    if (raw === 'events' && !requestedEventId) {
      const dest = new URL('./events/', window.location.href);
      dest.search = window.location.search;
      if (!dest.searchParams.get('partner') && typeof window.getMoreAiCurrentPartner === 'function') {
        const curPartner = window.getMoreAiCurrentPartner();
        if (curPartner) dest.searchParams.set('partner', curPartner);
      }
      window.location.replace(dest.href);
      return;
    }
    if (raw === 'library') {
      showLibrary(false);
    } else if (['events', 'about', 'solutions', 'teaching', 'projects', 'knowledge', 'cooperate', 'contact'].includes(raw)) {
      scrollToSection(raw, false);
    } else {
      viewHome.hidden = false;
      viewLibrary.hidden = true;
      document.body.classList.remove('is-subview');
      navLinks.forEach((l) => l.classList.remove('is-active'));
      recalcFolderSticky();
      updateScrollSpy();
    }
  }

  // Mobile Menu Drawer
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileNavDrawer = document.getElementById('mobile-nav-drawer');
  function closeMobileMenu() {
    if (mobileNavDrawer && !mobileNavDrawer.hidden) {
      mobileNavDrawer.hidden = true;
      if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
    }
  }
  if (mobileMenuBtn && mobileNavDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const nextOpen = mobileNavDrawer.hidden;
      mobileNavDrawer.hidden = !nextOpen;
      mobileMenuBtn.setAttribute('aria-expanded', String(nextOpen));
      if (nextOpen) updateScrollSpy();
    });
    const mobileAdminLink = document.getElementById('mobile-nav-admin');
    if (mobileAdminLink) {
      mobileAdminLink.addEventListener('click', () => closeMobileMenu());
    }
  }

  document.addEventListener('click', (e) => {
    const navEl = e.target.closest('[data-nav]');
    if (navEl) {
      const hrefAttr = navEl.getAttribute('href') || '';
      if (hrefAttr && !hrefAttr.startsWith('#')) {
        closeMobileMenu();
        return;
      }
      e.preventDefault();
      closeMobileMenu();
      scrollToSection(navEl.dataset.nav);
      return;
    }
    const inquireEl = e.target.closest('[data-inquire]');
    if (inquireEl) {
      e.preventDefault();
      closeMobileMenu();
      const rawTopic = inquireEl.dataset.inquire || '';
      if (inquireEl.classList.contains('m-bar-claim')) {
        trackEvent('bottom_bar', 'bottom_bar:claim', '手机底部栏 · 领取');
      }
      if (isClaimTopic(rawTopic)) {
        const src = inquireEl.classList.contains('promo-bar')
          ? '公告条'
          : inquireEl.classList.contains('btn-gift-hero')
            ? '首屏按钮'
            : inquireEl.classList.contains('skill-drop-all-btn')
              ? '卡片'
              : inquireEl.classList.contains('m-bar-claim')
                ? '底部栏'
                : '其他';
        openClaimModal({ isAll: true, topic: rawTopic, skillIdx: null, fromFlow: false, source: src });
      } else {
        openInquiryWithTopic(rawTopic);
      }
      return;
    }
    const routeEl = e.target.closest('[data-route]');
    if (routeEl && routeEl.dataset.route === 'library') {
      e.preventDefault();
      closeMobileMenu();
      showLibrary();
      return;
    }
    const docEl = e.target.closest('[data-doc-id]');
    if (docEl) {
      e.preventDefault();
      handleDocAction(docEl.dataset.docId);
      return;
    }
    const vidEl = e.target.closest('[data-video-idx]');
    if (vidEl) {
      e.preventDefault();
      openVideoModal(Number(vidEl.dataset.videoIdx));
      return;
    }
    const waLink = e.target.closest('a[href*="wa.me"]');
    if (waLink) {
      const loc = waLink.dataset.waLoc || (waLink.textContent || 'WhatsApp 按钮').trim();
      const intent = waLink.dataset.waIntent || 'general';
      if (waLink.classList.contains('m-bar-wa')) {
        trackEvent('bottom_bar', 'bottom_bar:whatsapp', '手机底部栏 · WhatsApp');
      }
      const label = `${loc} [${intent}]`.slice(0, 180);
      trackEvent('click_whatsapp', `wa:${intent}:${loc}`.slice(0, 120), label);
      return;
    }
    const socialLink = e.target.closest('[data-social-id]');
    if (socialLink) {
      const sid = socialLink.dataset.socialId;
      const sname = socialLink.dataset.socialName || sid;
      const sloc = socialLink.dataset.socialLoc || '页脚';
      trackEvent('click_social', `social:${sid}`, `${sname}（${sloc}）`);
    }
  });

  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  window.addEventListener('hashchange', syncFromHash);

  // 3｜AI 业务方案
  function solutionIconSvg(kind) {
    if (kind === 'chat') {
      return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" fill="#FFE2CE" fill-opacity="0.65"/><path d="M8.5 11.5h7"/><path d="M8.5 14.5h4.5"/></svg>`;
    }
    if (kind === 'assistant') {
      return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3" fill="#FFE2CE" fill-opacity="0.65"/><path d="M8.5 8.5h7"/><path d="M8.5 12.5h7"/><path d="M8.5 16.5h4.5"/></svg>`;
    }
    return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3" fill="#FFE2CE" fill-opacity="0.65"/><path d="M7 15l3-3 2.5 2.5L17 10"/><circle cx="17" cy="10" r="1.4" fill="currentColor"/></svg>`;
  }

  // 首屏右侧：Skill 大放送（10 个行业 AI 助理，直接读取 data.js）
  function openSkillFlowModal(idx) {
    const skills = data.skills || [];
    const sk = skills[idx];
    if (!sk) return;
    trackEvent('view_skill', `skill:${sk.industry}-${sk.title}`, `${sk.industry}｜${sk.title}`);
    const flowHtml = (sk.flow || [])
      .map(
        (st, sIdx) => `
        <div class="skill-flow-node ${sIdx === sk.flow.length - 1 ? 'is-final' : ''}">
          <span class="skill-flow-num">${st.step}</span>
          <div class="skill-flow-text">
            <strong>${st.name}</strong>
            <span>${st.detail}</span>
          </div>
        </div>
        ${sIdx < sk.flow.length - 1 ? '<div class="skill-flow-conn" aria-hidden="true">↓</div>' : ''}`
      )
      .join('');
    const td = window.__MORE_AI_T__;
    activeClaimModalState = null;
    openModal({
      kicker: td ? td.skillModalKicker : '🎁 Skill 大放送',
      title: `${sk.industry} · ${sk.title}`,
      html: `
        <div class="skill-detail-summary">
          <span class="skill-detail-ind">${sk.industry}</span>
          <h4 class="skill-detail-heading">${sk.title}</h4>
          <p class="skill-detail-desc">${sk.desc}</p>
        </div>
        <div class="skill-flow-box">
          <div class="skill-flow-head">
            <span class="skill-flow-badge">${td ? td.skillFlowBadge : '✦ 简单运作流程'}</span>
            <span class="skill-flow-io-mini">${sk.input} → ${sk.output}</span>
          </div>
          <div class="skill-flow-steps">${flowHtml}</div>
        </div>
        <p class="skill-detail-tip">${td ? td.skillModalTip(sk.industry, sk.title) : `想直接拿这套「${sk.industry} · ${sk.title}」的 Skill，或想看怎么套用到你的公司流程，点下方按钮留个名字即可。`}</p>`
    });
    const primaryBtn = modalFoot.querySelector('.btn-primary');
    if (primaryBtn) {
      const claimBtn = document.createElement('button');
      claimBtn.type = 'button';
      claimBtn.className = 'btn-primary';
      claimBtn.textContent = td ? td.skillModalBtn(sk.title) : `🎁 免费领取「${sk.title}」→`;
      claimBtn.addEventListener('click', () => {
        openClaimModal({ isAll: false, skillIdx: idx, fromFlow: true, source: '行业弹窗' });
      });
      primaryBtn.replaceWith(claimBtn);
    }
  }

  function renderHeroSkillDrop() {
    const grid = document.getElementById('skill-drop-grid');
    if (!grid) return;
    const skills = data.skills || [];
    const lang = getLang();
    const ariaSuffix = lang === 'en' ? ', tap for details' : lang === 'ms' ? ', tekan untuk butiran' : '，点击查看详情';
    grid.innerHTML = skills
      .map(
        (sk, idx) => `
      <button type="button" class="skill-drop-card" data-skill-idx="${idx}" aria-label="${escapeAttr(sk.industry)}：${escapeAttr(sk.title)}${ariaSuffix}">
        <span class="skill-drop-top">
          <span class="skill-drop-ind">${sk.industry}</span>
          <span class="skill-drop-arrow" aria-hidden="true">↗</span>
        </span>
        <strong class="skill-drop-name">${sk.title}</strong>
        <span class="skill-drop-out">→ ${sk.output}</span>
      </button>`
      )
      .join('');

    grid.querySelectorAll('.skill-drop-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        openSkillFlowModal(Number(btn.dataset.skillIdx));
      });
    });

    // Mobile expand/collapse (first 4 vs all 10)
    const moreBtn = document.getElementById('skill-drop-more-btn');
    if (moreBtn && !moreBtn.dataset.bound) {
      moreBtn.dataset.bound = '1';
      moreBtn.addEventListener('click', () => {
        const expanded = grid.classList.toggle('is-expanded');
        moreBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        const lang = window.__MORE_AI_LANG__ || 'zh';
        if (lang === 'en') moreBtn.textContent = expanded ? 'Show Fewer ↑' : 'View All 10 Industries ↓';
        else if (lang === 'ms') moreBtn.textContent = expanded ? 'Tutup Sebahagian ↑' : 'Lihat Semua 10 Industri ↓';
        else moreBtn.textContent = expanded ? '收起部分行业 ↑' : '看全部 10 个行业 ↓';
        recalcFolderSticky();
      });
    }

    // Subtle 2-second spotlight cycling across the 10 Skill cards (one at a time, pauses on hover)
    if (window._skillSpotTimer) clearInterval(window._skillSpotTimer);
    const cards = Array.from(grid.querySelectorAll('.skill-drop-card'));
    if (cards.length > 0) {
      let spotIdx = 0;
      const panel = document.getElementById('skill-drop-panel');
      if (panel && !panel.dataset.spotBound) {
        panel.dataset.spotBound = '1';
        window._skillSpotPaused = false;
        panel.addEventListener('mouseenter', () => {
          window._skillSpotPaused = true;
          grid.querySelectorAll('.skill-drop-card').forEach((c) => c.classList.remove('is-spotlight'));
        });
        panel.addEventListener('mouseleave', () => {
          window._skillSpotPaused = false;
        });
      }
      const applySpot = () => {
        if (window._skillSpotPaused || viewHome.hidden) return;
        const limit = window.innerWidth <= 768 && !grid.classList.contains('is-expanded') ? 4 : cards.length;
        cards.forEach((c) => c.classList.remove('is-spotlight'));
        if (cards[spotIdx % limit]) {
          cards[spotIdx % limit].classList.add('is-spotlight');
        }
        spotIdx = (spotIdx + 1) % limit;
      };
      applySpot();
      window._skillSpotTimer = setInterval(applySpot, 2000);
    }
  }

  function renderSolutions() {
    const el = document.getElementById('solutions-grid');
    if (!el) return;
    el.innerHTML = data.solutions
      .map(
        (s) => {
          const shortName = (s.title || '').split('｜')[0].trim();
          const btnLabel = shortName ? `了解 ${shortName} 方案 →` : '了解这个方案 →';
          const intent = s.id || 'general';
          const waHref = buildWaUrl(intent);
          return `
      <article class="item-card solution-card">
        <div>
          <div class="solution-top">
            <span class="solution-icon" aria-hidden="true">${solutionIconSvg(s.icon)}</span>
            <span class="badge">${s.tag}</span>
          </div>
          <h3>${s.title}</h3>
          <p>${s.summary}</p>
        </div>
        <div class="card-actions solution-actions">
          <a href="${escapeAttr(waHref)}" class="btn-ghost solution-cta" target="_blank" rel="noopener noreferrer" data-wa-intent="${escapeAttr(intent)}" data-wa-loc="${escapeAttr(`业务方案·${s.code || intent}`)}">
            ${btnLabel}
          </a>
        </div>
      </article>`;
        }
      )
      .join('');
  }

  // 5｜MORE AI 实战项目
  function wfNodeIcon(badge) {
    if (badge === '入口' || badge === 'Entry' || badge === 'Masuk') {
      return {
        tone: 'is-orange',
        svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a1 1 0 0 0 1 1h2l4 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>`
      };
    }
    if (badge === 'AI CS') {
      return {
        tone: 'is-wa',
        svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><path d="M8.5 11.5h7"/><path d="M8.5 14.5h4.5"/></svg>`
      };
    }
    if (badge === 'Google Sheets') {
      return {
        tone: 'is-sheets',
        svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/></svg>`
      };
    }
    if (badge === 'Google Calendar') {
      return {
        tone: 'is-cal',
        svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/><path d="M9 15l2 2 4-4"/></svg>`
      };
    }
    return {
      tone: 'is-orange',
      svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8"/><path d="M8 12h8"/><path d="M8 16h5"/></svg>`
    };
  }

  function socialIconSvg(id) {
    if (id === 'tiktok') {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V8.96a6.33 6.33 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 10.82 4.48 6.3 6.3 0 0 0 1.85-4.48V8.7a8.18 8.18 0 0 0 4.77 1.52V6.78a4.85 4.85 0 0 1-1-.09z"/></svg>`;
    }
    if (id === 'youtube') {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8zM9.6 15.57V8.43L15.82 12 9.6 15.57z"/></svg>`;
    }
    if (id === 'instagram') {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg>`;
    }
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.33-.04-1.56-.14-2.86-.14-2.72 0-4.64 1.66-4.64 4.7v2.8H7v4h3V22h4v-8.5z"/></svg>`;
  }

  function activeSocials() {
    return ((data.config && data.config.socials) || []).filter((s) => s && s.url && s.url.trim());
  }

  function renderFooterSocials() {
    const el = document.getElementById('footer-social-links');
    if (!el) return;
    const list = activeSocials();
    const row = el.closest('.site-footer-social-row');
    if (!list.length) {
      if (row) row.hidden = true;
      return;
    }
    if (row) row.hidden = false;
    el.innerHTML = list
      .map(
        (s) => `
      <a
        href="${s.url}"
        class="social-pill is-${s.id}"
        target="_blank"
        rel="noopener noreferrer"
        data-social-id="${s.id}"
        data-social-name="${s.name}"
        data-social-loc="页脚"
      >${socialIconSvg(s.id)}<span>${s.action}</span><span class="ext-arrow" aria-hidden="true">↗</span></a>`
      )
      .join('');
  }

  function renderProjectVisual(p) {
    if (p.visualType === 'videos') {
      const videoSocials = activeSocials().filter((s) => s.inVideo);
      const socialBarHtml = videoSocials.length
        ? `
        <div class="video-social-nudge">
          <p class="video-nudge-text">喜欢的话，到 TikTok 或 YouTube 看更多、点个赞：</p>
          <div class="video-nudge-links">
            ${videoSocials
              .map(
                (s) => `
              <a
                href="${s.url}"
                class="social-pill is-${s.id}"
                target="_blank"
                rel="noopener noreferrer"
                data-social-id="${s.id}"
                data-social-name="${s.name}"
                data-social-loc="短视频区"
              >${socialIconSvg(s.id)}<span>${s.action}</span><span class="ext-arrow" aria-hidden="true">↗</span></a>`
              )
              .join('')}
          </div>
        </div>`
        : '';

      return `
        <div class="video-showcase">
          ${(p.videos || [])
            .map(
              (v, idx) => `
            <button
              type="button"
              class="video-demo-card is-playable"
              data-video-idx="${idx}"
              aria-label="播放 ${v.ep} ${v.title}"
            >
              <div class="video-thumb is-lazy-poster">
                <span class="play-badge" aria-hidden="true">▶</span>
                <span class="video-ep">${v.ep}</span>
                <span class="video-play-hint">点击播放</span>
              </div>
              <div class="video-meta">
                <strong>${v.title}</strong>
                <span>${v.stages}</span>
              </div>
            </button>`
            )
            .join('')}
        </div>${socialBarHtml}`;
    }

    const canvasTitle =
      p.visualType === 'flow-wa' ? '自动化流程 · WhatsApp 报名' : '自动化流程 · 咨询预约管理';

    return `
      <div class="wf-canvas">
        <div class="wf-canvas-bar">
          <div class="wf-dots" aria-hidden="true">
            <i class="dot-r"></i><i class="dot-y"></i><i class="dot-g"></i>
          </div>
          <span class="wf-canvas-title">${canvasTitle}</span>
          <span class="wf-status-pill"><i aria-hidden="true"></i>自动运行</span>
        </div>

        <div class="wf-timeline">
          ${(p.steps || [])
            .map((st, i) => {
              const icon = wfNodeIcon(st.badge);
              const isLast = i === p.steps.length - 1;
              return `
              <div class="wf-node ${isLast ? 'is-last' : ''}">
                <div class="wf-rail" aria-hidden="true">
                  <span class="wf-icon-tile ${icon.tone}">${icon.svg}</span>
                  ${!isLast ? '<span class="wf-line"></span>' : ''}
                </div>
                <div class="wf-card">
                  <div class="wf-card-top">
                    <span class="wf-step-num">STEP 0${i + 1}</span>
                    <span class="wf-tool-pill ${icon.tone}">${st.badge}</span>
                  </div>
                  <strong class="wf-card-title">${st.title}</strong>
                  <p class="wf-card-desc">${st.desc}</p>
                </div>
              </div>`;
            })
            .join('')}
        </div>
      </div>`;
  }

  function openVideoModal(idx) {
    const vidProj = data.projects.find((p) => p.visualType === 'videos');
    const v = vidProj && vidProj.videos && vidProj.videos[idx];
    if (!v) return;
    trackEvent('play_video', `video:${v.ep}`, `${v.ep} ${v.title}`);

    const renderWithPlayer = (useLocal) => {
      const playerHtml = useLocal
        ? `<video src="${v.localSrc}" controls autoplay muted playsinline></video><button type="button" class="video-unmute-btn">🔊 Tap for sound</button>`
        : `<iframe src="https://drive.google.com/file/d/${v.driveId}/preview" allow="autoplay; fullscreen" allowfullscreen title="${v.ep} ${v.title}"></iframe>`;

      openModal({
        kicker: `AI 短视频成片 · ${v.ep}`,
        title: v.title,
        panelClass: 'is-portrait',
        html: `
          <div class="video-modal-player">${playerHtml}</div>
          <div class="video-modal-caption">
            <span>制作流程：${v.stages}</span>
            ${
              !useLocal && v.driveUrl
                ? `<a href="${v.driveUrl}" target="_blank" rel="noopener noreferrer" class="text-action">在 Google Drive 打开 ↗</a>`
                : '<span>本地高清原生播放</span>'
            }
          </div>`
      });

      if (useLocal) {
        const vidEl = modalBody.querySelector('video');
        const unmuteBtn = modalBody.querySelector('.video-unmute-btn');
        const panel = modalBackdrop.querySelector('.modal-panel');
        if (vidEl) {
          vidEl.muted = true;
          if (unmuteBtn) {
            const hideUnmute = () => {
              unmuteBtn.hidden = true;
            };
            unmuteBtn.addEventListener('click', () => {
              vidEl.muted = false;
              if (vidEl.volume === 0) vidEl.volume = 1;
              vidEl.play().catch(() => {});
              hideUnmute();
            });
            vidEl.addEventListener('volumechange', () => {
              if (!vidEl.muted && vidEl.volume > 0) {
                hideUnmute();
              }
            });
          }
          if (panel) {
            vidEl.addEventListener('loadedmetadata', () => {
              if (vidEl.videoWidth > vidEl.videoHeight) {
                panel.classList.remove('is-portrait');
              }
            });
          }
        }
      }
    };

    if (v.localSrc && window.location.protocol !== 'file:') {
      fetch(v.localSrc, { method: 'HEAD' })
        .then((res) => renderWithPlayer(res.ok))
        .catch(() => renderWithPlayer(false));
    } else {
      renderWithPlayer(false);
    }
  }

  function renderProjects() {
    const el = document.getElementById('projects-list');
    if (!el) return;
    const lang = getLang();
    const miniFlows = [
      lang === 'en' ? 'Ads / Invites → AI CS → Google Sheets' : lang === 'ms' ? 'Iklan / Jemputan → AI CS → Google Sheets' : '广告 / 邀约 → AI 客服 → Google Sheets',
      lang === 'en' ? 'Booking → Google Calendar → Google Sheets' : lang === 'ms' ? 'Tempahan → Google Calendar → Google Sheets' : '预约登记 → Google Calendar → Google Sheets',
      lang === 'en' ? 'Topic → Script → Final Cut' : lang === 'ms' ? 'Topik → Skrip → Video Siap' : '选题 → 脚本 → 成片'
    ];
    const expandTxt = lang === 'en' ? 'See full workflow ↓' : lang === 'ms' ? 'Lihat aliran penuh ↓' : '展开看完整流程 ↓';
    const collapseTxt = lang === 'en' ? 'Collapse ↑' : lang === 'ms' ? 'Tutup ↑' : '收起 ↑';

    el.innerHTML = data.projects
      .map((p, idx) => {
        const isDefaultOpen = idx === 0;
        const miniVideosHtml =
          p.visualType === 'videos' && Array.isArray(p.videos)
            ? `<div class="m-proj-mini-videos">${p.videos
                .map(
                  (v, vIdx) => `
                <button type="button" class="m-proj-mini-vid" data-video-idx="${vIdx}" aria-label="${lang === 'en' ? 'Play' : lang === 'ms' ? 'Main' : '播放'} ${v.ep}">
                  <span class="m-proj-mini-vid-play">▶ ${v.ep}</span>
                </button>`
                )
                .join('')}</div>`
            : '';

        return `
      <article class="project-card ${isDefaultOpen ? 'is-m-expanded' : ''}" data-proj-idx="${idx}">
        <div class="project-copy">
          <div class="card-meta">
            <span class="badge">${p.tag}</span>
            <span class="card-num">PROJECT 0${idx + 1}</span>
          </div>
          <h3>${p.title}</h3>
          <p>${p.summary}</p>
          <div class="m-proj-summary-bar">
            <div class="m-proj-mini-flow">${miniFlows[idx] || ''}</div>
            ${miniVideosHtml}
            <button type="button" class="m-proj-toggle-btn" aria-expanded="${isDefaultOpen ? 'true' : 'false'}">
              ${isDefaultOpen ? collapseTxt : expandTxt}
            </button>
          </div>
        </div>
        <div class="project-visual"><div class="project-visual-inner">
          ${renderProjectVisual(p)}
          ${
            idx === 0
              ? `
            <div class="proof-shots-grid">
              <button type="button" class="proof-shot-card" data-proof-src="./assets/proof-aics.jpg" data-proof-title="MORE AI 真实 WhatsApp AI 客服执行截图" data-proof-note="说明：已隐藏平台标识、手机号与账户余额，仅展示 AI 自动识别客户称呼并通过 WhatsApp 发送海报与文案的真实记录。" aria-label="点击放大查看真实 AI 客服执行截图">
                <div class="proof-shot-head">
                  <span class="proof-shot-badge">● AI 客服实拍</span>
                  <span class="proof-shot-zoom">放大 ↗</span>
                </div>
                <div class="proof-shot-img-wrap">
                  <img src="./assets/proof-aics.jpg" alt="MORE AI 真实 WhatsApp AI 客服自动发送海报与个性化称呼截图" loading="lazy" />
                </div>
                <p class="proof-shot-cap">AI 自动识别称呼并从 WhatsApp 发出海报与文案（已去敏）</p>
              </button>
              <button type="button" class="proof-shot-card" data-proof-src="./assets/proof-sheets.jpg" data-proof-title="MORE AI 真实 Google Sheets 客户记录表" data-proof-note="说明：表格中的姓名与电话列已提前隐藏，仅展示真实的触发代号、客户咨询需求、是否已发 Landing Page 与跟进备注。" aria-label="点击放大查看真实 Google Sheets 客户记录表截图">
                <div class="proof-shot-head">
                  <span class="proof-shot-badge">● Sheets 实拍</span>
                  <span class="proof-shot-zoom">放大 ↗</span>
                </div>
                <div class="proof-shot-img-wrap">
                  <img src="./assets/proof-sheets.jpg" alt="MORE AI 真实 Google Sheets 客户发送记录与报名状态表（已隐藏姓名与电话）" loading="lazy" />
                </div>
                <p class="proof-shot-cap">自动记录代号（MORE1–MORE7）、意向与跟进状态（已去敏）</p>
              </button>
            </div>`
              : ''
          }
        </div></div>
      </article>`;
      })
      .join('');

    const hydrateProjectMedia = (card) => {
      if (!card) return;
      card.querySelectorAll('img[data-lazy-src]').forEach((img) => {
        img.src = img.dataset.lazySrc;
        img.removeAttribute('data-lazy-src');
      });
    };

    // Defer collapsed project images on mobile; hydrate immediately on desktop
    if (window.innerWidth <= 768) {
      el.querySelectorAll('.project-card:not(.is-m-expanded) .project-visual img[src]').forEach((img) => {
        img.dataset.lazySrc = img.getAttribute('src');
        img.removeAttribute('src');
      });
    }

    el.querySelectorAll('.m-proj-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.project-card');
        if (!card) return;
        const expanded = card.classList.toggle('is-m-expanded');
        if (expanded) hydrateProjectMedia(card);
        btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        const curLang = getLang();
        const eTxt = curLang === 'en' ? 'See full workflow ↓' : curLang === 'ms' ? 'Lihat aliran penuh ↓' : '展开看完整流程 ↓';
        const cTxt = curLang === 'en' ? 'Collapse ↑' : curLang === 'ms' ? 'Tutup ↑' : '收起 ↑';
        btn.textContent = expanded ? cTxt : eTxt;
        const pIdx = Number(card.dataset.projIdx || 0) + 1;
        trackEvent(
          'expand_project',
          `project:0${pIdx}:${expanded ? 'expand' : 'collapse'}`,
          `PROJECT 0${pIdx} · ${expanded ? '展开' : '收起'}`
        );
        setTimeout(() => {
          recalcFolderSticky();
          updateScrollSpy();
        }, 300);
      });
    });

    el.querySelectorAll('.proof-shot-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.dataset.proofSrc;
        const title = btn.dataset.proofTitle || '真实运行截图';
        const note = btn.dataset.proofNote || '说明：客户隐私信息已提前隐藏。';
        openModal({
          kicker: '真实项目实证 · 隐私已去敏',
          title,
          panelClass: 'is-wide',
          html: `
            <div class="proof-lightbox-wrap">
              <img src="${src}" alt="${title}" />
            </div>
            <p class="proof-lightbox-note">${note}</p>`
        });
      });
    });
  }

  // 常见问题（放在 #cooperate 里、#wa-quick-box 前面，默认收起）
  const FAQ_COPY = {
    zh: {
      heading: '常见问题',
      items: [
        { q: 'MORE AI 可以怎样帮助我的生意？', a: '我们帮助企业运用 AI 处理客户咨询、日常运营和客户跟进，也帮助创业者把专业经验做成有商业价值的产品与服务。' },
        { q: '我没有 AI 基础，也不会 Coding，可以吗？', a: '可以。不需要会编程，我们从简单、实际的商业应用开始，让你一步步掌握。' },
        { q: '我的行业或小公司适合用 AI 吗？', a: '个人创业者、中小企业，以及餐饮、零售、批发等行业，很多重复性工作都可以先交给 AI 帮忙。告诉我们你现在怎么做，我们帮你看从哪一步开始。' },
        { q: '我已经会用 ChatGPT，还有必要学吗？', a: '有。你可以进一步学习搭建专属 AI 助理和自动化流程，把 AI 用在实际生意上。' },
        { q: '10 个行业 AI 助理真的免费吗？', a: '是的，10 个全部免费送。在这个网站申请，约 10 分钟示范，之后用邮件寄给你，附使用说明。你用的 AI 平台如果有收费，是那个平台的费用。' },
        { q: 'AI 会算错吗？公司资料安全吗？', a: 'AI 有可能出错，结果要核对后才使用。上传前请先拿掉电话、身份证号、银行账号等敏感资料，并检查 AI 平台的隐私设置。' },
        { q: '搭建企业 AI 系统要多少钱、多久？', a: '一般项目在需求和资料确认后，约需 7–15 天。费用和实际时间按系统复杂程度评估。' },
        { q: '我可以通过 AI 创造收入吗？', a: '可以探索提供 AI 服务、帮企业做自动化，或把专业经验做成 AI Skill。实际收入因个人执行和市场需求而异，不保证。' }
      ]
    },
    en: {
      heading: 'Common questions',
      items: [
        { q: 'How can MORE AI help my business?', a: 'We help businesses use AI for customer enquiries, daily operations and follow-ups, and help entrepreneurs turn their expertise into products and services with commercial value.' },
        { q: 'I have no AI background and cannot code. Is that OK?', a: 'Yes. No coding is needed. We start with simple, practical business uses and you learn step by step.' },
        { q: 'Is AI suitable for my industry or small company?', a: 'Solo founders, SMEs, food and beverage, retail, wholesale and others all have repetitive work AI can help with. Tell us how you work now and we will look at where to start.' },
        { q: 'I already use ChatGPT. Is it still worth learning?', a: 'Yes. You can go further and learn to build your own AI assistants and automated workflows for real business use.' },
        { q: 'Are the 10 industry AI assistants really free?', a: 'Yes, all 10 are free. Apply on this website, book a 10-minute demo, and we will email it to you with a usage guide. If your AI platform charges a fee, that fee is from that platform.' },
        { q: 'Can AI make mistakes? Is my company data safe?', a: 'AI can be wrong, so check results before using them. Remove phone, IC and bank account numbers before uploading, and check the privacy settings of your AI platform.' },
        { q: 'How much does a business AI system cost and how long does it take?', a: 'A typical project takes about 7–15 days after requirements and materials are confirmed. Cost and actual timing depend on how complex the system is.' },
        { q: 'Can I earn income with AI?', a: 'You can explore offering AI services, building automation for businesses, or turning your expertise into an AI Skill. Income depends on your execution and market demand and is not guaranteed.' }
      ]
    },
    ms: {
      heading: 'Soalan lazim',
      items: [
        { q: 'Bagaimana MORE AI boleh membantu bisnes saya?', a: 'Kami membantu perniagaan menggunakan AI untuk pertanyaan pelanggan, operasi harian dan susulan pelanggan, serta membantu usahawan menjadikan kepakaran mereka produk dan perkhidmatan bernilai komersial.' },
        { q: 'Saya tiada asas AI dan tidak tahu coding. Boleh?', a: 'Boleh. Tidak perlu coding. Kita mula dengan kegunaan bisnes yang mudah dan praktikal, anda belajar langkah demi langkah.' },
        { q: 'Adakah AI sesuai untuk industri atau syarikat kecil saya?', a: 'Usahawan individu, PKS, makanan dan minuman, runcit, borong dan lain-lain ada banyak kerja berulang yang boleh dibantu AI. Beritahu kami cara anda bekerja sekarang dan kami lihat di mana patut bermula.' },
        { q: 'Saya sudah guna ChatGPT. Perlukah belajar lagi?', a: 'Perlu. Anda boleh belajar membina pembantu AI sendiri dan aliran kerja automatik untuk kegunaan bisnes sebenar.' },
        { q: 'Betulkah 10 Pembantu AI industri itu percuma?', a: 'Betul, kesemua 10 diberikan percuma. Mohon di laman web ini, tempah demo 10 minit, dan kami akan hantar melalui e-mel bersama panduan penggunaan. Jika platform AI anda mengenakan bayaran, bayaran itu daripada platform tersebut.' },
        { q: 'Bolehkah AI tersilap? Adakah data syarikat selamat?', a: 'AI boleh tersilap, jadi semak hasil sebelum guna. Buang nombor telefon, IC dan akaun bank sebelum memuat naik, dan semak tetapan privasi platform AI anda.' },
        { q: 'Berapa kos dan masa untuk membina sistem AI syarikat?', a: 'Projek biasa mengambil kira-kira 7–15 hari selepas keperluan dan bahan disahkan. Kos dan masa sebenar bergantung pada tahap kerumitan sistem.' },
        { q: 'Bolehkah saya menjana pendapatan dengan AI?', a: 'Anda boleh meneroka perkhidmatan AI, membina automasi untuk perniagaan, atau menjadikan kepakaran anda satu AI Skill. Pendapatan bergantung pada usaha anda dan permintaan pasaran, dan tidak dijamin.' }
      ]
    }
  };

  function renderFaq() {
    const el = document.getElementById('faq-block');
    if (!el) return;
    const lang = getLang();
    const f = FAQ_COPY[lang] || FAQ_COPY.zh;
    el.innerHTML = `
      <h3 class="faq-heading">${f.heading}</h3>
      <div class="faq-list">
        ${f.items
          .map(
            (item) => `
          <details class="faq-item">
            <summary class="faq-question">${item.q}</summary>
            <p class="faq-answer">${item.a}</p>
          </details>`
          )
          .join('')}
      </div>`;

    const faqItems = el.querySelectorAll('.faq-item');
    faqItems.forEach((item) => {
      item.addEventListener('toggle', () => {
        if (!item.open) return;
        faqItems.forEach((other) => {
          if (other !== item) other.open = false;
        });
        const top = item.getBoundingClientRect().top;
        if (top < 80) window.scrollBy(0, top - 80);
      });
    });
  }

  // 6｜怎么合作
  function renderCooperate() {
    const el = document.getElementById('cooperate-grid');
    if (!el) return;
    el.innerHTML = data.cooperateWays
      .map(
        (c) => {
          const intent = c.id || 'general';
          const waHref = buildWaUrl(intent);
          return `
      <article class="item-card coop-way-card">
        <div>
          <div class="card-meta">
            <span class="badge">${(window.__MORE_AI_T__ && window.__MORE_AI_T__.coopOption) ? window.__MORE_AI_T__.coopOption(c.num) : `合作方式 ${c.num}`}</span>
          </div>
          <h3>${c.title}</h3>
          <p>${c.summary}</p>
        </div>
        <div class="card-actions">
          <a
            href="${escapeAttr(waHref)}"
            class="btn-primary"
            target="_blank"
            rel="noopener noreferrer"
            data-wa-intent="${escapeAttr(intent)}"
            data-wa-loc="${escapeAttr(`怎么合作·${intent}`)}"
          >${c.btnLabel} →</a>
        </div>
      </article>`;
        }
      )
      .join('');
  }

  // Shared Inquiry / Claim Form Helpers (A1–A5, B3–B4)
  let activeClaimModalState = null;
  let bottomTopicMeta = null;

  function getLang() {
    return window.__MORE_AI_LANG__ || 'zh';
  }

  function withPartnerCode(text) {
    return typeof window.appendMoreAiRefCode === 'function' ? window.appendMoreAiRefCode(text) : text;
  }

  function buildWaUrl(intent, extra = {}) {
    if (window.MoreAiWa && typeof window.MoreAiWa.buildUrl === 'function') {
      return window.MoreAiWa.buildUrl(intent, { ...extra, lang: extra.lang || getLang() });
    }
    const base = withPartnerCode(data.config.whatsappDefaultText || '');
    const msg = Array.isArray(extra.lines) && extra.lines.length ? [base, ...extra.lines.filter(Boolean)].join('\n') : base;
    return `https://wa.me/${data.config.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  }

  function getDefaultGreeting() {
    if (window.MoreAiWa && typeof window.MoreAiWa.buildFirstLine === 'function') {
      return window.MoreAiWa.buildFirstLine('general', { lang: getLang() });
    }
    return withPartnerCode(data.config.whatsappDefaultText);
  }

  function getClaimGreeting() {
    if (window.MoreAiWa && typeof window.MoreAiWa.buildFirstLine === 'function') {
      return window.MoreAiWa.buildFirstLine('claim', { lang: getLang() });
    }
    return withPartnerCode('Hi，我想领取 MORE AI 的行业 AI 助理。');
  }

  function getDefaultWaUrl() {
    return buildWaUrl('general');
  }

  function isClaimTopic(topic) {
    const s = (topic || '').trim();
    return s.startsWith('领取') || /^claim\b/i.test(s) || /^tebus\b/i.test(s);
  }

  function formatClaimTopicText(meta) {
    const lang = getLang();
    if (!meta || meta.kind === 'all') {
      if (lang === 'en') return 'Claim Skill Drop (10 Industry AI Assistants)';
      if (lang === 'ms') return 'Tebus Koleksi Skill (10 Pembantu AI Industri)';
      return '领取 Skill 大放送（10 个行业 AI 助理）';
    }
    const sk = (data.skills || [])[meta.skillIdx];
    if (!sk) return formatClaimTopicText({ kind: 'all' });
    if (lang === 'en') return `Claim Skill: ${sk.industry} | ${sk.title}`;
    if (lang === 'ms') return `Tebus Skill: ${sk.industry} | ${sk.title}`;
    return `领取 Skill：${sk.industry}｜${sk.title}`;
  }

  const EVENT_PHONE_CODES = ['+60', '+65', '+86', '+852', '+886', '+62', '+66', '+673', '+84', '+63', '+61', '+44', '+1'];

  const INDUSTRY_OPTIONS = [
    { id: 'fnb', zh: '餐饮', en: 'Food & beverage', ms: 'Makanan & minuman' },
    { id: 'retail', zh: '零售、门市', en: 'Retail shop', ms: 'Kedai runcit' },
    { id: 'ecommerce', zh: '网店、电商', en: 'Online store', ms: 'Kedai dalam talian' },
    { id: 'wholesale', zh: '批发、贸易', en: 'Wholesale & trading', ms: 'Borong & perdagangan' },
    { id: 'manufacturing', zh: '制造、工厂', en: 'Manufacturing', ms: 'Pembuatan & kilang' },
    { id: 'construction', zh: '建筑、装修、建材', en: 'Construction & renovation', ms: 'Pembinaan & ubah suai' },
    { id: 'automotive', zh: '汽车、配件、维修', en: 'Automotive', ms: 'Automotif' },
    { id: 'logistics', zh: '物流、仓储', en: 'Logistics & warehousing', ms: 'Logistik & gudang' },
    { id: 'beauty', zh: '美容、美发、护肤', en: 'Beauty & hair', ms: 'Kecantikan & rambut' },
    { id: 'health', zh: '医疗、保健', en: 'Health & wellness', ms: 'Kesihatan' },
    { id: 'education', zh: '教育、培训', en: 'Education & training', ms: 'Pendidikan & latihan' },
    { id: 'property', zh: '房地产', en: 'Property', ms: 'Hartanah' },
    { id: 'finance', zh: '保险、理财、会计', en: 'Insurance, finance & accounting', ms: 'Insurans, kewangan & perakaunan' },
    { id: 'professional', zh: '专业服务（法律、顾问、设计）', en: 'Professional services', ms: 'Perkhidmatan profesional' },
    { id: 'tourism', zh: '旅游、酒店', en: 'Travel & hotels', ms: 'Pelancongan & hotel' },
    { id: 'marketing', zh: '广告、活动、媒体', en: 'Marketing, events & media', ms: 'Pemasaran, acara & media' }
  ];

  const SKILL_INDUSTRY_MAP = {
    hardware: 'wholesale',
    food: 'wholesale',
    equipment: 'wholesale',
    retail: 'retail',
    fnb: 'fnb',
    building: 'construction',
    renovation: 'construction',
    furniture: 'manufacturing',
    logistics: 'logistics',
    autoparts: 'automotive'
  };

  function getFormStrings(claimMode, skillTitle, isAll) {
    const lang = getLang();
    const rec = lang === 'en' ? 'Recommended' : lang === 'ms' ? 'Disyorkan' : '建议填写';
    const guide =
      lang === 'en'
        ? 'Share your name and industry so we can send a version that fits your business.'
        : lang === 'ms'
          ? 'Kongsi nama dan industri anda supaya kami boleh hantar versi yang sesuai dengan bisnes anda.'
          : '留下称呼和行业，我们可以发给你更适合你行业的版本。';
    const selectPlaceholder =
      lang === 'en' ? 'Please select your industry' : lang === 'ms' ? 'Sila pilih industri anda' : '请选择你的行业';
    const otherLabel = lang === 'en' ? 'Other' : lang === 'ms' ? 'Lain-lain' : '其他';
    const backFlow = lang === 'en' ? '← Back to Workflow' : lang === 'ms' ? '← Kembali ke Aliran' : '← 返回看流程';
    const phoneCopy =
      lang === 'en'
        ? {
            label: 'WhatsApp number',
            hint: 'Use the number you are on WhatsApp with',
            ph: 'e.g. 011-1111 1111',
            otherPh: 'e.g. +971 50 123 4567',
            otherOpt: 'Other',
            errEmpty: 'Please enter your WhatsApp number so we can reach you',
            errInvalid: "That number doesn't look right. Please check it"
          }
        : lang === 'ms'
          ? {
              label: 'Nombor WhatsApp',
              hint: 'Guna nombor WhatsApp yang anda guna sekarang',
              ph: 'cth. 011-1111 1111',
              otherPh: 'cth. +971 50 123 4567',
              otherOpt: 'Lain-lain',
              errEmpty: 'Sila isi nombor WhatsApp supaya kami boleh hubungi anda',
              errInvalid: 'Nombor itu nampak tidak betul. Sila semak semula'
            }
          : {
              label: 'WhatsApp 号码',
              hint: '请填你现在用的 WhatsApp 号码',
              ph: '例如：011-1111 1111',
              otherPh: '例如：+971 50 123 4567',
              otherOpt: '其他',
              errEmpty: '请填 WhatsApp 号码，我们才能联系你',
              errInvalid: '号码好像不对，请再检查一次'
            };
    const emailCopy =
      lang === 'en'
        ? {
            label: 'Email',
            ph: 'e.g. name@gmail.com',
            hint: 'We will email your AI assistant here after the demo',
            errEmpty: 'Please enter your email so we can send your AI assistant',
            errInvalid: 'This email looks incorrect, please check again'
          }
        : lang === 'ms'
          ? {
              label: 'E-mel',
              ph: 'Cth: name@gmail.com',
              hint: 'Pembantu AI akan dihantar ke e-mel ini selepas demo',
              errEmpty: 'Sila isi e-mel supaya kami boleh hantar pembantu AI anda',
              errInvalid: 'E-mel ini nampak tidak betul, sila semak semula'
            }
          : {
              label: '邮箱',
              ph: '例如：name@gmail.com',
              hint: '示范之后，助理会寄到这个邮箱',
              errEmpty: '请填邮箱，我们才能把助理寄给你',
              errInvalid: '邮箱好像不对，请再检查一次'
            };
    const nameErrEmpty =
      lang === 'en' ? 'Please enter your name' : lang === 'ms' ? 'Sila isi nama anda' : '请填怎么称呼你';
    const rechooseIndustry =
      lang === 'en' ? 'Choose again' : lang === 'ms' ? 'Pilih semula' : '重新选择';
    const lbls =
      lang === 'en'
        ? { name: 'Your Name', company: 'Your industry', other: 'Type your industry', question: 'Problem to Solve', topic: 'Topic of Interest' }
        : lang === 'ms'
          ? { name: 'Nama Anda', company: 'Industri anda', other: 'Taip industri anda', question: 'Masalah Ingin Diselesaikan', topic: 'Perkara Yang Diminati' }
          : { name: '怎么称呼你', company: '你的行业', other: '请写你的行业', question: '想解决的问题', topic: '想了解的项目' };
    const phs =
      lang === 'en'
        ? { name: 'e.g. Mr. Tan / May', other: 'Type your industry (optional)', question: 'e.g. WhatsApp auto-reply / Turn course into AI Skill', topic: 'Auto-filled or type manually' }
        : lang === 'ms'
          ? { name: 'Cth: En. Ahmad / May', other: 'Taip industri anda (pilihan)', question: 'Cth: Balasan automatik WhatsApp / AI Skill', topic: 'Diisi automatik atau taip sendiri' }
          : { name: '例如：陈先生 / May', other: '请写你的行业（可以不填）', question: '例如：想做 WhatsApp 自动回复与报名记录 / 想把课程做成 AI Skill', topic: '点击上方按钮会自动填入，也可手动修改' };
    const waKeys =
      lang === 'en'
        ? { topic: 'Topic', name: 'Name', company: 'Company/Industry', question: 'Question' }
        : lang === 'ms'
          ? { topic: 'Perkara', name: 'Nama', company: 'Syarikat/Industri', question: 'Masalah' }
          : { topic: '想了解的项目', name: '称呼', company: '公司/行业', question: '想解决的问题' };

    if (claimMode) {
      const title = isAll
        ? lang === 'en'
          ? '🎁 Fill in your details to claim all 10 Industry AI Assistants'
          : lang === 'ms'
            ? '🎁 Isi maklumat untuk tebus semua 10 Pembantu AI Industri'
            : '🎁 填写资料，领取全套 10 个行业 AI 助理'
        : lang === 'en'
          ? `🎁 Fill in your details to claim「${skillTitle}」`
          : lang === 'ms'
            ? `🎁 Isi maklumat untuk tebus「${skillTitle}」`
            : `🎁 填写资料，领取「${skillTitle}」`;
      const sub =
        lang === 'en'
          ? 'Submit to open WhatsApp and book a 10-minute demo with us. We will email your assistant after the demo.'
          : lang === 'ms'
            ? 'Selepas hantar, WhatsApp akan dibuka untuk tempah demo 10 minit. Pembantu akan dihantar ke e-mel anda selepas demo.'
            : '填好后会打开 WhatsApp，跟我们约 10 分钟示范。示范之后，助理会寄到你的邮箱。';
      const btn =
        lang === 'en' ? 'Claim My AI Assistant →' : lang === 'ms' ? 'Tebus Pembantu AI Saya →' : '领取我的 AI 助理 →';
      const hint =
        lang === 'en'
          ? 'Opens WhatsApp. Tap Send to book your time.'
          : lang === 'ms'
            ? 'WhatsApp akan dibuka. Tekan Hantar untuk tempah masa.'
            : '会打开 WhatsApp，按发送就可以约时间。';
      return { title, sub, btn, hint, rec, guide, selectPlaceholder, otherLabel, backFlow, lbls, phs, waKeys, phoneCopy, emailCopy, nameErrEmpty, rechooseIndustry };
    }

    const title =
      lang === 'en'
        ? 'Want to organize your question before messaging WhatsApp?'
        : lang === 'ms'
          ? 'Mahu susun soalan dahulu sebelum hantar ke WhatsApp?'
          : '想先整理好问题再发到 WhatsApp？';
    const sub =
      lang === 'en'
        ? 'Enter your name and WhatsApp number (required; other fields are optional) and click "Continue to WhatsApp" to generate a pre-filled message before sending.'
        : lang === 'ms'
          ? 'Isi nama dan nombor WhatsApp anda (wajib; ruangan lain adalah pilihan) dan klik "Teruskan ke WhatsApp" untuk menjana mesej siap isi sebelum dihantar.'
          : '填写称呼和 WhatsApp 号码（必填，其他选填），点击「继续到 WhatsApp」会自动生成带预填信息的对话，确认后再点发送即可。';
    const btn =
      lang === 'en' ? 'Continue to WhatsApp →' : lang === 'ms' ? 'Teruskan ke WhatsApp →' : '继续到 WhatsApp →';
    const hint =
      lang === 'en'
        ? 'Your details will be pre-filled automatically — review and tap Send.'
        : lang === 'ms'
          ? 'Maklumat yang anda isi akan dimasukkan secara automatik — semak dahulu sebelum hantar.'
          : '会自动带上你填的内容，确认后再发送。';
    return { title, sub, btn, hint, rec, guide, selectPlaceholder, otherLabel, backFlow, lbls, phs, waKeys, phoneCopy, emailCopy, nameErrEmpty, rechooseIndustry };
  }

  function populatePhoneCodeSelect(selectEl, preserveVal) {
    if (!selectEl) return;
    const prev = preserveVal !== undefined && preserveVal !== '' ? preserveVal : (selectEl.value || '+60');
    const s = getFormStrings(false, '', true);
    selectEl.textContent = '';
    EVENT_PHONE_CODES.forEach((code) => {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = code;
      if (code === prev) opt.selected = true;
      selectEl.appendChild(opt);
    });
    const otherOpt = document.createElement('option');
    otherOpt.value = 'other';
    otherOpt.textContent = s.phoneCopy.otherOpt;
    if (prev === 'other') otherOpt.selected = true;
    selectEl.appendChild(otherOpt);
    if (!selectEl.value) selectEl.value = '+60';
  }

  function validateInquiryPhone(codeVal, rawInput) {
    const raw = String(rawInput || '').trim();
    if (!raw) return { ok: false, reason: 'empty', phone: '' };
    const normalized = normalizeEventPhone(codeVal, raw);
    if (!normalized) return { ok: false, reason: 'invalid', phone: '' };
    if (normalized.startsWith('+60')) {
      const localDigits = normalized.slice(3);
      if (localDigits.startsWith('0') || localDigits.length < 8 || localDigits.length > 10) {
        return { ok: false, reason: 'invalid', phone: '' };
      }
    }
    return { ok: true, reason: '', phone: normalized };
  }

  function setInquiryPhoneError(form, reason) {
    if (!form) return;
    const phoneInput = form.querySelector('input[name="phone"]');
    const errEl = form.querySelector('.field-phone-err');
    const s = getFormStrings(false, '', true);
    form.dataset.phoneErr = reason || '';
    if (phoneInput) phoneInput.classList.toggle('is-invalid', Boolean(reason));
    if (errEl) {
      if (reason === 'empty') {
        errEl.textContent = s.phoneCopy.errEmpty;
        errEl.hidden = false;
      } else if (reason === 'invalid') {
        errEl.textContent = s.phoneCopy.errInvalid;
        errEl.hidden = false;
      } else {
        errEl.textContent = '';
        errEl.hidden = true;
      }
    }
  }

  function refreshInquiryPhoneCopy(form) {
    if (!form) return;
    const s = getFormStrings(false, '', true);
    const wrap = form.querySelector('.field-phone');
    if (!wrap) return;
    const lblEl = wrap.querySelector('.field-lbl-text');
    if (lblEl) lblEl.textContent = s.phoneCopy.label;
    const hintEl = wrap.querySelector('.field-phone-hint');
    if (hintEl) hintEl.textContent = s.phoneCopy.hint;
    const codeSel = wrap.querySelector('select[name="phone_code"]');
    if (codeSel) {
      codeSel.setAttribute('aria-label', s.phoneCopy.label);
      populatePhoneCodeSelect(codeSel);
    }
    const phoneInput = wrap.querySelector('input[name="phone"]');
    if (phoneInput) {
      phoneInput.placeholder = codeSel && codeSel.value === 'other' ? s.phoneCopy.otherPh : s.phoneCopy.ph;
    }
    if (form.dataset.phoneErr) {
      setInquiryPhoneError(form, form.dataset.phoneErr);
    }
  }

  const CLAIM_EMAIL_RE = /^[a-z0-9][a-z0-9._%+-]*@[a-z0-9.-]+\.[a-z]{2,}$/;

  function validateInquiryEmail(rawInput) {
    const cleaned = String(rawInput || '').trim().toLowerCase();
    if (!cleaned) return { ok: false, reason: 'empty', email: '' };
    if (cleaned.length > 120 || !CLAIM_EMAIL_RE.test(cleaned)) {
      return { ok: false, reason: 'invalid', email: '' };
    }
    return { ok: true, reason: '', email: cleaned };
  }

  function setInquiryEmailError(form, reason) {
    if (!form) return;
    const emailInput = form.querySelector('input[name="email"]');
    const errEl = form.querySelector('.field-email-err');
    const s = getFormStrings(true, '', true);
    form.dataset.emailErr = reason || '';
    if (emailInput) emailInput.classList.toggle('is-invalid', Boolean(reason));
    if (errEl) {
      if (reason === 'empty') {
        errEl.textContent = s.emailCopy.errEmpty;
        errEl.hidden = false;
      } else if (reason === 'invalid') {
        errEl.textContent = s.emailCopy.errInvalid;
        errEl.hidden = false;
      } else {
        errEl.textContent = '';
        errEl.hidden = true;
      }
    }
  }

  function refreshInquiryEmailCopy(form) {
    if (!form) return;
    const s = getFormStrings(true, '', true);
    const wrap = form.querySelector('.field-email');
    if (!wrap) return;
    const lblEl = wrap.querySelector('.field-lbl-text');
    if (lblEl) lblEl.textContent = s.emailCopy.label;
    const emailInput = wrap.querySelector('input[name="email"]');
    if (emailInput) emailInput.placeholder = s.emailCopy.ph;
    const hintEl = wrap.querySelector('.field-email-hint');
    if (hintEl) hintEl.textContent = s.emailCopy.hint;
    if (form.dataset.emailErr) {
      setInquiryEmailError(form, form.dataset.emailErr);
    }
  }

  function setInquiryNameError(form, reason) {
    if (!form) return;
    const nameInput = form.querySelector('input[name="name"]');
    const errEl = form.querySelector('.field-name-err');
    const s = getFormStrings(false, '', true);
    form.dataset.nameErr = reason || '';
    if (nameInput) nameInput.classList.toggle('is-invalid', Boolean(reason));
    if (errEl) {
      if (reason === 'empty') {
        errEl.textContent = s.nameErrEmpty;
        errEl.hidden = false;
      } else {
        errEl.textContent = '';
        errEl.hidden = true;
      }
    }
  }

  function refreshInquiryNameAndIndustryCopy(form) {
    if (!form) return;
    const s = getFormStrings(false, '', true);
    if (form.dataset.nameErr) {
      setInquiryNameError(form, form.dataset.nameErr);
    }
    const indWrap = form.querySelector('.field-industry');
    if (indWrap) {
      const sel = indWrap.querySelector('select[name="company"]');
      if (sel) sel.setAttribute('aria-label', s.lbls.company);
      const otherInp = indWrap.querySelector('input[name="company_other"]');
      if (otherInp) otherInp.placeholder = s.phs.other;
      const rechooseBtn = indWrap.querySelector('.industry-rechoose-btn');
      if (rechooseBtn) rechooseBtn.textContent = s.rechooseIndustry;
    }
  }

  function populateIndustrySelect(selectEl, preserveVal) {
    if (!selectEl) return;
    const prev = preserveVal !== undefined ? preserveVal : selectEl.value;
    const lang = getLang();
    const s = getFormStrings(false, '', true);
    const opts = [`<option value="">${s.selectPlaceholder}</option>`];
    INDUSTRY_OPTIONS.forEach((ind) => {
      opts.push(`<option value="${escapeAttr(ind.id)}">${ind[lang] || ind.zh}</option>`);
    });
    opts.push(`<option value="__other__">${s.otherLabel}</option>`);
    selectEl.innerHTML = opts.join('');
    if (prev && Array.from(selectEl.options).some((o) => o.value === prev)) {
      selectEl.value = prev;
    } else {
      selectEl.value = '';
    }
    const form = selectEl.closest('form');
    if (form) toggleOtherIndustry(form, false);
  }

  const problemOptions = [
    {
      id: 'wa-cs',
      zh: 'WhatsApp 消息太多，想做自动回复 / 报名',
      en: 'Too many WhatsApp messages — automate replies / signups',
      ms: 'Terlalu banyak mesej WhatsApp — balas / daftar automatik'
    },
    {
      id: 'crm-followup',
      zh: '咨询过的客户没人跟进，想做自动记录（CRM）',
      en: 'Leads not followed up — auto-tracking (CRM)',
      ms: 'Prospek tiada susulan — rekod automatik (CRM)'
    },
    {
      id: 'ops-sheets',
      zh: '想减少库存、接单、采购、对账等重复表格工作',
      en: 'Cut repetitive sheet work (stock, orders, PO, billing)',
      ms: 'Kurangkan kerja jadual berulang (stok, pesanan, PO, akaun)'
    },
    {
      id: 'content-video',
      zh: '想做 AI 短视频 / 内容制作流程',
      en: 'Build an AI short-video / content workflow',
      ms: 'Bina aliran kerja video pendek / kandungan AI'
    },
    {
      id: 'skill-product',
      zh: '想把课程、方法或 SOP 做成可售的 AI Skill',
      en: 'Turn my course, method or SOP into a sellable AI Skill',
      ms: 'Tukar kursus, kaedah atau SOP jadi AI Skill boleh dijual'
    },
    {
      id: 'learn-training',
      zh: '想先了解 AI 实战教学，学会怎么用在生意上',
      en: 'Learn how to apply AI to business (hands-on training)',
      ms: 'Belajar cara guna AI dalam bisnes (latihan praktikal)'
    },
    {
      id: 'not-sure',
      zh: '想先聊聊，看生意最适合从哪里开始用 AI',
      en: "Not sure where to start — let's chat first",
      ms: 'Tak pasti mula di mana — mari berbincang dahulu'
    }
  ];

  function populateQuestionSelect(selectEl, preserveVal) {
    if (!selectEl) return;
    const prev = preserveVal !== undefined ? preserveVal : selectEl.value;
    const lang = getLang();
    const ph =
      lang === 'en' ? 'Please select the problem to solve' : lang === 'ms' ? 'Sila pilih masalah ingin diselesaikan' : '请选择你想解决的问题';
    const otherLbl = lang === 'en' ? 'Other (type your own)' : lang === 'ms' ? 'Lain-lain (taip sendiri)' : '其他（自己填写）';
    const opts = [`<option value="">${ph}</option>`];
    problemOptions.forEach((opt) => {
      opts.push(`<option value="${opt.id}">${opt[lang] || opt.zh}</option>`);
    });
    opts.push(`<option value="__other__">${otherLbl}</option>`);
    selectEl.innerHTML = opts.join('');
    if (prev && Array.from(selectEl.options).some((o) => o.value === prev)) {
      selectEl.value = prev;
    } else {
      selectEl.value = '';
    }
    const form = selectEl.closest('form');
    if (form) toggleOtherQuestion(form);
  }

  function toggleOtherQuestion(form) {
    const sel = form.querySelector('select[name="question"]');
    const otherWrap = form.querySelector('.field-question-other');
    if (!sel || !otherWrap) return;
    otherWrap.hidden = sel.value !== '__other__';
  }

  function toggleOtherIndustry(form, focusInput = false) {
    const sel = form.querySelector('select[name="company"]');
    const otherInline = form.querySelector('.industry-other-inline');
    if (!sel || !otherInline) return;
    const isOther = sel.value === '__other__';
    sel.hidden = isOther;
    otherInline.hidden = !isOther;
    if (isOther && focusInput) {
      const inp = otherInline.querySelector('input[name="company_other"]');
      if (inp) inp.focus();
    }
  }

  function applyFormMode(container, form, { topic = '', skillIdx = null } = {}) {
    const claimMode = isClaimTopic(topic);
    const skills = data.skills || [];
    let resolvedSkill = typeof skillIdx === 'number' ? skills[skillIdx] : null;
    if (!resolvedSkill && claimMode) {
      resolvedSkill = skills.find((sk) => topic.includes(sk.title) || topic.includes(sk.industry)) || null;
    }
    const isAll = !resolvedSkill;
    const s = getFormStrings(claimMode, resolvedSkill ? resolvedSkill.title : '', isAll);

    if (container) {
      const h3 = container.querySelector('.wa-quick-head h3');
      const p = container.querySelector('.wa-quick-head p');
      if (h3) h3.textContent = s.title;
      if (p) p.textContent = s.sub;
    }
    const guideEl = form.querySelector('.claim-guide-note');
    if (guideEl) {
      guideEl.textContent = s.guide;
      guideEl.hidden = !claimMode;
    }
    form.querySelectorAll('.field-rec-tag').forEach((tag) => {
      tag.textContent = s.rec;
      tag.hidden = !claimMode;
    });
    const submitSpan = form.querySelector('button[type="submit"] span');
    if (submitSpan) submitSpan.textContent = s.btn;
    const hintEl = form.querySelector('.form-hint');
    if (hintEl) hintEl.textContent = s.hint;
    form.dataset.claimMode = claimMode ? '1' : '0';
    form.dataset.skillId = claimMode && resolvedSkill ? resolvedSkill.id : '';
    const emailWrap = form.querySelector('.field-email');
    if (emailWrap) {
      emailWrap.hidden = !claimMode;
      const emailInput = emailWrap.querySelector('input[name="email"]');
      if (emailInput) emailInput.required = claimMode;
      if (!claimMode) setInquiryEmailError(form, '');
    }
    refreshInquiryEmailCopy(form);
  }

  let modalSubmitState = null;
  let bottomSubmitState = null;
  let inquirySubmitSeq = 0;

  function getInquiryStatusCopy() {
    const lang = getLang();
    if (lang === 'en') {
      return {
        sending: 'Sending…',
        saved: "We've got your details!",
        uncertain: "We couldn't confirm your form was received. Please tap Send in WhatsApp and we can still help you.",
        notrack: 'Test mode: this was not recorded.',
        savedSubClaim: 'One more step: tap Send in WhatsApp to book your 10-minute demo.',
        savedEmailPrefix: 'After the demo, we will email your assistant to: ',
        savedSubConsult: 'One more step: tap Send in WhatsApp and we can start chatting.',
        openWaBtn: 'Open WhatsApp',
        doneBtn: 'Done'
      };
    }
    if (lang === 'ms') {
      return {
        sending: 'Sedang dihantar…',
        saved: 'Maklumat anda telah diterima!',
        uncertain: 'Kami belum dapat sahkan borang anda diterima. Sila tekan Hantar di WhatsApp, kami tetap boleh bantu.',
        notrack: 'Mod ujian: ini tidak direkodkan.',
        savedSubClaim: 'Satu langkah lagi: tekan Hantar di WhatsApp untuk tempah demo 10 minit.',
        savedEmailPrefix: 'Selepas demo, pembantu akan dihantar ke: ',
        savedSubConsult: 'Satu langkah lagi: tekan Hantar di WhatsApp untuk mula berbual.',
        openWaBtn: 'Buka WhatsApp',
        doneBtn: 'Selesai'
      };
    }
    return {
      sending: '正在送出…',
      saved: '资料收到了！',
      uncertain: '还不确定有没有收到。请在 WhatsApp 按发送，我们一样可以帮你。',
      notrack: '测试模式：这次没有记录。',
      savedSubClaim: '还差一步：在 WhatsApp 按发送，约 10 分钟示范。',
      savedEmailPrefix: '示范之后，助理会寄到：',
      savedSubConsult: '还差一步：在 WhatsApp 按发送，我们就可以开始聊。',
      openWaBtn: '打开 WhatsApp',
      doneBtn: '完成'
    };
  }

  function buildInquiryStatusBox(state, isModal) {
    const c = getInquiryStatusCopy();
    const box = document.createElement('div');
    box.className = 'inquiry-status-box event-success-box';
    box.dataset.status = state.status;

    if (state.status === 'saved') {
      const icon = document.createElement('div');
      icon.className = 'event-success-icon';
      icon.appendChild(createEventSvg('check', 34));
      box.appendChild(icon);

      const h4 = document.createElement('h4');
      h4.className = 'event-success-title';
      h4.setAttribute('role', 'status');
      h4.setAttribute('aria-live', 'polite');
      h4.textContent = c.saved;
      box.appendChild(h4);

      const pSub = document.createElement('p');
      pSub.className = 'event-success-sub';
      pSub.textContent = state.claimMode ? c.savedSubClaim : c.savedSubConsult;
      box.appendChild(pSub);

      if (state.claimMode && state.email) {
        const emailCard = document.createElement('div');
        emailCard.className = 'inquiry-status-email-card';
        const prefixSpan = document.createElement('span');
        prefixSpan.textContent = c.savedEmailPrefix;
        const emailStrong = document.createElement('strong');
        emailStrong.textContent = state.email;
        emailCard.appendChild(prefixSpan);
        emailCard.appendChild(emailStrong);
        box.appendChild(emailCard);
      }
    } else if (state.status === 'sending') {
      const spinner = document.createElement('div');
      spinner.className = 'event-loading-spinner';
      spinner.setAttribute('aria-hidden', 'true');
      box.appendChild(spinner);

      const h4 = document.createElement('h4');
      h4.className = 'event-success-title';
      h4.setAttribute('role', 'status');
      h4.setAttribute('aria-live', 'polite');
      h4.textContent = c.sending;
      box.appendChild(h4);
    } else {
      const icon = document.createElement('div');
      icon.className = 'inquiry-status-icon-neutral';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = '!';
      box.appendChild(icon);

      const msg = document.createElement('p');
      msg.className = 'inquiry-status-msg';
      msg.setAttribute('role', 'status');
      msg.setAttribute('aria-live', 'polite');
      msg.textContent = state.status === 'notrack' ? c.notrack : c.uncertain;
      box.appendChild(msg);
    }

    const actions = document.createElement('div');
    actions.className = 'inquiry-status-actions';

    const waBtn = document.createElement('a');
    waBtn.className = 'event-gold-btn inquiry-status-wa-btn';
    waBtn.href = state.waUrl;
    waBtn.target = '_blank';
    waBtn.rel = 'noopener noreferrer';
    waBtn.dataset.waIntent = state.intent || 'general';
    waBtn.dataset.waLoc = state.claimMode ? '领取成功页打开WhatsApp' : '咨询成功页打开WhatsApp';
    waBtn.textContent = c.openWaBtn;
    actions.appendChild(waBtn);

    const doneBtn = document.createElement('button');
    doneBtn.type = 'button';
    doneBtn.className = 'event-outline-btn inquiry-status-done-btn';
    doneBtn.textContent = c.doneBtn;
    doneBtn.addEventListener('click', () => {
      if (isModal) {
        closeModal();
      } else {
        resetBottomConsultForm();
      }
    });
    actions.appendChild(doneBtn);

    box.appendChild(actions);
    return box;
  }

  function renderModalSubmitStatus(state) {
    if (!state || modalBackdrop.hidden) return;
    const panel = modalBackdrop.querySelector('.modal-panel');
    if (panel) panel.classList.add('is-claim-status');
    modalKicker.textContent = '';
    modalTitle.textContent = '';
    modalBody.textContent = '';
    modalBody.appendChild(buildInquiryStatusBox(state, true));
    modalBody.scrollTop = 0;
  }

  function renderBottomSubmitStatus(state) {
    const box = document.getElementById('wa-quick-box');
    const head = box && box.querySelector('.wa-quick-head');
    const form = document.getElementById('wa-quick-form');
    if (!box || !form || !state) return;
    if (head) head.hidden = true;
    form.hidden = true;
    let wrap = document.getElementById('wa-quick-status');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'wa-quick-status';
      wrap.className = 'wa-quick-status-wrap';
      box.appendChild(wrap);
    }
    wrap.textContent = '';
    wrap.appendChild(buildInquiryStatusBox(state, false));
    recalcFolderSticky();
  }

  function resetBottomConsultForm() {
    if (bottomSubmitState) {
      clearTimeout(bottomSubmitState.timerId);
      bottomSubmitState = null;
    }
    const box = document.getElementById('wa-quick-box');
    const head = box && box.querySelector('.wa-quick-head');
    const form = document.getElementById('wa-quick-form');
    const wrap = document.getElementById('wa-quick-status');
    if (wrap) wrap.remove();
    if (head) head.hidden = false;
    if (form) {
      form.hidden = false;
      form.dataset.submitting = '';
      form.reset();
      const phoneCodeSel = form.querySelector('select[name="phone_code"]');
      if (phoneCodeSel) populatePhoneCodeSelect(phoneCodeSel, '+60');
      const sel = form.querySelector('select[name="company"]');
      if (sel) populateIndustrySelect(sel, '');
      const qSel = form.querySelector('select[name="question"]');
      if (qSel) populateQuestionSelect(qSel, '');
      setInquiryNameError(form, '');
      setInquiryPhoneError(form, '');
      setInquiryEmailError(form, '');
      bottomTopicMeta = null;
      const topicEl = form.querySelector('input[name="topic"]');
      if (topicEl) {
        topicEl.value = '';
        topicEl.classList.remove('is-prefilled');
      }
      applyFormMode(box, form, { topic: '' });
    }
    recalcFolderSticky();
  }

  function handleInquirySubmit(form, e) {
    e.preventDefault();
    if (form.dataset.submitting === '1') return;
    const fd = new FormData(form);
    const name = (fd.get('name') || '').toString().trim();
    const phoneCode = (fd.get('phone_code') || '+60').toString().trim();
    const phoneRaw = (fd.get('phone') || '').toString().trim();
    const emailRaw = (fd.get('email') || '').toString();
    const companyVal = (fd.get('company') || '').toString().trim();
    const companyOther = (fd.get('company_other') || '').toString().trim();
    const questionVal = (fd.get('question') || '').toString().trim();
    const questionOther = (fd.get('question_other') || '').toString().trim();
    const topic = (fd.get('topic') || '').toString().trim();
    const claimMode = form.dataset.claimMode === '1' || isClaimTopic(topic);

    const nameMissing = !name;
    const phoneCheck = validateInquiryPhone(phoneCode, phoneRaw);
    const emailCheck = claimMode ? validateInquiryEmail(emailRaw) : { ok: true, reason: '', email: '' };
    if (nameMissing || !phoneCheck.ok || !emailCheck.ok) {
      setInquiryNameError(form, nameMissing ? 'empty' : '');
      setInquiryPhoneError(form, !phoneCheck.ok ? phoneCheck.reason : '');
      setInquiryEmailError(form, claimMode && !emailCheck.ok ? emailCheck.reason : '');
      const targetInput = nameMissing
        ? form.querySelector('input[name="name"]')
        : !phoneCheck.ok
          ? form.querySelector('input[name="phone"]')
          : form.querySelector('input[name="email"]');
      if (targetInput) targetInput.focus();
      return;
    }
    setInquiryNameError(form, '');
    setInquiryPhoneError(form, '');
    setInquiryEmailError(form, '');
    form.dataset.submitting = '1';

    const lang = getLang();
    const s = getFormStrings(claimMode, '', true);
    let company = '';
    if (companyVal === '__other__') {
      company = companyOther || s.otherLabel;
    } else if (companyVal) {
      const ind = INDUSTRY_OPTIONS.find((x) => x.id === companyVal);
      company = ind ? (ind[lang] || ind.zh) : companyVal;
    }

    let question = '';
    if (questionVal === '__other__') {
      question = questionOther;
    } else if (questionVal) {
      const po = problemOptions.find((x) => x.id === questionVal);
      question = po ? (po[lang] || po.zh) : questionVal;
    }

    const QUESTION_INTENT_MAP = {
      'wa-cs': 'ai-cs',
      'crm-followup': 'ai-crm',
      'ops-sheets': 'ai-pa',
      'content-video': 'ai-pa',
      'skill-product': 'skill-product',
      'learn-training': 'teaching'
    };
    const intent = claimMode ? 'claim' : (QUESTION_INTENT_MAP[questionVal] || 'general');

    const finalTopic = topic || (claimMode ? formatClaimTopicText({ kind: 'all' }) : '');
    const extraLines = [];
    if (finalTopic) extraLines.push(`${s.waKeys.topic}：${finalTopic}`);
    if (name) extraLines.push(`${s.waKeys.name}：${name}`);
    if (company) extraLines.push(`${s.waKeys.company}：${company}`);
    if (question) extraLines.push(`${s.waKeys.question}：${question}`);

    const customUrl = buildWaUrl(intent, { lines: extraLines });
    window.open(customUrl, '_blank', 'noopener,noreferrer');

    const isModalForm = form.id === 'modal-claim-form';
    const token = ++inquirySubmitSeq;
    const state = {
      token,
      status: isTrackingDisabled() ? 'notrack' : 'sending',
      claimMode,
      email: claimMode ? emailCheck.email : '',
      waUrl: customUrl,
      intent,
      timerId: null
    };

    if (isModalForm) {
      if (modalSubmitState) clearTimeout(modalSubmitState.timerId);
      modalSubmitState = state;
      renderModalSubmitStatus(state);
    } else {
      if (bottomSubmitState) clearTimeout(bottomSubmitState.timerId);
      bottomSubmitState = state;
      renderBottomSubmitStatus(state);
    }

    if (state.status === 'notrack') {
      return;
    }

    const kindText = claimMode ? '领取' : '咨询';
    const tagPrefix = claimMode ? '领取' : '咨询';
    const tagLabel = finalTopic ? `${tagPrefix} · ${finalTopic}` : `${tagPrefix} · 表单提交`;
    const submitPromise = trackEvent('form_submit', `form:${claimMode ? 'claim' : 'consult'}:${finalTopic || 'general'}`, tagLabel, {
      lead: {
        name,
        phone: phoneCheck.phone,
        email: claimMode ? emailCheck.email : '',
        skill: claimMode ? (form.dataset.skillId || '') : '',
        company,
        question,
        topic: finalTopic,
        kind: kindText
      }
    });
    const waLabel = `${tagLabel} [${intent}]`.slice(0, 180);
    trackEvent('click_whatsapp', `wa:${intent}:${claimMode ? '领取表单' : '需求表单'}:${finalTopic || '通用'}`.slice(0, 120), waLabel);

    const getActiveState = () => (isModalForm ? modalSubmitState : bottomSubmitState);
    const rerenderState = () => {
      if (isModalForm) renderModalSubmitStatus(state);
      else renderBottomSubmitStatus(state);
    };

    state.timerId = setTimeout(() => {
      const cur = getActiveState();
      if (!cur || cur.token !== token || cur.status !== 'sending') return;
      cur.status = 'uncertain';
      rerenderState();
    }, 15000);

    Promise.resolve(submitPromise).then((res) => {
      const cur = getActiveState();
      if (!cur || cur.token !== token) return;
      clearTimeout(cur.timerId);
      cur.timerId = null;
      if (res && res.status === 'saved') {
        cur.status = 'saved';
        rerenderState();
      } else if (cur.status === 'sending') {
        cur.status = 'uncertain';
        rerenderState();
      }
    });
  }

  function bindInquiryForm(form) {
    if (!form || form.dataset.boundForm) return;
    form.dataset.boundForm = '1';
    const phoneCodeSel = form.querySelector('select[name="phone_code"]');
    const phoneInput = form.querySelector('input[name="phone"]');
    if (phoneCodeSel) {
      populatePhoneCodeSelect(phoneCodeSel);
      const cleanPhoneDisplay = () => {
        if (!phoneInput) return;
        const s = getFormStrings(false, '', true);
        phoneInput.placeholder = phoneCodeSel.value === 'other' ? s.phoneCopy.otherPh : s.phoneCopy.ph;
        const raw = phoneInput.value.trim();
        if (!raw) return;
        const full = normalizeEventPhone(phoneCodeSel.value, raw);
        if (!full) {
          phoneInput.value = raw.replace(/[\s\-()_.]/g, '');
          return;
        }
        if (phoneCodeSel.value !== 'other' && full.startsWith(phoneCodeSel.value)) {
          phoneInput.value = full.slice(phoneCodeSel.value.length);
        } else {
          phoneInput.value = full;
        }
      };
      phoneCodeSel.addEventListener('change', () => {
        cleanPhoneDisplay();
        if (form.dataset.phoneErr) setInquiryPhoneError(form, '');
      });
      if (phoneInput) {
        phoneInput.addEventListener('blur', cleanPhoneDisplay);
        phoneInput.addEventListener('input', () => {
          if (form.dataset.phoneErr) setInquiryPhoneError(form, '');
        });
      }
    }
    const nameInput = form.querySelector('input[name="name"]');
    if (nameInput) {
      nameInput.addEventListener('input', () => {
        if (form.dataset.nameErr) setInquiryNameError(form, '');
      });
    }
    const emailInput = form.querySelector('input[name="email"]');
    if (emailInput) {
      emailInput.addEventListener('input', () => {
        if (form.dataset.emailErr) setInquiryEmailError(form, '');
      });
    }
    const topicInput = form.id === 'wa-quick-form' ? form.querySelector('input[name="topic"]') : null;
    if (topicInput) {
      topicInput.addEventListener('input', () => {
        applyFormMode(document.getElementById('wa-quick-box'), form, { topic: topicInput.value });
      });
    }
    const sel = form.querySelector('select[name="company"]');
    if (sel) {
      populateIndustrySelect(sel);
      sel.addEventListener('change', () => toggleOtherIndustry(form, true));
    }
    const rechooseBtn = form.querySelector('.industry-rechoose-btn');
    if (rechooseBtn && sel) {
      rechooseBtn.addEventListener('click', () => {
        const otherInp = form.querySelector('input[name="company_other"]');
        if (otherInp) otherInp.value = '';
        sel.value = '';
        toggleOtherIndustry(form, false);
        sel.focus();
      });
    }
    const qSel = form.querySelector('select[name="question"]');
    if (qSel) {
      populateQuestionSelect(qSel);
      qSel.addEventListener('change', () => toggleOtherQuestion(form));
    }
    let started = false;
    const markStart = () => {
      if (started) return;
      started = true;
      const isClaim = form.dataset.claimMode === '1';
      trackEvent('form_start', `form_start:${isClaim ? 'claim' : 'consult'}`, isClaim ? '开始填表 · 领取' : '开始填表 · 咨询');
    };
    form.addEventListener('input', markStart, { passive: true });
    form.addEventListener('change', markStart, { passive: true });
    form.addEventListener('submit', (e) => handleInquirySubmit(form, e));
  }

  function buildSharedFormFieldsHtml() {
    const s = getFormStrings(true, '', true);
    return `
      <p class="claim-guide-note">${s.guide}</p>
      <div class="wa-form-grid">
        <label class="field field-name">
          <span><em class="field-lbl-text">${s.lbls.name}</em><em class="field-req-mark" aria-hidden="true"> *</em></span>
          <input type="text" name="name" placeholder="${escapeAttr(s.phs.name)}" required />
          <small class="field-name-err" role="alert" hidden></small>
        </label>
        <div class="field field-phone">
          <span><em class="field-lbl-text">${s.phoneCopy.label}</em><em class="field-req-mark" aria-hidden="true"> *</em></span>
          <div class="event-phone-row">
            <select name="phone_code" class="event-phone-code" aria-label="${escapeAttr(s.phoneCopy.label)}"></select>
            <input type="tel" name="phone" class="event-phone-input" autocomplete="tel-national" placeholder="${escapeAttr(s.phoneCopy.ph)}" required />
          </div>
          <small class="field-phone-hint">${s.phoneCopy.hint}</small>
          <small class="field-phone-err" role="alert" hidden></small>
        </div>
        <label class="field field-wide field-email">
          <span><em class="field-lbl-text">${s.emailCopy.label}</em><em class="field-req-mark" aria-hidden="true"> *</em></span>
          <input type="email" name="email" autocomplete="email" inputmode="email" maxlength="120" placeholder="${escapeAttr(s.emailCopy.ph)}" required />
          <small class="field-email-hint">${s.emailCopy.hint}</small>
          <small class="field-email-err" role="alert" hidden></small>
        </label>
        <div class="field field-wide field-industry">
          <span><em class="field-lbl-text">${s.lbls.company}</em><i class="field-rec-tag">${s.rec}</i></span>
          <select name="company" class="field-select" aria-label="${escapeAttr(s.lbls.company)}"></select>
          <div class="industry-other-inline" hidden>
            <input type="text" name="company_other" placeholder="${escapeAttr(s.phs.other)}" />
            <button type="button" class="industry-rechoose-btn">${s.rechooseIndustry}</button>
          </div>
        </div>
        <label class="field field-wide">
          <span><em class="field-lbl-text">${s.lbls.question}</em></span>
          <select name="question" class="field-select"></select>
        </label>
        <label class="field field-wide field-question-other" hidden>
          <span><em class="field-lbl-text">${getLang() === 'en' ? 'Please describe your problem' : getLang() === 'ms' ? 'Sila nyatakan masalah anda' : '请填写你想解决的问题'}</em></span>
          <input type="text" name="question_other" placeholder="${escapeAttr(s.phs.question)}" />
        </label>
        <label class="field field-wide">
          <span><em class="field-lbl-text">${s.lbls.topic}</em></span>
          <input type="text" name="topic" class="is-prefilled" placeholder="${escapeAttr(s.phs.topic)}" />
        </label>
      </div>
      <p class="form-consent-note">${
        getLang() === 'en'
          ? 'By submitting, you agree that MORE AI may save your details to contact you and send the requested resources. <a href="./privacy/" target="_blank" rel="noopener noreferrer" class="privacy-inline-link">Privacy notice</a>'
          : getLang() === 'ms'
            ? 'Dengan menghantar, anda bersetuju MORE AI menyimpan maklumat anda untuk menghubungi anda dan menghantar bahan yang diminta. <a href="./privacy/" target="_blank" rel="noopener noreferrer" class="privacy-inline-link">Notis privasi</a>'
            : '提交即表示你同意 MORE AI 保存你填写的资料，用于联系你和发送资料。<a href="./privacy/" target="_blank" rel="noopener noreferrer" class="privacy-inline-link">隐私说明</a>'
      }</p>
      <div class="wa-form-foot">
        <button type="submit" class="btn-primary btn-lg">
          <svg class="wa-icon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.77 14.05c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.83-.11-.42-.14-.97-.32-1.67-.62-2.94-1.27-4.86-4.24-5.01-4.44-.15-.2-1.2-1.59-1.2-3.04 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.49-.15.17-.31.38-.45.51-.15.15-.3.31-.13.61.17.3.76 1.26 1.64 2.04 1.13 1 2.08 1.31 2.38 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.49.22.57.35.07.12.07.72-.17 1.4z"/>
          </svg>
          <span>${s.btn}</span>
        </button>
        <span class="form-hint">${s.hint}</span>
      </div>`;
  }

  function focusNameSafely(form) {
    const nameInput = form && form.querySelector('input[name="name"]');
    if (!nameInput) return;
    const isDesktop = window.innerWidth > 768 && (!window.matchMedia || window.matchMedia('(pointer: fine)').matches);
    if (isDesktop) {
      setTimeout(() => nameInput.focus({ preventScroll: true }), 120);
    } else {
      setTimeout(() => nameInput.scrollIntoView({ behavior: 'smooth', block: 'center' }), 160);
    }
  }

  function openClaimModal({ isAll = true, skillIdx = null, fromFlow = false, source = '其他', preserveValues = null } = {}) {
    if (modalSubmitState) {
      clearTimeout(modalSubmitState.timerId);
      modalSubmitState = null;
    }
    const skills = data.skills || [];
    const sk = !isAll && typeof skillIdx === 'number' ? skills[skillIdx] : null;
    const meta = sk ? { kind: 'skill', skillIdx } : { kind: 'all' };
    const topicText = formatClaimTopicText(meta);
    const s = getFormStrings(true, sk ? sk.title : '', !sk);
    const td = window.__MORE_AI_T__;
    activeClaimModalState = { isAll: !sk, skillIdx: sk ? skillIdx : null, fromFlow };

    openModal({
      kicker: td ? td.skillModalKicker : '🎁 Skill 大放送',
      title: s.title,
      panelClass: 'is-claim-modal',
      hideFoot: true,
      html: `
        ${fromFlow && sk ? `<button type="button" class="modal-back-flow-btn" id="modal-back-flow-btn">${s.backFlow}</button>` : ''}
        <div class="modal-claim-head"><p>${s.sub}</p></div>
        <form class="wa-quick-form modal-claim-form" id="modal-claim-form" novalidate>
          ${buildSharedFormFieldsHtml()}
        </form>`
    });

    const form = document.getElementById('modal-claim-form');
    bindInquiryForm(form);
    const sel = form.querySelector('select[name="company"]');
    const topicInput = form.querySelector('input[name="topic"]');
    if (topicInput) topicInput.value = topicText;
    if (sel) {
      if (preserveValues && preserveValues.company !== undefined) {
        populateIndustrySelect(sel, preserveValues.company);
      } else if (sk) {
        populateIndustrySelect(sel, SKILL_INDUSTRY_MAP[sk.id] || '');
      } else {
        populateIndustrySelect(sel, '');
      }
    }
    if (preserveValues) {
      if (preserveValues.name) form.querySelector('input[name="name"]').value = preserveValues.name;
      if (preserveValues.nameErr) setInquiryNameError(form, preserveValues.nameErr);
      if (preserveValues.phone_code) {
        const pcSel = form.querySelector('select[name="phone_code"]');
        if (pcSel) populatePhoneCodeSelect(pcSel, preserveValues.phone_code);
      }
      if (preserveValues.phone !== undefined) {
        const pInp = form.querySelector('input[name="phone"]');
        if (pInp) pInp.value = preserveValues.phone;
      }
      if (preserveValues.phoneErr) {
        setInquiryPhoneError(form, preserveValues.phoneErr);
      }
      if (preserveValues.email !== undefined) {
        const eInp = form.querySelector('input[name="email"]');
        if (eInp) eInp.value = preserveValues.email;
      }
      if (preserveValues.emailErr) {
        setInquiryEmailError(form, preserveValues.emailErr);
      }
      refreshInquiryPhoneCopy(form);
      refreshInquiryEmailCopy(form);
      refreshInquiryNameAndIndustryCopy(form);
      if (preserveValues.company_other) form.querySelector('input[name="company_other"]').value = preserveValues.company_other;
      if (preserveValues.question !== undefined) {
        const qSel = form.querySelector('select[name="question"]');
        populateQuestionSelect(qSel, preserveValues.question);
      }
      if (preserveValues.question_other) form.querySelector('input[name="question_other"]').value = preserveValues.question_other;
      toggleOtherIndustry(form, false);
      toggleOtherQuestion(form);
    }
    applyFormMode(null, form, { topic: topicText, skillIdx: sk ? skillIdx : null });

    const backBtn = document.getElementById('modal-back-flow-btn');
    if (backBtn && sk) {
      backBtn.addEventListener('click', () => openSkillFlowModal(skillIdx));
    }
    if (!preserveValues) {
      trackEvent('open_claim', `claim:${source}:${sk ? sk.id : 'all'}`, `打开领取表单 · ${source}${sk ? ` (${sk.title})` : ''}`, {
        claim_source: source,
        skill_id: sk ? sk.id : 'all'
      });
      trackEvent('select_topic', `topic:领取:${sk ? sk.id : 'all'}`, topicText);
      focusNameSafely(form);
    }
  }

  function openInquiryWithTopic(topic) {
    const cleanTopic = (topic || '').replace(/\s*→\s*$/, '').trim();
    if (isClaimTopic(cleanTopic)) {
      openClaimModal({ isAll: true, topic: cleanTopic, skillIdx: null, fromFlow: false });
      return;
    }
    const wasHidden = viewHome.hidden;
    viewHome.hidden = false;
    viewLibrary.hidden = true;
    document.body.classList.remove('is-subview');
    bottomTopicMeta = null;

    const topicInput = document.getElementById('wa-topic-input');
    if (topicInput && cleanTopic) {
      topicInput.value = cleanTopic;
      topicInput.classList.add('is-prefilled');
    }

    const box = document.getElementById('wa-quick-box');
    const waForm = document.getElementById('wa-quick-form');
    if (box && waForm) {
      applyFormMode(box, waForm, { topic: cleanTopic });
      const y = box.getBoundingClientRect().top + window.scrollY - (getStickyTop() + 14);
      window.scrollTo({ top: Math.max(0, y), behavior: wasHidden ? 'instant' : 'smooth' });
      box.classList.remove('is-spotlight');
      void box.offsetWidth;
      box.classList.add('is-spotlight');
      setTimeout(() => box.classList.remove('is-spotlight'), 1800);
      focusNameSafely(waForm);
    }

    if (cleanTopic) {
      trackEvent('select_topic', `topic:${cleanTopic}`, cleanTopic);
      const lang = getLang();
      const msg =
        lang === 'en'
          ? `Selected "${cleanTopic}". Fill in the form below to continue to WhatsApp.`
          : lang === 'ms'
            ? `Dipilih "${cleanTopic}". Isi borang di bawah untuk terus ke WhatsApp.`
            : `已为你选中「${cleanTopic}」，请补充下方信息后继续到 WhatsApp`;
      showToast(msg);
    }
  }

  // Bind bottom consultation form using the exact same shared logic
  const waForm = document.getElementById('wa-quick-form');
  bindInquiryForm(waForm);

  // Library Rendering & Copy
  function escapeAttr(str) {
    return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  let activeArticleId = null;

  function renderArticleHtml(item) {
    const lang = getLang();
    const map =
      lang === 'en' && window.MORE_AI_ARTICLES_EN
        ? window.MORE_AI_ARTICLES_EN
        : lang === 'ms' && window.MORE_AI_ARTICLES_MS
          ? window.MORE_AI_ARTICLES_MS
          : window.MORE_AI_ARTICLES || {};
    const rich = map[item.id] || (window.MORE_AI_ARTICLES || {})[item.id];
    if (!rich) return `<p>${item.summary}</p>`;
    const copyLabel = lang === 'en' ? 'Copy' : lang === 'ms' ? 'Salin' : '复制';

    const parts = [];
    if (rich.meta && rich.meta.length) {
      parts.push(`<div class="article-meta">${rich.meta.map((m) => `<span>${m}</span>`).join('')}</div>`);
    }
    if (rich.lead) {
      parts.push(`<p class="article-lead">${rich.lead}</p>`);
    }
    if (rich.blocks) {
      rich.blocks.forEach((b) => {
        const inner = [];
        if (b.heading) inner.push(`<h4>${b.heading}</h4>`);
        if (b.paragraphs) b.paragraphs.forEach((p) => inner.push(`<p>${p}</p>`));
        if (b.list) inner.push(`<ul>${b.list.map((li) => `<li>${li}</li>`).join('')}</ul>`);
        if (b.tip) inner.push(`<div class="article-tip">${b.tip}</div>`);
        parts.push(`<div class="article-sec">${inner.join('')}</div>`);
      });
    }
    if (rich.promptGroups) {
      rich.promptGroups.forEach((g) => {
        const cards = g.items
          .map(
            (p) => `
          <div class="prompt-card">
            <div class="prompt-card-head">
              <span class="prompt-title"><em>#${p.id}</em> ${p.title}</span>
              <button type="button" class="copy-btn" data-copy="${escapeAttr(p.text)}">${copyLabel}</button>
            </div>
            <p class="prompt-text">${p.text}</p>
          </div>`
          )
          .join('');
        parts.push(`<div class="prompt-group"><h4 class="prompt-group-title">${g.name}</h4><div class="prompt-list">${cards}</div></div>`);
      });
    }
    return parts.join('');
  }

  modalBody.addEventListener('click', (e) => {
    const btn = e.target.closest('.copy-btn');
    if (!btn) return;
    const text = btn.getAttribute('data-copy') || '';
    const done = () => {
      const card = btn.closest('.prompt-card');
      const pTitle = card ? (card.querySelector('.prompt-title')?.textContent || '提示词').trim() : '提示词';
      trackEvent('copy_prompt', `prompt:${pTitle.slice(0, 24)}`, pTitle);
      const orig = btn.textContent;
      const lang = getLang();
      btn.textContent = lang === 'en' ? 'Copied ✓' : lang === 'ms' ? 'Disalin ✓' : '已复制 ✓';
      btn.classList.add('is-copied');
      showToast(lang === 'en' ? 'Prompt copied to clipboard!' : lang === 'ms' ? 'Prompt disalin ke papan keratan!' : '提示词已复制到剪贴板！');
      setTimeout(() => {
        btn.textContent = orig;
        btn.classList.remove('is-copied');
      }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        done();
      });
    } else {
      done();
    }
  });

  function buildArticleShareUrl(articleId, lang) {
    const cleanId = encodeURIComponent(String(articleId || '').trim());
    const l = lang || getLang();
    const base =
      l === 'en'
        ? `https://moreai.my/articles/en/${cleanId}/`
        : l === 'ms'
          ? `https://moreai.my/articles/ms/${cleanId}/`
          : `https://moreai.my/articles/${cleanId}/`;
    const slug = typeof window.getMoreAiCurrentPartner === 'function' ? window.getMoreAiCurrentPartner() : '';
    return slug ? `${base}?partner=${encodeURIComponent(slug)}` : base;
  }

  function appendCopyArticleLinkBtn(articleId) {
    if (!modalFoot || !articleId) return;
    const lang = getLang();
    const label = lang === 'en' ? 'Copy article link' : lang === 'ms' ? 'Salin pautan artikel' : '复制文章链接';
    const toastMsg = lang === 'en' ? 'Article link copied!' : lang === 'ms' ? 'Pautan artikel disalin!' : '已复制文章链接！';
    const copyLinkBtn = document.createElement('button');
    copyLinkBtn.type = 'button';
    copyLinkBtn.className = 'btn-ghost article-copy-link-btn';
    copyLinkBtn.textContent = label;
    copyLinkBtn.dataset.articleUrl = buildArticleShareUrl(articleId, lang);
    copyLinkBtn.addEventListener('click', () => {
      const url = buildArticleShareUrl(articleId, getLang());
      const done = () => showToast(toastMsg);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done).catch(() => {
          const ta = document.createElement('textarea');
          ta.value = url;
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); } catch (_) {}
          ta.remove();
          done();
        });
      } else {
        const ta = document.createElement('textarea');
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (_) {}
        ta.remove();
        done();
      }
    });
    const closeBtn = modalFoot.querySelector('button.btn-ghost');
    if (closeBtn) {
      modalFoot.insertBefore(copyLinkBtn, closeBtn);
    } else {
      modalFoot.appendChild(copyLinkBtn);
    }
  }

  function handleDocAction(id) {
    const item = data.library.find((d) => d.id === id);
    if (!item) return;
    if (item.kind === 'read') {
      trackEvent('read_article', `read:${item.id}`, item.title);
      bumpCardCountDom(`read:${item.id}`);
      const lang = getLang();
      const readPrefix = lang === 'en' ? 'Read Online' : lang === 'ms' ? 'Baca' : '在线阅读';
      activeArticleId = item.id;
      openModal({
        kicker: `${readPrefix} · ${item.tag}`,
        title: item.title,
        html: renderArticleHtml(item)
      });
      appendCopyArticleLinkBtn(item.id);
    } else {
      trackEvent('download_word', `word:${item.id}`, item.title);
      bumpCardCountDom(`word:${item.id}`);
      const file = item.file || `${item.id}.docx`;
      const a = document.createElement('a');
      a.href = `./downloads/${encodeURIComponent(file)}`;
      a.download = file;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast(`正在下载：${item.title}（.docx）`);
    }
  }

  let cloudItemCounts = {};

  function getItemCount(item) {
    const key = `${item.kind === 'read' ? 'read' : 'word'}:${item.id}`;
    const localSt = loadStats();
    const localVal = Number((localSt.items && localSt.items[key] && localSt.items[key].count) || 0);
    const cloudVal = Number(cloudItemCounts[key] || 0);
    const baseVal = Number(item.baseCount || 0);
    return baseVal + Math.max(localVal, cloudVal);
  }

  function formatCount(n) {
    return Number(n || 0).toLocaleString('en-US');
  }

  const COUNT_SHOW_THRESHOLD = 10;

  function buildCardCountInner(item) {
    const isRead = item.kind === 'read';
    const count = getItemCount(item);
    const td = window.__MORE_AI_T__;
    if (count >= COUNT_SHOW_THRESHOLD) {
      const icon = isRead
        ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`
        : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>`;
      if (td) {
        return `${icon}<span>${isRead ? td.readCount(formatCount(count)) : td.wordCount(formatCount(count))}</span>`;
      }
      const label = isRead ? '已阅读' : '已下载';
      return `${icon}<span>${label} <strong class="card-count-num">${formatCount(count)}</strong> 次</span>`;
    }
    const metaIcon = isRead
      ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`
      : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>`;
    const metaText = td
      ? (isRead ? td.freeRead : td.freeWord)
      : (isRead ? (item.readTime ? `免费 · ${item.readTime}` : '免费 · 约 5 分钟读完') : '免费 · Word 模板');
    return `${metaIcon}<span>${metaText}</span>`;
  }

  function renderCardCountRow(item) {
    const key = `${item.kind === 'read' ? 'read' : 'word'}:${item.id}`;
    return `<div class="card-count-row" data-count-key="${key}">${buildCardCountInner(item)}</div>`;
  }

  function refreshCardCountDom(item) {
    const key = `${item.kind === 'read' ? 'read' : 'word'}:${item.id}`;
    const html = buildCardCountInner(item);
    document.querySelectorAll(`.card-count-row[data-count-key="${key}"]`).forEach((el) => {
      el.innerHTML = html;
    });
  }

  function bumpCardCountDom(key) {
    const item = data.library.find((d) => `${d.kind === 'read' ? 'read' : 'word'}:${d.id}` === key);
    if (!item) return;
    if (cloudItemCounts[key] != null) cloudItemCounts[key] = Number(cloudItemCounts[key]) + 1;
    refreshCardCountDom(item);
  }

  function syncCloudCardCounts() {
    // Public site never reads statistics (S1+S2 security requirement).
  }

  function renderFeaturedLibrary() {
    const grid = document.getElementById('featured-library-grid');
    if (!grid) return;
    const featured = data.library.filter((item) => item.featured);
    grid.innerHTML = featured
      .map(
        (item, idx) => `
      <article class="item-card">
        <div>
          <div class="card-meta">
            <span class="badge ${item.kind === 'word' ? 'is-word' : ''}">${item.tag}</span>
            <span class="card-num">0${idx + 1}</span>
          </div>
          <h3>${item.title}</h3>
          <p>${item.summary}</p>
        </div>
        <div class="card-bottom">
          ${renderCardCountRow(item)}
          <div class="card-actions">
            <button type="button" class="${item.kind === 'read' ? 'btn-primary' : 'btn-ghost'}" data-doc-id="${item.id}">
              ${item.action}
            </button>
          </div>
        </div>
      </article>`
      )
      .join('');
  }

  function renderLibrary() {
    const grid = document.getElementById('library-grid');
    if (!grid) return;
    const q = currentQuery.trim().toLowerCase();
    const list = data.library.filter((item) => {
      const okFilter = currentFilter === 'all' || item.kind === currentFilter || item.cat === currentFilter;
      const okQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q);
      return okFilter && okQuery;
    });

    if (!list.length) {
      grid.innerHTML = `<div class="item-card"><p>没有找到匹配的资料，请换个关键词试试。</p></div>`;
      return;
    }

    grid.innerHTML = list
      .map(
        (item, idx) => `
      <article class="item-card">
        <div>
          <div class="card-meta">
            <span class="badge ${item.kind === 'word' ? 'is-word' : ''}">${item.tag}</span>
            <span class="card-num">${String(idx + 1).padStart(2, '0')}</span>
          </div>
          <h3>${item.title}</h3>
          <p>${item.summary}</p>
        </div>
        <div class="card-bottom">
          ${renderCardCountRow(item)}
          <div class="card-actions">
            <button type="button" class="${item.kind === 'read' ? 'btn-primary' : 'btn-ghost'}" data-doc-id="${item.id}">
              ${item.action}
            </button>
          </div>
        </div>
      </article>`
      )
      .join('');
  }

  const libFiltersEl = document.getElementById('library-filters');
  if (libFiltersEl) {
    libFiltersEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      currentFilter = btn.dataset.filter;
      renderLibrary();
    });
  }

  const libSearchEl = document.getElementById('library-search');
  if (libSearchEl) {
    libSearchEl.addEventListener('input', (e) => {
      currentQuery = e.target.value;
      renderLibrary();
    });
  }

  // Stacked Folder Sections & Progressive Top Tab Shelf
  const folderDefs = [
    { id: 'solutions', num: '01', label: 'AI 业务方案', bg: '#FFF8E1', ear: '3.5%', earMd: '18px', earSm: '14px' },
    { id: 'projects', num: '02', label: '实战项目', bg: '#FFFFFF', ear: '16.5%', earMd: '22%', earSm: '16%' },
    { id: 'about', num: '03', label: '关于 MORE AI', bg: '#F4F4F6', ear: '29.5%', earMd: '42%', earSm: '32%' },
    { id: 'teaching', num: '04', label: '实战教学', bg: '#151515', ear: '41.5%', earMd: '60%', earSm: '46%' },
    { id: 'knowledge', num: '05', label: '实战资料库', bg: '#FFF8E1', ear: '53.5%', earMd: '18px', earSm: '14px' },
    { id: 'cooperate', num: '06', label: '怎么合作', bg: '#F4F4F6', ear: '66.5%', earMd: '24%', earSm: '20%' },
    { id: 'contact', num: '07', label: '联系我们', bg: '#151515', ear: '78.5%', earMd: '46%', earSm: '36%' }
  ];
  const folderShelf = document.getElementById('folder-shelf');
  const folderShelfTrack = document.getElementById('folder-shelf-track');
  const folderShelfCounter = document.getElementById('folder-shelf-counter');
  const folderShelfProgressBar = document.getElementById('folder-shelf-progress-bar');
  const folderNaturalTops = {};
  let lastActiveFolderIdx = -2;

  function getStickyTop(assumePromoCollapsed = false) {
    const isMobile = window.innerWidth <= 768;
    const promo = document.querySelector('.promo-bar');
    const isCollapsed = isMobile && (assumePromoCollapsed || document.body.classList.contains('promo-collapsed'));
    const ph = promo && !isCollapsed ? promo.getBoundingClientRect().height : 0;
    const header = document.querySelector('.site-header');
    const hh = header ? header.getBoundingClientRect().height : 76;
    const sh = isMobile ? 36 : 48;
    return Math.round(ph + hh + sh);
  }

  function syncMobilePromoCollapse() {
    if (window.innerWidth > 768) {
      document.body.classList.remove('promo-collapsed');
      return;
    }
    if (window.scrollY > 120) {
      document.body.classList.add('promo-collapsed');
    } else if (window.scrollY <= 16) {
      document.body.classList.remove('promo-collapsed');
    }
  }

  function hideFolderShelf() {
    if (!folderShelf) return;
    folderShelf.classList.remove('is-visible');
    folderShelf.setAttribute('aria-hidden', 'true');
  }

  function recalcFolderSticky() {
    if (!viewHome || viewHome.hidden) return;
    const scrollY = window.scrollY;
    folderDefs.forEach((f) => {
      const el = document.getElementById(f.id);
      if (!el) return;
      folderNaturalTops[f.id] = el.getBoundingClientRect().top + scrollY;
    });
  }

  function updateFolderShelf(activeId) {
    if (!folderShelf || !folderShelfTrack) return;
    if (!viewHome || viewHome.hidden) {
      hideFolderShelf();
      return;
    }

    const activeIdx = folderDefs.findIndex((f) => f.id === activeId);
    const show = activeIdx >= 0;
    folderShelf.classList.toggle('is-visible', show);
    folderShelf.setAttribute('aria-hidden', show ? 'false' : 'true');

    if (folderShelfProgressBar) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(100, (window.scrollY / maxScroll) * 100));
      folderShelfProgressBar.style.width = `${pct.toFixed(1)}%`;
    }

    const tabs = folderShelfTrack.querySelectorAll('.folder-shelf-tab');
    tabs.forEach((tab, idx) => {
      const revealed = idx <= activeIdx;
      const isActive = idx === activeIdx;
      const isVisited = idx < activeIdx;
      tab.classList.toggle('is-revealed', revealed);
      tab.classList.toggle('is-active', isActive);
      tab.classList.toggle('is-visited', isVisited);
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    folderDefs.forEach((f, idx) => {
      const el = document.getElementById(f.id);
      if (el) el.classList.toggle('is-active-folder', idx === activeIdx);
    });

    if (show && folderShelfCounter) {
      folderShelfCounter.textContent = `${folderDefs[activeIdx].num} / 0${folderDefs.length}`;
    }
    if (show) {
      const mCur = document.getElementById('m-shelf-current');
      const mCnt = document.getElementById('m-shelf-count');
      if (mCur) mCur.textContent = `${folderDefs[activeIdx].num} ${folderDefs[activeIdx].label}`;
      if (mCnt) mCnt.textContent = `${folderDefs[activeIdx].num} / 0${folderDefs.length}`;
      const mMenu = document.getElementById('m-shelf-menu');
      if (mMenu) {
        mMenu.querySelectorAll('.m-shelf-item').forEach((item, idx) => {
          item.classList.toggle('is-active', idx === activeIdx);
        });
      }
    }

    if (activeIdx !== lastActiveFolderIdx) {
      lastActiveFolderIdx = activeIdx;
      if (show && tabs[activeIdx]) {
        tabs[activeIdx].scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
      }
    }
  }

  function initFolderStack() {
    if (!folderShelfTrack) return;
    folderShelfTrack.innerHTML = '';

    folderDefs.forEach((f, idx) => {
      const el = document.getElementById(f.id);
      if (el) {
        el.classList.add('folder-section');
        if (idx === 0) el.classList.add('folder-section-first');
        if (idx === folderDefs.length - 1) el.classList.add('folder-section-last');
        el.style.zIndex = String(idx + 1);
        el.style.setProperty('--folder-bg', f.bg);
        el.style.setProperty('--ear-left', f.ear);
        el.style.setProperty('--ear-left-md', f.earMd);
        el.style.setProperty('--ear-left-sm', f.earSm);

        if (!el.querySelector(':scope > .folder-ear')) {
          const ear = document.createElement('button');
          ear.type = 'button';
          ear.className = 'folder-ear';
          ear.dataset.nav = f.id;
          ear.setAttribute('aria-label', `跳转到第 ${f.num} 部分：${f.label}`);
          ear.innerHTML = `<span class="folder-ear-num">${f.num}</span><span>${f.label}</span>`;
          el.prepend(ear);
        }
      }

      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'folder-shelf-tab';
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', 'false');
      tab.dataset.folderId = f.id;
      tab.dataset.nav = f.id;
      tab.style.setProperty('--tab-bg', f.bg);
      tab.innerHTML = `<span class="folder-tab-num">${f.num}</span><span>${f.label}</span>`;
      folderShelfTrack.appendChild(tab);
    });

    recalcFolderSticky();
    updateScrollSpy();

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        recalcFolderSticky();
        updateScrollSpy();
      }, 120);
    });

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          recalcFolderSticky();
          updateScrollSpy();
        }, 120);
      });
      ro.observe(viewHome);
    }
    window.addEventListener('load', () => {
      recalcFolderSticky();
      updateScrollSpy();
    });
  }

  // Scroll-Spy: highlight the exact section currently in view (desktop + mobile drawer + folder shelf)
  const spyIds = folderDefs.map((f) => f.id);
  let spyTicking = false;
  function updateScrollSpy() {
    spyTicking = false;
    syncMobilePromoCollapse();
    if (!viewHome || viewHome.hidden) {
      hideFolderShelf();
      return;
    }
    const triggerY = window.scrollY + getStickyTop() + 90;
    let current = '';
    for (const id of spyIds) {
      const top = typeof folderNaturalTops[id] === 'number'
        ? folderNaturalTops[id]
        : (document.getElementById(id)?.offsetTop ?? Infinity);
      if (top <= triggerY) {
        current = id;
      }
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
      current = 'contact';
    }
    setActiveNav(current);
    updateFolderShelf(current);

    // On mobile, show fixed bottom bar once scrolled past the hero claim button
    const giftBtn = document.querySelector('.btn-gift-hero');
    if (giftBtn) {
      const rect = giftBtn.getBoundingClientRect();
      document.body.classList.toggle('show-m-bottom-bar', rect.bottom < 0);
    }

    // On mobile, hide floating WhatsApp button while Skill card is in first screen
    const skillPanel = document.getElementById('skill-drop-panel');
    if (skillPanel) {
      const rect = skillPanel.getBoundingClientRect();
      document.body.classList.toggle('past-hero-skill', rect.bottom < window.innerHeight * 0.45);
    }
  }
  window.addEventListener(
    'scroll',
    () => {
      if (!spyTicking) {
        spyTicking = true;
        requestAnimationFrame(updateScrollSpy);
      }
    },
    { passive: true }
  );

  // Floating Back-to-Top Button
  const floatTopBtn = document.getElementById('float-top-btn');
  if (floatTopBtn) {
    const syncTopBtn = () => {
      floatTopBtn.classList.toggle('is-visible', window.scrollY > 320);
    };
    window.addEventListener('scroll', syncTopBtn, { passive: true });
    syncTopBtn();
    floatTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Analytics & Click Tracking (localStorage + optional GA4 + optional Google Sheets webhook)
  const STATS_KEY = 'moreai_site_stats_v1';
  const analyticsCfg = (data.config && data.config.analytics) || {};
  const TYPE_LABELS = {
    page_view: '页面浏览',
    read_article: '在线阅读',
    download_word: 'Word 下载',
    play_video: '视频播放',
    copy_prompt: '复制提示词',
    click_whatsapp: 'WhatsApp 点击',
    select_topic: '选定合作项目',
    click_social: '社交平台点击',
    session_duration: '停留时长'
  };

  if (analyticsCfg.gaMeasurementId && typeof window.gtag !== 'function') {
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(analyticsCfg.gaMeasurementId)}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', analyticsCfg.gaMeasurementId);
  }

  function loadStats() {
    try {
      const raw = localStorage.getItem(STATS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return { views: 0, totalSeconds: 0, sessionCount: 0, items: {}, logs: [] };
  }

  function saveStats(st) {
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(st));
    } catch {}
  }

  // S4: Opt-out toggle via ?notrack=1 / ?notrack=0 (zero secrets, cross-origin safe)
  const NOTRACK_KEY = 'moreai_notrack';
  (() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      if (sp.has('notrack')) {
        const val = sp.get('notrack');
        if (val === '1' || val === 'true') {
          localStorage.setItem(NOTRACK_KEY, '1');
          setTimeout(() => showToast('已开启「这台设备不计入统计」'), 400);
        } else {
          localStorage.removeItem(NOTRACK_KEY);
          setTimeout(() => showToast('已恢复统计这台设备'), 400);
        }
        sp.delete('notrack');
        const cleanQs = sp.toString();
        const cleanUrl = window.location.pathname + (cleanQs ? `?${cleanQs}` : '') + window.location.hash;
        history.replaceState(null, '', cleanUrl);
      }
    } catch {}
  })();

  function isTrackingDisabled() {
    try {
      return localStorage.getItem(NOTRACK_KEY) === '1';
    } catch {
      return false;
    }
  }

  // D: Malaysia time (Asia/Kuala_Lumpur) formatter
  function formatNow() {
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kuala_Lumpur',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).formatToParts(new Date());
      const get = (t) => (parts.find((p) => p.type === t) || {}).value || '00';
      return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}:${get('second')}`;
    } catch {
      const d = new Date(Date.now() + 8 * 3600 * 1000);
      const pad = (n) => String(n).padStart(2, '0');
      return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
    }
  }

  // D: Visitor ID, 30-min Session ID, is_new, sticky session source, device & browser
  const VID_KEY = 'moreai_vid';
  const SID_KEY = 'moreai_sid';
  const STS_KEY = 'moreai_s_ts';
  const SRC_KEY = 'moreai_src';
  const SESSION_TTL_MS = 30 * 60 * 1000;
  let _cachedIsNew = null;

  function randId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function detectSource() {
    try {
      const sp = new URLSearchParams(window.location.search);
      const utmSource = (sp.get('utm_source') || '').trim();
      const utmMed = (sp.get('utm_medium') || '').trim();
      const utmCamp = (sp.get('utm_campaign') || '').trim();
      if (utmSource) {
        return [utmSource.toLowerCase(), utmMed, utmCamp].filter(Boolean).join(' / ').slice(0, 100);
      }
      const srcParam = (sp.get('src') || '').trim();
      if (srcParam) return srcParam.toLowerCase().slice(0, 80);
      const ref = (document.referrer || '').trim();
      if (ref) {
        const host = new URL(ref).hostname.toLowerCase();
        if (host.includes(window.location.hostname.toLowerCase())) return '';
        if (host.includes('facebook') || host.includes('fb.')) return 'facebook';
        if (host.includes('instagram')) return 'instagram';
        if (host.includes('tiktok')) return 'tiktok';
        if (host.includes('google')) return 'google';
        if (host.includes('youtube') || host.includes('youtu.be')) return 'youtube';
        if (host.includes('whatsapp') || host.includes('wa.me')) return 'whatsapp';
        if (host.includes('xiaohongshu') || host.includes('xhslink')) return 'xiaohongshu';
        if (host.includes('t.me') || host.includes('telegram')) return 'telegram';
        if (host.includes('linkedin')) return 'linkedin';
        return host.replace(/^www\./, '').slice(0, 80);
      }
    } catch {}
    return '直接打开';
  }

  function detectDeviceAndBrowser() {
    const ua = navigator.userAgent || '';
    const w = window.screen ? window.screen.width : window.innerWidth;
    let device = '电脑';
    if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) {
      device = '平板';
    } else if (/Mobi|Android|iPhone|iPod/i.test(ua) || w <= 768) {
      device = '手机';
    }
    let browser = 'Other';
    if (/Edg\//i.test(ua)) browser = 'Edge';
    else if (/OPR\/|Opera/i.test(ua)) browser = 'Opera';
    else if (/SamsungBrowser/i.test(ua)) browser = 'Samsung';
    else if (/Firefox/i.test(ua)) browser = 'Firefox';
    else if (/Chrome|CriOS/i.test(ua)) browser = 'Chrome';
    else if (/Safari/i.test(ua)) browser = 'Safari';
    return { device, browser, screen_w: w, ua: ua.slice(0, 240) };
  }

  function getSessionContext() {
    let vid = '';
    let sid = '';
    let isNew = false;
    let source = '直接打开';
    try {
      vid = localStorage.getItem(VID_KEY) || '';
      if (!vid) {
        vid = randId('v');
        localStorage.setItem(VID_KEY, vid);
        _cachedIsNew = true;
      } else if (_cachedIsNew === null) {
        _cachedIsNew = false;
      }
      isNew = Boolean(_cachedIsNew);

      const nowMs = Date.now();
      const lastTs = Number(localStorage.getItem(STS_KEY) || 0);
      sid = localStorage.getItem(SID_KEY) || '';
      const expired = !sid || !lastTs || nowMs - lastTs > SESSION_TTL_MS;
      const detected = detectSource();
      if (expired) {
        sid = randId('s');
        localStorage.setItem(SID_KEY, sid);
        source = detected || '直接打开';
        localStorage.setItem(SRC_KEY, source);
      } else {
        source = localStorage.getItem(SRC_KEY) || detected || '直接打开';
        if (detected && detected !== '直接打开' && (source === '直接打开' || new URLSearchParams(window.location.search).has('utm_source'))) {
          source = detected;
          localStorage.setItem(SRC_KEY, source);
        }
      }
      localStorage.setItem(STS_KEY, String(nowMs));
    } catch {
      vid = vid || randId('v');
      sid = sid || randId('s');
    }
    return { visitor_id: vid, session_id: sid, is_new: isNew, source };
  }

  function trackEvent(type, id, label, extra = {}) {
    if (isTrackingDisabled()) {
      return type === 'form_submit' ? Promise.resolve({ status: 'notrack' }) : undefined;
    }
    try {
      const now = formatNow();
      const st = loadStats();
      if (type === 'page_view') {
        st.views = (st.views || 0) + 1;
      } else if (type === 'session_duration') {
        const sec = Math.max(0, Number(extra.seconds) || 0);
        st.totalSeconds = (st.totalSeconds || 0) + sec;
        st.sessionCount = (st.sessionCount || 0) + 1;
      } else {
        st.items = st.items || {};
        const prev = st.items[id] || { type, label, count: 0, lastAt: '' };
        prev.count += 1;
        prev.label = label;
        prev.type = type;
        prev.lastAt = now;
        st.items[id] = prev;
      }
      saveStats(st);

      const ctx = getSessionContext();
      const env = detectDeviceAndBrowser();
      const lang = getLang();
      const pageUrl = `${window.location.origin}${window.location.pathname}${window.location.hash || ''}`.slice(0, 300);

      if (typeof window.gtag === 'function' && analyticsCfg.gaMeasurementId && type !== 'page_view') {
        window.gtag('event', type, {
          item_id: id,
          item_label: label,
          traffic_source: ctx.source,
          site_lang: lang
        });
      }

      if (analyticsCfg.webhookUrl) {
        const ref = typeof window.getMoreAiRef === 'function' ? window.getMoreAiRef() : null;
        const partnerSlug = ref && ref.slug ? ref.slug : '';
        const rawLabel = String(label || '');
        const labeled = partnerSlug && !rawLabel.startsWith(`[${partnerSlug}]`) ? `[${partnerSlug}] ${rawLabel}` : rawLabel;
        const payload = JSON.stringify({
          time: now,
          type,
          id: String(id || '').slice(0, 120),
          label: labeled.slice(0, 200),
          partner: partnerSlug,
          visitor_id: ctx.visitor_id,
          session_id: ctx.session_id,
          is_new: ctx.is_new,
          source: ctx.source,
          device: env.device,
          browser: env.browser,
          screen_w: env.screen_w,
          lang,
          page_url: pageUrl,
          ua: env.ua,
          extra: extra && Object.keys(extra).length ? extra : undefined
        });
        if (type === 'form_submit') {
          return fetch(analyticsCfg.webhookUrl, {
            method: 'POST',
            keepalive: true,
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: payload
          })
            .then((res) => (res.ok ? res.text() : Promise.reject(new Error('HTTP ' + res.status))))
            .then((txt) => {
              let parsed = null;
              try { parsed = JSON.parse(txt); } catch (_) {}
              if (parsed && parsed.saved === true) return { status: 'saved' };
              return { status: 'uncertain' };
            })
            .catch(() => ({ status: 'uncertain' }));
        }
        if (type === 'session_duration' && navigator.sendBeacon) {
          navigator.sendBeacon(analyticsCfg.webhookUrl, new Blob([payload], { type: 'text/plain;charset=utf-8' }));
        } else {
          fetch(analyticsCfg.webhookUrl, {
            method: 'POST',
            mode: 'no-cors',
            keepalive: true,
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: payload
          }).catch(() => {});
        }
      } else if (type === 'form_submit') {
        return Promise.resolve({ status: 'uncertain' });
      }
    } catch {
      if (type === 'form_submit') return Promise.resolve({ status: 'uncertain' });
    }
  }
  window._moreAiTrack = trackEvent;

  // E: Track section_view (01-07 + skill-drop-panel) and scroll_depth (25/50/75/100) once per session
  function initSectionAndScrollTracking() {
    const seenSections = new Set();
    const seenDepths = new Set();
    const targets = [
      { sel: '#skill-drop-panel', id: 'section:skill_drop', label: '10 个 AI 助理卡片' },
      ...folderDefs.map((f) => ({ sel: `#${f.id}`, id: `section:${f.num}_${f.id}`, label: `${f.num} ${f.label}` }))
    ];
    if (typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting || viewHome.hidden) return;
            const tId = entry.target.dataset.trackSecId;
            const tLbl = entry.target.dataset.trackSecLbl;
            if (tId && !seenSections.has(tId)) {
              seenSections.add(tId);
              trackEvent('section_view', tId, tLbl);
            }
          });
        },
        { threshold: 0.2 }
      );
      targets.forEach((t) => {
        const el = document.querySelector(t.sel);
        if (el) {
          el.dataset.trackSecId = t.id;
          el.dataset.trackSecLbl = t.label;
          io.observe(el);
        }
      });
    }

    let depthTick = false;
    window.addEventListener(
      'scroll',
      () => {
        if (depthTick || viewHome.hidden) return;
        depthTick = true;
        requestAnimationFrame(() => {
          depthTick = false;
          const maxH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          const pct = Math.min(100, Math.round(((window.scrollY + window.innerHeight * 0.2) / maxH) * 100));
          [25, 50, 75, 100].forEach((mark) => {
            if (pct >= mark && !seenDepths.has(mark)) {
              seenDepths.add(mark);
              trackEvent('scroll_depth', `scroll:${mark}`, `滑动深度 ${mark}%`, { depth: mark });
            }
          });
        });
      },
      { passive: true }
    );
  }

  // Public #stats rendering removed (S1+S2: private Google-authenticated Apps Script admin only).

  // Track session duration (fires reliably via sendBeacon on tab hide / close)
  if ((window.location.hash || '').replace(/^#/, '') !== 'stats') {
    let activeSince = Date.now();
    let accumulatedMs = 0;
    let durationSent = false;

    const flushDuration = () => {
      if (durationSent) return;
      if (activeSince) {
        accumulatedMs += Date.now() - activeSince;
        activeSince = 0;
      }
      const sec = Math.min(1800, Math.round(accumulatedMs / 1000));
      if (sec >= 2) {
        durationSent = true;
        trackEvent('session_duration', 'session:duration', `${sec} 秒`, { seconds: sec });
      }
    };

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        flushDuration();
      } else {
        activeSince = Date.now();
        accumulatedMs = 0;
        durationSent = false;
      }
    });
    window.addEventListener('pagehide', flushDuration);
  }

  // ==================== V31: MOBILE-ONLY ENHANCEMENTS (M2, M4, M6, M7) ====================
  function getMobileSwipeHintText() {
    const lang = getLang();
    if (lang === 'en') return '← Swipe for more →';
    if (lang === 'ms') return '← Leret untuk lagi →';
    return '← 左右滑看更多 →';
  }

  function initMobileCarousels() {
    const configs = [
      { sel: '#solutions-grid', key: 'solutions', label: 'AI 业务方案' },
      { sel: '#teaching .teaching-visual-cards', key: 'teaching', label: '实战教学方向' },
      { sel: '#featured-library-grid', key: 'knowledge', label: '实战资料库' },
      { sel: '#cooperate-grid', key: 'cooperate', label: '怎么合作' }
    ];
    const hintText = getMobileSwipeHintText();
    const lang = getLang();

    configs.forEach(({ sel, key, label }) => {
      const track = document.querySelector(sel);
      if (!track || !track.parentElement) return;
      const cards = Array.from(track.children).filter((c) => c.nodeType === 1);
      if (cards.length < 2) return;

      // Hint above
      let hint = track.previousElementSibling;
      if (!hint || !hint.classList.contains('m-swipe-hint')) {
        hint = document.createElement('p');
        hint.className = 'm-swipe-hint';
        hint.setAttribute('aria-hidden', 'true');
        track.parentElement.insertBefore(hint, track);
      }
      hint.textContent = hintText;

      // Dots below
      let dotsWrap = track.nextElementSibling;
      if (!dotsWrap || !dotsWrap.classList.contains('m-swipe-dots')) {
        dotsWrap = document.createElement('div');
        dotsWrap.className = 'm-swipe-dots';
        track.parentElement.insertBefore(dotsWrap, track.nextSibling);
      }
      dotsWrap.innerHTML = cards
        .map(
          (_, i) =>
            `<button type="button" class="m-swipe-dot ${i === 0 ? 'is-active' : ''}" data-dot-idx="${i}" aria-label="${
              lang === 'en' ? `Slide ${i + 1}` : lang === 'ms' ? `Slaid ${i + 1}` : `第 ${i + 1} 张`
            }"></button>`
        )
        .join('');

      const dots = Array.from(dotsWrap.querySelectorAll('.m-swipe-dot'));
      dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
          const target = cards[i];
          if (!target) return;
          track.scrollTo({ left: target.offsetLeft - track.offsetLeft, behavior: 'smooth' });
        });
      });

      if (!track.dataset.carouselBound) {
        track.dataset.carouselBound = '1';
        let rafId = null;
        let lastTrackedSlide = 0;
        let trackTimer = null;
        track.addEventListener(
          'scroll',
          () => {
            if (rafId) return;
            rafId = requestAnimationFrame(() => {
              rafId = null;
              const kids = Array.from(track.children).filter((c) => c.nodeType === 1);
              const wrap = track.nextElementSibling;
              if (!wrap || !wrap.classList.contains('m-swipe-dots') || !kids.length) return;
              const center = track.scrollLeft + track.clientWidth * 0.42;
              let best = 0;
              let bestDist = Infinity;
              kids.forEach((k, idx) => {
                const kCenter = k.offsetLeft - track.offsetLeft + k.offsetWidth / 2;
                const d = Math.abs(kCenter - center);
                if (d < bestDist) {
                  bestDist = d;
                  best = idx;
                }
              });
              wrap.querySelectorAll('.m-swipe-dot').forEach((dEl, idx) => {
                dEl.classList.toggle('is-active', idx === best);
              });
              if (best !== lastTrackedSlide) {
                clearTimeout(trackTimer);
                trackTimer = setTimeout(() => {
                  if (best !== lastTrackedSlide) {
                    lastTrackedSlide = best;
                    trackEvent('swipe_cards', `swipe:${key}:${best + 1}`, `${label} · 第 ${best + 1} 张`);
                  }
                }, 260);
              }
            });
          },
          { passive: true }
        );
      }
    });
  }

  function refreshReadMoreLabels() {
    const lang = getLang();
    const more = lang === 'en' ? 'Read more' : lang === 'ms' ? 'Baca lagi' : '阅读更多';
    const less = lang === 'en' ? 'Show less' : lang === 'ms' ? 'Ringkas' : '收起';
    document.querySelectorAll('.m-readmore-btn').forEach((btn) => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.textContent = expanded ? less : more;
    });
  }

  function initMobileReadMore() {
    const configs = [
      { sel: '#about .about-body-text', key: 'about', label: '关于 MORE AI' },
      { sel: '#about .hong-profile-box p', key: 'hong', label: 'Hong 介绍' },
      { sel: '#teaching .teaching-desc', key: 'teaching', label: '实战教学' },
      { sel: '#knowledge .section-lead', key: 'knowledge', label: '实战资料库' }
    ];
    configs.forEach(({ sel, key, label }) => {
      const p = document.querySelector(sel);
      if (!p || p.dataset.clampInit) return;
      p.dataset.clampInit = '1';
      p.classList.add('m-clamp-p');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'm-readmore-btn';
      btn.setAttribute('aria-expanded', 'false');
      p.insertAdjacentElement('afterend', btn);
      btn.addEventListener('click', () => {
        const expanded = p.classList.toggle('is-expanded');
        btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        refreshReadMoreLabels();
        trackEvent(
          'read_more',
          `readmore:${key}:${expanded ? 'expand' : 'collapse'}`,
          `${label} · ${expanded ? '展开' : '收起'}`
        );
        recalcFolderSticky();
        updateScrollSpy();
      });
    });
    refreshReadMoreLabels();
  }

  function renderMobileShelfMenu() {
    const menu = document.getElementById('m-shelf-menu');
    if (!menu) return;
    menu.innerHTML = folderDefs
      .map(
        (f, idx) =>
          `<button type="button" class="m-shelf-item ${idx === lastActiveFolderIdx ? 'is-active' : ''}" data-m-folder="${f.id}"><em>${f.num}</em><span>${f.label}</span></button>`
      )
      .join('');
    menu.querySelectorAll('.m-shelf-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.mFolder;
        menu.hidden = true;
        const trig = document.getElementById('m-shelf-trigger');
        if (trig) trig.setAttribute('aria-expanded', 'false');
        scrollToSection(id);
      });
    });
  }

  function initMobileShelfAndBar() {
    renderMobileShelfMenu();
    const trig = document.getElementById('m-shelf-trigger');
    const menu = document.getElementById('m-shelf-menu');
    if (trig && menu && !trig.dataset.bound) {
      trig.dataset.bound = '1';
      trig.addEventListener('click', (e) => {
        e.stopPropagation();
        const nextOpen = menu.hidden;
        menu.hidden = !nextOpen;
        trig.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      });
      document.addEventListener('click', (e) => {
        if (!menu.hidden && !e.target.closest('#folder-shelf')) {
          menu.hidden = true;
          trig.setAttribute('aria-expanded', 'false');
        }
      });
    }

    // M6: Hide bottom bar while typing in any input/select/textarea
    if (!document.body.dataset.kbBound) {
      document.body.dataset.kbBound = '1';
      document.addEventListener('focusin', (e) => {
        if (e.target && e.target.matches && e.target.matches('input, select, textarea')) {
          document.body.classList.add('m-kb-open');
        }
      });
      document.addEventListener('focusout', () => {
        setTimeout(() => {
          const ae = document.activeElement;
          const isField = ae && ae.matches && ae.matches('input, select, textarea');
          if (!isField) document.body.classList.remove('m-kb-open');
        }, 120);
      });
    }
  }

  // ==================== LATEST EVENTS SECTION & REGISTRATION MODAL ====================
  let loadedEvents = [];
  let homeEventsMode = '';
  let eventsLoadState = 'loading'; // 'loading' | 'loaded' | 'empty' | 'error'
  let activeEventModal = null;
  let activeEventStatusKind = null; // 'loading' | 'not_found' | 'load_error' | null
  let eventWaRedirectTimer = null;
  let eventDeepLinkActive = false;
  let eventDeepLinkDismissed = false;
  const requestedEventId = (() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return (params.get('event') || '').trim();
    } catch (_) {
      return '';
    }
  })();

  const EVENTS_I18N = {
    zh: {
      kicker: '最新活动',
      title: '最新活动',
      lead: '近期公开分享会、实战工作坊与线下交流，欢迎直接在线报名。',
      pageTitle: '最新活动｜MORE AI',
      backHome: '← 返回官网',
      moreEventsBtn: '更多活动 →',
      loadingMsg: '读取中…',
      emptyMsg: '暂时没有活动，下一场会放在这里。',
      errorMsg: '暂时读不到活动，请稍后再试。',
      askWaLink: '有问题？先 WhatsApp 问我们',
      shareBtn: '分享活动',
      shareCopied: '已复制活动链接！',
      introMore: '展开介绍',
      introLess: '收起',
      mytSuffix: '（马来西亚时间）',
      sessionLabel: '选择日期和时间',
      sessionPh: '请选择',
      attendLabel: '参加方式',
      attendPh: '请选择',
      attendOnline: '线上',
      attendOffline: '线下',
      attendRowPrefix: '参加方式：',
      registerBtn: '立即报名',
      modalTitle: '活动报名',
      optionalSuffix: '（选填）',
      openingTitle: '正在打开报名表…',
      openingDesc: '正在读取活动信息，请稍候。',
      notFoundTitle: '活动已结束或不存在',
      notFoundDesc: '此活动已结束或不存在。你可以关闭此窗口继续浏览 MORE AI 官网。',
      loadErrorTitle: '暂时无法打开报名表',
      loadErrorDesc: '读取活动信息失败，请稍后再试。',
      nameLabel: '姓名',
      namePh: '请输入你的姓名',
      phoneLabel: 'WhatsApp',
      phonePh: '例如：011-1111 1111',
      phoneOtherOpt: '其他',
      phoneOtherPh: '例如：+971 50 123 4567',
      emailLabel: '邮箱',
      emailPh: '例如：name@example.com',
      fieldPh: (lbl) => `请输入${lbl}`,
      privacy: '您的资料只用于本次活动的联系与通知。',
      submitBtn: '确认报名',
      submittingBtn: '提交中…',
      successTitle: '报名成功！',
      successSub: '我们已收到你的报名资料。',
      successDuplicate: '你已报名过此活动，无需重复提交。',
      successNotice: '请留意确认邮件与活动通知。',
      redirectHint: '3 秒后将自动跳转到 WhatsApp…',
      openWaBtn: '打开 WhatsApp',
      backToEventsBtn: '返回活动页面',
      closeBtn: '关闭',
      err: {
        name: '请填写你的姓名。',
        phone: '请填写有效的 WhatsApp 号码。',
        email: '请填写有效的邮箱地址。',
        field: (f) => `请填写必填项：${f || ''}`,
        sessionEmpty: '请选择日期和时间',
        session: '这个时间可能已经开始，请刷新后再选',
        attend: '请选择参加方式。',
        already: '这个邮箱已经报过名了，要改时间请 WhatsApp 联系我们',
        closed: '该活动报名已结束或暂未开放。',
        busy: '当前提交人数较多，请稍后再试。',
        server: '提交失败，请稍后重试或直接通过 WhatsApp 联系我们。'
      }
    },
    en: {
      kicker: 'Latest Events',
      title: 'Latest Events',
      lead: 'Upcoming workshops, live sessions, and meetups — register directly online.',
      pageTitle: 'Latest Events | MORE AI',
      backHome: '← Back to Home',
      moreEventsBtn: 'More events →',
      loadingMsg: 'Loading…',
      emptyMsg: 'No upcoming events right now. The next one will be posted here.',
      errorMsg: 'Unable to load events right now. Please try again later.',
      askWaLink: 'Have a question? Ask us on WhatsApp',
      shareBtn: 'Share event',
      shareCopied: 'Event link copied!',
      introMore: 'Read more',
      introLess: 'Show less',
      mytSuffix: ' (MYT)',
      sessionLabel: 'Select date and time',
      sessionPh: 'Please select',
      attendLabel: 'Attendance Mode',
      attendPh: 'Please select',
      attendOnline: 'Online',
      attendOffline: 'In person',
      attendRowPrefix: 'Attendance: ',
      registerBtn: 'Register Now',
      modalTitle: 'Event Registration',
      optionalSuffix: ' (Optional)',
      openingTitle: 'Opening registration form…',
      openingDesc: 'Loading event details, please wait a moment.',
      notFoundTitle: 'Event Unavailable',
      notFoundDesc: 'This event has ended or does not exist. You can close this window to browse MORE AI.',
      loadErrorTitle: 'Unable to Load Event',
      loadErrorDesc: 'Failed to load event details. Please try again later.',
      nameLabel: 'Full Name',
      namePh: 'Enter your name',
      phoneLabel: 'WhatsApp',
      phonePh: 'e.g. 011-1111 1111',
      phoneOtherOpt: 'Other',
      phoneOtherPh: 'e.g. +971 50 123 4567',
      emailLabel: 'Email',
      emailPh: 'e.g. name@example.com',
      fieldPh: (lbl) => `Enter ${lbl}`,
      privacy: 'Your information will only be used to contact and notify you about this event.',
      submitBtn: 'Confirm Registration',
      submittingBtn: 'Submitting…',
      successTitle: 'Registration Successful!',
      successSub: 'We have received your registration details.',
      successDuplicate: 'You have already registered for this event.',
      successNotice: 'Please watch for your confirmation email and event updates.',
      redirectHint: 'Redirecting to WhatsApp in 3 seconds…',
      openWaBtn: 'Open WhatsApp',
      backToEventsBtn: 'Back to Events',
      closeBtn: 'Close',
      err: {
        name: 'Please enter your name.',
        phone: 'Please enter a valid WhatsApp number.',
        email: 'Please enter a valid email address.',
        field: (f) => `Please fill in the required field: ${f || ''}`,
        sessionEmpty: 'Please select a date and time.',
        session: 'This time slot may have already started — please refresh and choose another.',
        attend: 'Please select how you will attend.',
        already: 'This email is already registered. Please WhatsApp us if you need to change your time.',
        closed: 'Registration for this event is closed.',
        busy: 'High traffic right now. Please try again in a moment.',
        server: 'Submission failed. Please try again or contact us on WhatsApp.'
      }
    },
    ms: {
      kicker: 'Acara Terkini',
      title: 'Acara Terkini',
      lead: 'Sesi perkongsian, bengkel praktikal dan perjumpaan terkini — daftar terus di sini.',
      pageTitle: 'Acara Terkini | MORE AI',
      backHome: '← Kembali ke Utama',
      moreEventsBtn: 'Lagi acara →',
      loadingMsg: 'Sedang memuatkan…',
      emptyMsg: 'Tiada acara buat masa ini. Acara seterusnya akan dipaparkan di sini.',
      errorMsg: 'Tidak dapat memuatkan acara buat masa ini. Sila cuba lagi sebentar lagi.',
      askWaLink: 'Ada soalan? Tanya kami di WhatsApp',
      shareBtn: 'Kongsi acara',
      shareCopied: 'Pautan acara disalin!',
      introMore: 'Baca lagi',
      introLess: 'Tutup',
      mytSuffix: ' (Waktu Malaysia)',
      sessionLabel: 'Pilih tarikh dan masa',
      sessionPh: 'Sila pilih',
      attendLabel: 'Cara Penyertaan',
      attendPh: 'Sila pilih',
      attendOnline: 'Dalam talian',
      attendOffline: 'Bersemuka',
      attendRowPrefix: 'Penyertaan: ',
      registerBtn: 'Daftar Sekarang',
      modalTitle: 'Pendaftaran Acara',
      optionalSuffix: ' (Pilihan)',
      openingTitle: 'Membuka borang pendaftaran…',
      openingDesc: 'Sedang memuatkan maklumat acara, sila tunggu sebentar.',
      notFoundTitle: 'Acara Tidak Tersedia',
      notFoundDesc: 'Acara ini telah tamat atau tidak wujud. Anda boleh tutup tetingkap ini untuk melayari MORE AI.',
      loadErrorTitle: 'Gagal Memuatkan Acara',
      loadErrorDesc: 'Gagal memuatkan maklumat acara. Sila cuba lagi sebentar lagi.',
      nameLabel: 'Nama Penuh',
      namePh: 'Masukkan nama anda',
      phoneLabel: 'WhatsApp',
      phonePh: 'cth. 011-1111 1111',
      phoneOtherOpt: 'Lain-lain',
      phoneOtherPh: 'cth. +971 50 123 4567',
      emailLabel: 'E-mel',
      emailPh: 'cth. nama@example.com',
      fieldPh: (lbl) => `Masukkan ${lbl}`,
      privacy: 'Maklumat anda hanya digunakan untuk menghubungi dan memaklumkan anda mengenai acara ini.',
      submitBtn: 'Sahkan Pendaftaran',
      submittingBtn: 'Menghantar…',
      successTitle: 'Pendaftaran Berjaya!',
      successSub: 'Kami telah menerima maklumat pendaftaran anda.',
      successDuplicate: 'Anda telah pun mendaftar untuk acara ini.',
      successNotice: 'Sila semak e-mel pengesahan dan makluman acara.',
      redirectHint: 'Mengalih ke WhatsApp dalam 3 saat…',
      openWaBtn: 'Buka WhatsApp',
      backToEventsBtn: 'Kembali ke Halaman Acara',
      closeBtn: 'Tutup',
      err: {
        name: 'Sila masukkan nama anda.',
        phone: 'Sila masukkan nombor WhatsApp yang sah.',
        email: 'Sila masukkan alamat e-mel yang sah.',
        field: (f) => `Sila isi ruangan wajib: ${f || ''}`,
        sessionEmpty: 'Sila pilih tarikh dan masa.',
        session: 'Masa ini mungkin sudah bermula — sila muat semula dan pilih yang lain.',
        attend: 'Sila pilih cara penyertaan anda.',
        already: 'E-mel ini telah pun berdaftar. Sila hubungi kami di WhatsApp jika ingin tukar masa.',
        closed: 'Pendaftaran untuk acara ini telah ditutup.',
        busy: 'Trafik tinggi buat masa ini. Sila cuba sebentar lagi.',
        server: 'Penghantaran gagal. Sila cuba lagi atau hubungi kami di WhatsApp.'
      }
    }
  };

  function getEventsCopy() {
    const lang = getLang();
    return EVENTS_I18N[lang] || EVENTS_I18N.zh;
  }

  function createEventSvg(kind, size = 18) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', kind === 'check' ? '2.8' : '1.9');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('ev-svg-icon');

    const add = (tag, attrs) => {
      const el = document.createElementNS(NS, tag);
      Object.keys(attrs).forEach((k) => el.setAttribute(k, attrs[k]));
      svg.appendChild(el);
    };

    if (kind === 'calendar') {
      add('rect', { x: '3', y: '4', width: '18', height: '18', rx: '2.5' });
      add('line', { x1: '16', y1: '2', x2: '16', y2: '6' });
      add('line', { x1: '8', y1: '2', x2: '8', y2: '6' });
      add('line', { x1: '3', y1: '10', x2: '21', y2: '10' });
      add('rect', { x: '7', y: '14', width: '2.5', height: '2.5', rx: '0.5', fill: 'currentColor', stroke: 'none' });
      add('rect', { x: '11.5', y: '14', width: '2.5', height: '2.5', rx: '0.5', fill: 'currentColor', stroke: 'none' });
    } else if (kind === 'clock') {
      add('circle', { cx: '12', cy: '12', r: '9.5' });
      add('polyline', { points: '12 7 12 12 15.5 14' });
    } else if (kind === 'video') {
      add('rect', { x: '2.5', y: '6', width: '14', height: '12', rx: '2.2' });
      add('polygon', { points: '22 7.5 16.5 12 22 16.5 22 7.5' });
    } else if (kind === 'pin') {
      add('path', { d: 'M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 1 1 18.5 10c0 5.4-6.5 11-6.5 11z' });
      add('circle', { cx: '12', cy: '10', r: '2.3' });
    } else if (kind === 'mail') {
      add('rect', { x: '2.5', y: '5', width: '19', height: '14', rx: '2.2' });
      add('polyline', { points: '3 6.5 12 13 21 6.5' });
    } else if (kind === 'check') {
      add('polyline', { points: '5 12.5 10 17.5 19.5 7.5' });
    }
    return svg;
  }

  function formatSingleDate(dateStr, lang) {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(dateStr || '').trim());
    if (!m) return String(dateStr || '').trim();
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    const dt = new Date(Date.UTC(y, mo - 1, d));
    const wd = dt.getUTCDay();
    if (lang === 'en') {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const mons = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${days[wd]}, ${d} ${mons[mo - 1]} ${y}`;
    }
    if (lang === 'ms') {
      const days = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
      const mons = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
      return `${days[wd]}, ${d} ${mons[mo - 1]} ${y}`;
    }
    const days = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    return `${y}年${mo}月${d}日 ${days[wd]}`;
  }

  function formatEventDate(ev, lang) {
    const d1 = String(ev.date || '').trim();
    const d2 = String(ev.endDate || '').trim();
    if (!d1) return '';
    if (d2 && d2 !== d1) {
      return `${formatSingleDate(d1, lang)} – ${formatSingleDate(d2, lang)}`;
    }
    return formatSingleDate(d1, lang);
  }

  function formatClockPart(hh, mm, lang) {
    const h = Number(hh);
    const min = String(mm).padStart(2, '0');
    const h12 = h % 12 === 0 ? 12 : h % 12;
    if (lang === 'en') {
      return `${h12}:${min} ${h >= 12 ? 'PM' : 'AM'}`;
    }
    if (lang === 'ms') {
      const period = h < 12 ? 'pagi' : h < 14 ? 'tengah hari' : h < 19 ? 'petang' : 'malam';
      return `${h12}:${min} ${period}`;
    }
    const period = h < 6 ? '凌晨' : h < 12 ? '上午' : h === 12 ? '中午' : h < 18 ? '下午' : '晚上';
    return `${period} ${h12}:${min}`;
  }

  function formatEventTime(ev, lang, copy, withMyt = true) {
    const raw = String(ev.time || '').trim();
    if (!raw) return '';
    let formatted = raw;
    const rangeMatch = /^(\d{1,2}):(\d{2})\s*[-–~至]\s*(\d{1,2}):(\d{2})$/.exec(raw);
    const singleMatch = /^(\d{1,2}):(\d{2})$/.exec(raw);
    if (singleMatch) {
      formatted = formatClockPart(singleMatch[1], singleMatch[2], lang);
    } else if (rangeMatch) {
      const startPart = formatClockPart(rangeMatch[1], rangeMatch[2], lang);
      const endH = Number(rangeMatch[3]);
      const endMin = String(rangeMatch[4]).padStart(2, '0');
      const endH12 = endH % 12 === 0 ? 12 : endH % 12;
      if (lang === 'en') {
        formatted = `${startPart} – ${endH12}:${endMin} ${endH >= 12 ? 'PM' : 'AM'}`;
      } else if (lang === 'ms') {
        formatted = `${startPart} – ${formatClockPart(rangeMatch[3], rangeMatch[4], lang)}`;
      } else {
        formatted = `${startPart} – ${endH12}:${endMin}`;
      }
    }
    if (withMyt && !/(马来西亚|MYT|Malaysia)/i.test(formatted)) {
      return `${formatted}${copy.mytSuffix}`;
    }
    return formatted;
  }

  function formatEventLocation(ev) {
    const mode = String(ev.mode || '').trim();
    const place = String(ev.place || '').trim();
    if (mode && place && place !== mode) {
      return mode.includes(place) ? mode : `${mode} · ${place}`;
    }
    return mode || place || '';
  }

  function getEventLocationIconKind(ev) {
    const text = `${ev.mode || ''} ${ev.place || ''}`;
    if (/(线上|在线|zoom|online|webinar|google meet|meet|teams|live|dalam talian)/i.test(text)) {
      return 'video';
    }
    return 'pin';
  }

  function getEventSessions(ev) {
    if (!ev || !Array.isArray(ev.sessions)) return [];
    return ev.sessions
      .filter((s) => s && s.id && s.date)
      .slice()
      .sort((a, b) => {
        const dc = String(a.date).trim().localeCompare(String(b.date).trim());
        if (dc !== 0) return dc;
        return String(a.start || '').trim().localeCompare(String(b.start || '').trim());
      });
  }

  function formatEventSessionsDates(sessions, lang) {
    const seen = new Set();
    const dates = [];
    sessions.forEach((s) => {
      const d = String(s.date || '').trim();
      if (d && !seen.has(d)) {
        seen.add(d);
        dates.push(formatSingleDate(d, lang));
      }
    });
    const sep = lang === 'zh' ? '、' : ', ';
    return dates.join(sep);
  }

  function isHybridEvent(ev) {
    return String((ev && ev.mode) || '').trim() === '线上+线下';
  }

  function formatAttendDisplay(attendVal, copy) {
    if (attendVal === '线上') return copy.attendOnline;
    if (attendVal === '线下') return copy.attendOffline;
    return String(attendVal || '').trim();
  }

  function formatSessionSlotTime(sess) {
    const start = String((sess && sess.start) || '').trim();
    const end = String((sess && sess.end) || '').trim();
    if (start && end) return `${start}–${end}`;
    return start || end || '';
  }

  function parseReturnedSession(sessionStr, fallbackSess) {
    const raw = String(sessionStr || '').trim();
    if (raw) {
      const m = /^(\d{4}-\d{1,2}-\d{1,2})(?:\s+(.+))?$/.exec(raw);
      if (m) {
        return { date: m[1], time: (m[2] || '').trim(), raw };
      }
      return { date: '', time: '', raw };
    }
    if (fallbackSess) {
      const t = formatSessionSlotTime(fallbackSess);
      return {
        date: String(fallbackSess.date || '').trim(),
        time: t,
        raw: t ? `${fallbackSess.date} ${t}` : String(fallbackSess.date || '').trim()
      };
    }
    return null;
  }

  function buildSessionInfoItems(sessions, lang, copy, withMyt = true) {
    const items = [];
    if (!sessions || !sessions.length) return items;
    const formattedTimes = sessions.map((s) => {
      const slot = formatSessionSlotTime(s);
      return slot ? formatEventTime({ time: slot }, lang, copy, withMyt) : '';
    });
    const nonEmpty = formattedTimes.filter(Boolean);
    if (nonEmpty.length === 0) {
      const dateText = formatEventSessionsDates(sessions, lang);
      if (dateText) items.push({ icon: 'calendar', text: dateText });
      return items;
    }
    const allHaveTime = nonEmpty.length === sessions.length;
    const uniqueTimes = new Set(nonEmpty);
    if (allHaveTime && uniqueTimes.size === 1) {
      const dateText = formatEventSessionsDates(sessions, lang);
      if (dateText) items.push({ icon: 'calendar', text: dateText });
      items.push({ icon: 'clock', text: nonEmpty[0] });
      return items;
    }
    sessions.forEach((s, idx) => {
      const d = formatSingleDate(s.date, lang);
      const t = formattedTimes[idx];
      const text = t ? `${d} ${t}` : d;
      if (text) items.push({ icon: 'calendar', text });
    });
    return items;
  }

  function buildEventInfoRows(ev, lang, copy) {
    const rows = [];
    const sessions = getEventSessions(ev);
    if (sessions.length > 0) {
      buildSessionInfoItems(sessions, lang, copy, true).forEach((it) => rows.push(it));
    } else {
      const dateText = formatEventDate(ev, lang);
      if (dateText) rows.push({ icon: 'calendar', text: dateText });
      const timeText = formatEventTime(ev, lang, copy, true);
      if (timeText) rows.push({ icon: 'clock', text: timeText });
    }
    const locText = formatEventLocation(ev);
    if (locText) rows.push({ icon: getEventLocationIconKind(ev), text: locText });
    return rows;
  }

  function isSafeHttpUrl(url) {
    return typeof url === 'string' && /^https?:\/\//i.test(url.trim());
  }

  function setEventsVisible(visible) {
    const sec = document.getElementById('events');
    if (sec) sec.hidden = isEventsPage ? false : !visible;
  }

  function mountDefaultEventCover(posterWrap, titleText) {
    posterWrap.textContent = '';
    posterWrap.classList.add('is-default-cover');

    const bgImg = document.createElement('img');
    bgImg.className = 'event-poster is-default-bg';
    bgImg.src = `${ASSET_ROOT}/assets/event-cover-default.jpg`;
    bgImg.alt = '';
    bgImg.loading = 'lazy';
    posterWrap.appendChild(bgImg);

    const overlay = document.createElement('div');
    overlay.className = 'event-cover-overlay';
    const titleEl = document.createElement('div');
    titleEl.className = 'event-cover-title';
    const cleanTitle = String(titleText || '').trim();
    if (cleanTitle.length > 22) titleEl.classList.add('is-long');
    titleEl.textContent = cleanTitle;
    overlay.appendChild(titleEl);
    posterWrap.appendChild(overlay);
  }

  function buildEventCover(ev) {
    const posterWrap = document.createElement('div');
    posterWrap.className = 'event-poster-wrap';
    const titleText = String(ev.title || '');

    if (isSafeHttpUrl(ev.poster)) {
      const img = document.createElement('img');
      img.className = 'event-poster is-custom';
      img.src = ev.poster.trim();
      img.alt = titleText;
      img.loading = 'lazy';
      img.addEventListener('error', () => {
        mountDefaultEventCover(posterWrap, titleText);
      }, { once: true });
      posterWrap.appendChild(img);
    } else {
      mountDefaultEventCover(posterWrap, titleText);
    }
    return posterWrap;
  }

  function normalizeEventDateKey(dateStr) {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(dateStr || '').trim());
    if (!m) return '';
    return `${m[1]}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}`;
  }

  function normalizeEventTimeKey(timeStr) {
    const m = /(\d{1,2}):(\d{2})/.exec(String(timeStr || '').trim());
    if (!m) return '99:99';
    return `${String(m[1]).padStart(2, '0')}:${m[2]}`;
  }

  function getEventSortKey(ev) {
    if (!ev) return '9999-99-99 99:99';
    const sessions = getEventSessions(ev);
    if (sessions.length) {
      const first = sessions[0];
      const d = normalizeEventDateKey(first.date);
      if (d) return `${d} ${normalizeEventTimeKey(first.start)}`;
    }
    const d = normalizeEventDateKey(ev.date);
    if (d) return `${d} ${normalizeEventTimeKey(ev.time)}`;
    return '9999-99-99 99:99';
  }

  function sortEventsByDate(list) {
    return (Array.isArray(list) ? list : [])
      .map((ev, idx) => ({ ev, idx, key: getEventSortKey(ev) }))
      .sort((a, b) => {
        const cmp = a.key.localeCompare(b.key);
        return cmp !== 0 ? cmp : a.idx - b.idx;
      })
      .map((item) => item.ev);
  }

  function getHomeEvents(list) {
    const sorted = sortEventsByDate(list);
    if (!sorted.length) return [];
    if (homeEventsMode === 'none') return [];
    if (homeEventsMode === 'auto') return sorted.slice(0, 1);
    const featured = sorted.filter((ev) => ev && ev.home === true);
    if (homeEventsMode === 'pick') return featured;
    return featured.length > 0 ? featured : sorted.slice(0, 1);
  }

  function renderEventsSection() {
    const sec = document.getElementById('events');
    const grid = document.getElementById('events-grid');
    if (!sec || !grid) return;

    const lang = getLang();
    const copy = getEventsCopy();
    const kickerEl = document.getElementById('events-kicker');
    const titleEl = document.getElementById('events-title');
    const leadEl = document.getElementById('events-lead');
    const moreWrap = document.getElementById('events-more-wrap');
    const moreBtn = document.getElementById('events-more-btn');
    if (kickerEl) kickerEl.textContent = copy.kicker;
    if (titleEl) titleEl.textContent = copy.title;
    if (leadEl) leadEl.textContent = copy.lead;

    let homeEvents = [];
    if (isEventsPage) {
      document.title = copy.pageTitle;
      const backEl = document.getElementById('events-back-home');
      if (backEl) backEl.textContent = copy.backHome;
      setEventsVisible(true);
      grid.textContent = '';
      if (eventsLoadState === 'loading') {
        const p = document.createElement('p');
        p.className = 'events-state-msg';
        p.textContent = copy.loadingMsg;
        grid.appendChild(p);
        return;
      }
      if (eventsLoadState === 'error') {
        const p = document.createElement('p');
        p.className = 'events-state-msg is-error';
        p.textContent = copy.errorMsg;
        grid.appendChild(p);
        return;
      }
      if (!loadedEvents.length) {
        const p = document.createElement('p');
        p.className = 'events-state-msg';
        p.textContent = copy.emptyMsg;
        grid.appendChild(p);
        return;
      }
    } else {
      homeEvents = getHomeEvents(loadedEvents);
      if (!homeEvents.length) {
        grid.textContent = '';
        if (moreWrap) moreWrap.hidden = true;
        setEventsVisible(false);
        recalcFolderSticky();
        updateScrollSpy();
        return;
      }
      setEventsVisible(true);
      grid.textContent = '';
      if (moreWrap && moreBtn) {
        moreBtn.textContent = copy.moreEventsBtn;
        moreBtn.setAttribute('href', typeof window.withMoreAiPartner === 'function' ? window.withMoreAiPartner('./events/') : './events/');
        moreWrap.hidden = false;
      }
    }

    const eventsToRender = isEventsPage ? loadedEvents : homeEvents;
    eventsToRender.forEach((ev) => {
      const card = document.createElement('article');
      card.className = 'event-card';
      card.appendChild(buildEventCover(ev));

      const body = document.createElement('div');
      body.className = 'event-card-body';

      const h3 = document.createElement('h3');
      h3.className = 'event-card-title';
      h3.textContent = String(ev.title || '');
      body.appendChild(h3);

      const tagline = String(ev.tagline || '').trim();
      if (tagline) {
        const pTag = document.createElement('p');
        pTag.className = 'event-card-tagline';
        pTag.textContent = tagline;
        body.appendChild(pTag);
      }

      const intro = String(ev.intro || '').trim();
      if (intro) {
        const pIntro = document.createElement('p');
        pIntro.className = 'event-card-intro';
        pIntro.textContent = intro;
        body.appendChild(pIntro);
      }

      const infoRows = buildEventInfoRows(ev, lang, copy);
      if (infoRows.length) {
        const infoBox = document.createElement('div');
        infoBox.className = 'event-info-box';
        infoRows.forEach((row) => {
          const line = document.createElement('div');
          line.className = 'event-info-row';
          line.appendChild(createEventSvg(row.icon, 18));
          const span = document.createElement('span');
          span.textContent = row.text;
          line.appendChild(span);
          infoBox.appendChild(line);
        });
        body.appendChild(infoBox);
      }

      const foot = document.createElement('div');
      foot.className = 'event-card-foot';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'event-gold-btn event-reg-btn';
      btn.textContent = copy.registerBtn;
      btn.addEventListener('click', () => openEventRegisterModal(ev));
      foot.appendChild(btn);

      const askLink = document.createElement('a');
      askLink.className = 'event-ask-wa-link';
      askLink.href = buildWaUrl('event-ask', { eventTitle: String(ev.title || '').trim() });
      askLink.target = '_blank';
      askLink.rel = 'noopener noreferrer';
      askLink.dataset.waIntent = 'event-ask';
      askLink.dataset.waEventTitle = String(ev.title || '').trim();
      askLink.dataset.waLoc = '活动卡片问我们';
      askLink.textContent = copy.askWaLink;
      foot.appendChild(askLink);

      body.appendChild(foot);

      card.appendChild(body);
      grid.appendChild(card);
    });

    recalcFolderSticky();
    updateScrollSpy();
  }

  function createEventFormField({ labelText, required, optionalSuffix = '', inputType = 'text', name, placeholder, autocomplete, value = '', fieldLabel = '' }) {
    const label = document.createElement('label');
    label.className = 'wa-field event-field';

    const titleRow = document.createElement('span');
    titleRow.className = 'event-field-label';
    titleRow.textContent = required ? labelText : `${labelText}${optionalSuffix}`;
    if (required) {
      const req = document.createElement('em');
      req.className = 'event-req-mark';
      req.textContent = ' *';
      titleRow.appendChild(req);
    }
    label.appendChild(titleRow);

    const input = document.createElement('input');
    input.type = inputType;
    if (name) input.name = name;
    if (fieldLabel) input.dataset.fieldLabel = fieldLabel;
    if (placeholder) input.placeholder = placeholder;
    if (autocomplete) input.autocomplete = autocomplete;
    if (required) input.required = true;
    input.value = value;
    label.appendChild(input);

    return { label, input };
  }

  function normalizeEventPhone(codeVal, rawInput) {
    const cleaned = String(rawInput || '').trim().replace(/[\s\-()_.]/g, '');
    if (!cleaned) return '';
    if (cleaned.startsWith('+')) {
      const digits = cleaned.slice(1).replace(/\D/g, '');
      return digits.length >= 6 ? `+${digits}` : '';
    }
    if (cleaned.startsWith('00')) {
      const digits = cleaned.slice(2).replace(/\D/g, '');
      return digits.length >= 6 ? `+${digits}` : '';
    }
    if (codeVal === 'other' || !codeVal) {
      const digits = cleaned.replace(/\D/g, '');
      return digits.length >= 6 ? `+${digits}` : '';
    }
    const ccDigits = String(codeVal).replace(/\D/g, '');
    let digits = cleaned.replace(/\D/g, '');
    const minDupLen = ccDigits.length === 1 ? 11 : ccDigits.length + 8;
    if (ccDigits && digits.startsWith(ccDigits) && digits.length >= minDupLen) {
      digits = digits.slice(ccDigits.length);
    }
    digits = digits.replace(/^0+/, '');
    return digits.length >= 6 ? `+${ccDigits}${digits}` : '';
  }

  function createEventPhoneField({ labelText, required, placeholder, otherPlaceholder, otherOptLabel, codeValue = '+60', phoneValue = '' }) {
    const wrap = document.createElement('div');
    wrap.className = 'wa-field event-field';

    const titleRow = document.createElement('label');
    titleRow.className = 'event-field-label';
    titleRow.textContent = labelText;
    if (required) {
      const req = document.createElement('em');
      req.className = 'event-req-mark';
      req.textContent = ' *';
      titleRow.appendChild(req);
    }
    wrap.appendChild(titleRow);

    const row = document.createElement('div');
    row.className = 'event-phone-row';

    const select = document.createElement('select');
    select.name = 'phone_code';
    select.className = 'event-phone-code';
    select.setAttribute('aria-label', labelText);
    EVENT_PHONE_CODES.forEach((code) => {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = code;
      if (code === codeValue) opt.selected = true;
      select.appendChild(opt);
    });
    const otherOpt = document.createElement('option');
    otherOpt.value = 'other';
    otherOpt.textContent = otherOptLabel;
    if (codeValue === 'other') otherOpt.selected = true;
    select.appendChild(otherOpt);

    const input = document.createElement('input');
    input.type = 'tel';
    input.name = 'phone';
    input.className = 'event-phone-input';
    input.autocomplete = 'tel-national';
    input.placeholder = codeValue === 'other' ? otherPlaceholder : placeholder;
    if (required) input.required = true;
    input.value = phoneValue;

    select.addEventListener('change', () => {
      input.placeholder = select.value === 'other' ? otherPlaceholder : placeholder;
    });

    const cleanPhoneDisplay = () => {
      const raw = input.value.trim();
      if (!raw) return;
      const full = normalizeEventPhone(select.value, raw);
      if (!full) {
        input.value = raw.replace(/[\s\-()_.]/g, '');
        return;
      }
      if (select.value !== 'other' && full.startsWith(select.value)) {
        input.value = full.slice(select.value.length);
      } else {
        input.value = full;
      }
    };
    input.addEventListener('blur', cleanPhoneDisplay);
    select.addEventListener('change', cleanPhoneDisplay);

    row.appendChild(select);
    row.appendChild(input);
    wrap.appendChild(row);

    return { wrap, select, input };
  }

  function buildEventWaHref(eventTitle, sessionText = '', attendVal = '') {
    return buildWaUrl('event-registered', { eventTitle, sessionText, attendVal });
  }

  function renderEventSuccessInModal(ev, resJson, selectedSess = null, selectedAttend = '') {
    const lang = getLang();
    const copy = getEventsCopy();
    const titleStr = String((resJson && resJson.title) || ev.title || '');
    const parsedSess = parseReturnedSession(resJson && resJson.session, selectedSess);
    const waSessionText = parsedSess
      ? [parsedSess.date, parsedSess.time].filter(Boolean).join(' ')
      : '';
    const finalAttend = String((resJson && resJson.attend) || selectedAttend || '').trim();
    const waHref = buildEventWaHref(titleStr, waSessionText, finalAttend);

    const panel = modalBackdrop.querySelector('.modal-panel');
    if (panel) panel.classList.add('is-event-success');

    modalKicker.textContent = '';
    modalTitle.textContent = '';
    modalBody.textContent = '';

    const box = document.createElement('div');
    box.className = 'event-success-box';

    const icon = document.createElement('div');
    icon.className = 'event-success-icon';
    icon.appendChild(createEventSvg('check', 34));
    box.appendChild(icon);

    const h4 = document.createElement('h4');
    h4.className = 'event-success-title';
    h4.textContent = copy.successTitle;
    box.appendChild(h4);

    const pSub = document.createElement('p');
    pSub.className = 'event-success-sub';
    pSub.textContent = copy.successSub;
    box.appendChild(pSub);

    if (resJson && resJson.duplicate) {
      const pDup = document.createElement('p');
      pDup.className = 'event-success-note';
      pDup.textContent = copy.successDuplicate;
      box.appendChild(pDup);
    }

    const summaryCard = document.createElement('div');
    summaryCard.className = 'event-success-card';

    const sTitle = document.createElement('div');
    sTitle.className = 'event-success-card-title';
    sTitle.textContent = titleStr;
    summaryCard.appendChild(sTitle);

    let infoRows;
    if (parsedSess && (parsedSess.date || parsedSess.raw)) {
      infoRows = [];
      if (parsedSess.date) {
        infoRows.push({ icon: 'calendar', text: formatSingleDate(parsedSess.date, lang) });
      } else if (parsedSess.raw) {
        infoRows.push({ icon: 'calendar', text: parsedSess.raw });
      }
      if (parsedSess.time) {
        infoRows.push({ icon: 'clock', text: formatEventTime({ time: parsedSess.time }, lang, copy, true) });
      }
      const locText = formatEventLocation(ev);
      if (locText) infoRows.push({ icon: getEventLocationIconKind(ev), text: locText });
    } else {
      infoRows = buildEventInfoRows(ev, lang, copy);
    }
    if (finalAttend) {
      infoRows.push({
        icon: finalAttend === '线上' ? 'video' : 'pin',
        text: `${copy.attendRowPrefix}${formatAttendDisplay(finalAttend, copy)}`
      });
    }
    if (infoRows.length) {
      const rowsWrap = document.createElement('div');
      rowsWrap.className = 'event-success-card-rows';
      infoRows.forEach((row) => {
        const line = document.createElement('div');
        line.className = 'event-info-row';
        line.appendChild(createEventSvg(row.icon, 17));
        const span = document.createElement('span');
        span.textContent = row.text;
        line.appendChild(span);
        rowsWrap.appendChild(line);
      });
      summaryCard.appendChild(rowsWrap);
    }
    box.appendChild(summaryCard);

    const noticeBar = document.createElement('div');
    noticeBar.className = 'event-success-notice';
    noticeBar.appendChild(createEventSvg('mail', 17));
    const noticeSpan = document.createElement('span');
    noticeSpan.textContent = copy.successNotice;
    noticeBar.appendChild(noticeSpan);
    box.appendChild(noticeBar);

    const actions = document.createElement('div');
    actions.className = 'event-success-actions';

    const waBtn = document.createElement('a');
    waBtn.href = waHref;
    waBtn.target = '_blank';
    waBtn.rel = 'noopener noreferrer';
    waBtn.className = 'event-gold-btn';
    waBtn.dataset.waIntent = 'event-registered';
    waBtn.dataset.waEventTitle = titleStr;
    waBtn.dataset.waEventSession = waSessionText;
    waBtn.dataset.waEventAttend = finalAttend;
    waBtn.dataset.waLoc = '活动报名成功';
    waBtn.textContent = copy.openWaBtn;
    actions.appendChild(waBtn);

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'event-outline-btn';
    backBtn.textContent = copy.backToEventsBtn;
    backBtn.addEventListener('click', closeModal);
    actions.appendChild(backBtn);

    box.appendChild(actions);

    const pHint = document.createElement('p');
    pHint.className = 'event-success-hint';
    pHint.textContent = copy.redirectHint;
    box.appendChild(pHint);

    modalBody.appendChild(box);

    if (eventWaRedirectTimer) clearTimeout(eventWaRedirectTimer);
    eventWaRedirectTimer = setTimeout(() => {
      eventWaRedirectTimer = null;
      if (!modalBackdrop.hidden && activeEventModal && activeEventModal.id === ev.id) {
        window.location.href = waHref;
      }
    }, 3000);
  }

  function openEventStatusModal(kind) {
    const copy = getEventsCopy();
    activeEventModal = null;
    activeEventStatusKind = kind;
    const titleText =
      kind === 'loading'
        ? copy.openingTitle
        : kind === 'not_found'
          ? copy.notFoundTitle
          : copy.loadErrorTitle;
    const descText =
      kind === 'loading'
        ? copy.openingDesc
        : kind === 'not_found'
          ? copy.notFoundDesc
          : copy.loadErrorDesc;

    openModal({
      kicker: '',
      title: titleText,
      html: '',
      panelClass: 'is-event-modal',
      hideFoot: true
    });

    modalBody.textContent = '';
    const box = document.createElement('div');
    box.className = 'event-status-box';

    if (kind === 'loading') {
      const spinner = document.createElement('div');
      spinner.className = 'event-loading-spinner';
      spinner.setAttribute('aria-hidden', 'true');
      box.appendChild(spinner);
    }

    const p = document.createElement('p');
    p.className = 'event-status-desc';
    p.textContent = descText;
    box.appendChild(p);

    if (kind !== 'loading') {
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'event-gold-btn';
      closeBtn.textContent = copy.closeBtn;
      closeBtn.addEventListener('click', closeModal);
      box.appendChild(closeBtn);
    }

    modalBody.appendChild(box);
  }

  function buildEventShareUrl(eventId) {
    const cleanId = String(eventId || '').trim();
    const slug =
      typeof window.getMoreAiCurrentPartner === 'function'
        ? window.getMoreAiCurrentPartner()
        : (typeof window.getMoreAiRef === 'function' && window.getMoreAiRef() ? window.getMoreAiRef().slug : '');
    const u = new URL('https://moreai.my/events/');
    if (slug) u.searchParams.set('partner', slug);
    if (cleanId) u.searchParams.set('event', cleanId);
    return u.toString();
  }

  function buildEventModalPoster(ev) {
    const wrap = document.createElement('div');
    wrap.className = 'event-modal-poster-wrap';
    const titleText = String(ev.title || '');
    if (isSafeHttpUrl(ev.poster)) {
      const img = document.createElement('img');
      img.className = 'event-modal-poster';
      img.src = ev.poster.trim();
      img.alt = titleText;
      img.addEventListener('error', () => {
        wrap.classList.add('is-fallback-cover');
        mountDefaultEventCover(wrap, titleText);
      }, { once: true });
      wrap.appendChild(img);
    } else {
      wrap.classList.add('is-fallback-cover');
      mountDefaultEventCover(wrap, titleText);
    }
    return wrap;
  }

  function openEventRegisterModal(ev, preserve = null) {
    const lang = getLang();
    const copy = getEventsCopy();
    activeEventStatusKind = null;
    activeEventModal = ev;
    openModal({
      kicker: '',
      title: copy.modalTitle,
      html: '',
      panelClass: 'is-event-modal',
      hideFoot: true
    });

    modalBody.textContent = '';

    // 1. Full poster (no cropping; falls back to default cover if missing/error)
    modalBody.appendChild(buildEventModalPoster(ev));

    // 2. Soft-gold event summary card (Title -> Date/Time -> Location -> Intro -> Share)
    const summaryBox = document.createElement('div');
    summaryBox.className = 'event-modal-summary';

    const sumHeadRow = document.createElement('div');
    sumHeadRow.className = 'event-modal-summary-head';

    const sumTitle = document.createElement('div');
    sumTitle.className = 'event-modal-summary-title';
    sumTitle.textContent = String(ev.title || '');
    sumHeadRow.appendChild(sumTitle);

    const shareBtn = document.createElement('button');
    shareBtn.type = 'button';
    shareBtn.className = 'event-share-btn';
    shareBtn.dataset.shareUrl = buildEventShareUrl(ev.id);
    shareBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg><span>${copy.shareBtn}</span>`;
    shareBtn.addEventListener('click', () => {
      const shareUrl = buildEventShareUrl(ev.id);
      const isMobileDevice =
        /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') ||
        (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
      const copyFallback = () => {
        const done = () => showToast(copy.shareCopied);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareUrl).then(done).catch(() => {
            const ta = document.createElement('textarea');
            ta.value = shareUrl;
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch (_) {}
            ta.remove();
            done();
          });
        } else {
          const ta = document.createElement('textarea');
          ta.value = shareUrl;
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); } catch (_) {}
          ta.remove();
          done();
        }
      };
      if (isMobileDevice && typeof navigator.share === 'function') {
        navigator.share({ title: String(ev.title || 'MORE AI'), url: shareUrl }).catch((err) => {
          if (err && err.name === 'AbortError') return;
          copyFallback();
        });
      } else {
        copyFallback();
      }
    });
    sumHeadRow.appendChild(shareBtn);
    summaryBox.appendChild(sumHeadRow);

    const compactWrap = document.createElement('div');
    compactWrap.className = 'event-modal-summary-meta-wrap';
    const compactMeta = document.createElement('div');
    compactMeta.className = 'event-modal-summary-meta';
    const compactItems = [];
    const sessions = getEventSessions(ev);
    if (sessions.length > 0) {
      buildSessionInfoItems(sessions, lang, copy, false).forEach((it) => compactItems.push(it));
    } else {
      const dStr = formatEventDate(ev, lang);
      if (dStr) compactItems.push({ icon: 'calendar', text: dStr });
      const tStr = formatEventTime(ev, lang, copy, false);
      if (tStr) compactItems.push({ icon: 'clock', text: tStr });
    }
    const lStr = formatEventLocation(ev);
    if (lStr) compactItems.push({ icon: getEventLocationIconKind(ev), text: lStr });

    compactItems.forEach((item) => {
      const chip = document.createElement('span');
      chip.className = 'event-summary-chip';
      chip.appendChild(createEventSvg(item.icon, 13));
      const txt = document.createElement('span');
      txt.textContent = item.text;
      chip.appendChild(txt);
      compactMeta.appendChild(chip);
    });

    if (compactItems.length) {
      compactWrap.appendChild(compactMeta);
      summaryBox.appendChild(compactWrap);
    }

    const introParts = [String(ev.tagline || '').trim(), String(ev.intro || '').trim()].filter(Boolean);
    if (introParts.length) {
      const introText = introParts.join('\n');
      const introWrap = document.createElement('div');
      introWrap.className = 'event-modal-intro-wrap';
      const introEl = document.createElement('p');
      introEl.className = 'event-modal-intro';
      introEl.textContent = introText;
      introWrap.appendChild(introEl);

      if (introText.length > 90 || introParts.length > 1) {
        introEl.classList.add('is-clamped');
        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'event-intro-toggle';
        toggleBtn.textContent = copy.introMore;
        toggleBtn.setAttribute('aria-expanded', 'false');
        toggleBtn.addEventListener('click', () => {
          const expanded = !introEl.classList.toggle('is-clamped');
          toggleBtn.textContent = expanded ? copy.introLess : copy.introMore;
          toggleBtn.setAttribute('aria-expanded', String(expanded));
        });
        introWrap.appendChild(toggleBtn);
      }
      summaryBox.appendChild(introWrap);
    }

    modalBody.appendChild(summaryBox);

    const form = document.createElement('form');
    form.className = 'event-reg-form';
    form.id = 'event-reg-form';
    form.noValidate = false;

    const nameField = createEventFormField({
      labelText: copy.nameLabel,
      required: true,
      inputType: 'text',
      name: 'name',
      placeholder: copy.namePh,
      autocomplete: 'name',
      value: (preserve && preserve.name) || ''
    });
    const phoneField = createEventPhoneField({
      labelText: copy.phoneLabel,
      required: true,
      placeholder: copy.phonePh,
      otherPlaceholder: copy.phoneOtherPh,
      otherOptLabel: copy.phoneOtherOpt,
      codeValue: (preserve && preserve.phone_code) || '+60',
      phoneValue: (preserve && preserve.phone) || ''
    });
    const emailField = createEventFormField({
      labelText: copy.emailLabel,
      required: true,
      inputType: 'email',
      name: 'email',
      placeholder: copy.emailPh,
      autocomplete: 'email',
      value: (preserve && preserve.email) || ''
    });

    form.appendChild(nameField.label);
    form.appendChild(phoneField.wrap);
    form.appendChild(emailField.label);

    // Single required dropdown for date & time when ev.sessions is non-empty
    let sessionPickerState = null;
    if (sessions.length > 0) {
      const pickerWrap = document.createElement('div');
      pickerWrap.className = 'wa-field event-field event-session-field';

      const lblEl = document.createElement('label');
      lblEl.className = 'event-field-label';
      lblEl.textContent = copy.sessionLabel;
      const reqStar = document.createElement('em');
      reqStar.className = 'event-req-mark';
      reqStar.textContent = ' *';
      lblEl.appendChild(reqStar);
      pickerWrap.appendChild(lblEl);

      const sessionSel = document.createElement('select');
      sessionSel.name = 'session';
      sessionSel.className = 'event-session-date-select';
      sessionSel.required = true;
      sessionSel.setAttribute('aria-label', copy.sessionLabel);

      const phOpt = document.createElement('option');
      phOpt.value = '';
      phOpt.textContent = copy.sessionPh;
      sessionSel.appendChild(phOpt);

      sessions.forEach((s) => {
        const opt = document.createElement('option');
        opt.value = String(s.id);
        const datePart = formatSingleDate(s.date, lang);
        const timePart = formatSessionSlotTime(s);
        opt.textContent = timePart ? `${datePart} ${timePart}` : datePart;
        sessionSel.appendChild(opt);
      });

      const prevSessId = preserve && preserve.session ? String(preserve.session) : '';
      if (prevSessId && sessions.some((s) => String(s.id) === prevSessId)) {
        sessionSel.value = prevSessId;
      }

      pickerWrap.appendChild(sessionSel);
      form.appendChild(pickerWrap);
      sessionPickerState = {
        selectEl: sessionSel,
        getSelected: () => {
          const val = sessionSel.value;
          return val ? sessions.find((s) => String(s.id) === val) || null : null;
        }
      };
    }

    // Hybrid event (ev.mode === '线上+线下'): required attendance mode selector
    let attendSelectEl = null;
    if (isHybridEvent(ev)) {
      const attendWrap = document.createElement('div');
      attendWrap.className = 'wa-field event-field event-attend-field';

      const attendLbl = document.createElement('label');
      attendLbl.className = 'event-field-label';
      attendLbl.textContent = copy.attendLabel;
      const reqMark = document.createElement('em');
      reqMark.className = 'event-req-mark';
      reqMark.textContent = ' *';
      attendLbl.appendChild(reqMark);
      attendWrap.appendChild(attendLbl);

      attendSelectEl = document.createElement('select');
      attendSelectEl.name = 'attend';
      attendSelectEl.className = 'event-session-date-select';
      attendSelectEl.required = true;
      attendSelectEl.setAttribute('aria-label', copy.attendLabel);

      const optBlank = document.createElement('option');
      optBlank.value = '';
      optBlank.textContent = copy.attendPh;
      attendSelectEl.appendChild(optBlank);

      const optOnline = document.createElement('option');
      optOnline.value = '线上';
      optOnline.textContent = copy.attendOnline;
      attendSelectEl.appendChild(optOnline);

      const optOffline = document.createElement('option');
      optOffline.value = '线下';
      optOffline.textContent = copy.attendOffline;
      attendSelectEl.appendChild(optOffline);

      if (preserve && (preserve.attend === '线上' || preserve.attend === '线下')) {
        attendSelectEl.value = preserve.attend;
      }

      attendWrap.appendChild(attendSelectEl);
      form.appendChild(attendWrap);
    }

    const dynamicInputs = [];
    const fields = Array.isArray(ev.fields) ? ev.fields : [];
    fields.forEach((f, idx) => {
      if (!f || !f.label) return;
      const lbl = String(f.label).trim();
      if (!lbl) return;
      const isReq = Boolean(f.required);
      const dyn = createEventFormField({
        labelText: lbl,
        required: isReq,
        optionalSuffix: copy.optionalSuffix,
        inputType: 'text',
        name: `extra_${idx}`,
        placeholder: typeof copy.fieldPh === 'function' ? copy.fieldPh(lbl) : copy.fieldPh,
        value: (preserve && preserve.answers && preserve.answers[lbl]) || '',
        fieldLabel: lbl
      });
      dynamicInputs.push({ label: lbl, required: isReq, input: dyn.input });
      form.appendChild(dyn.label);
    });

    // Hidden honeypot field: website
    const hpWrap = document.createElement('div');
    hpWrap.className = 'event-hp-wrap';
    hpWrap.setAttribute('aria-hidden', 'true');
    const hpInput = document.createElement('input');
    hpInput.type = 'text';
    hpInput.name = 'website';
    hpInput.tabIndex = -1;
    hpInput.autocomplete = 'off';
    hpWrap.appendChild(hpInput);
    form.appendChild(hpWrap);

    const errBox = document.createElement('p');
    errBox.className = 'event-form-error';
    errBox.setAttribute('role', 'alert');
    errBox.hidden = true;
    form.appendChild(errBox);

    const actions = document.createElement('div');
    actions.className = 'event-form-actions';

    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'event-gold-btn event-submit-btn';
    submitBtn.textContent = copy.submitBtn;
    actions.appendChild(submitBtn);

    form.appendChild(actions);

    const privacy = document.createElement('p');
    privacy.className = 'event-privacy-note';
    privacy.appendChild(document.createTextNode(copy.privacy + ' '));
    const privLink = document.createElement('a');
    privLink.href = typeof window.withMoreAiPartner === 'function'
      ? window.withMoreAiPartner(`${ASSET_ROOT}/privacy/`)
      : `${ASSET_ROOT}/privacy/`;
    privLink.target = '_blank';
    privLink.rel = 'noopener noreferrer';
    privLink.className = 'privacy-inline-link';
    privLink.textContent = lang === 'en' ? 'Privacy notice' : lang === 'ms' ? 'Notis privasi' : '隐私说明';
    privacy.appendChild(privLink);
    form.appendChild(privacy);

    const askModalWrap = document.createElement('div');
    askModalWrap.className = 'event-ask-wa-wrap';
    const askModalLink = document.createElement('a');
    askModalLink.className = 'event-ask-wa-link is-in-modal';
    askModalLink.href = buildWaUrl('event-ask', { eventTitle: String(ev.title || '').trim() });
    askModalLink.target = '_blank';
    askModalLink.rel = 'noopener noreferrer';
    askModalLink.dataset.waIntent = 'event-ask';
    askModalLink.dataset.waEventTitle = String(ev.title || '').trim();
    askModalLink.dataset.waLoc = '活动报名弹窗问我们';
    askModalLink.textContent = copy.askWaLink;
    askModalWrap.appendChild(askModalLink);
    form.appendChild(askModalWrap);

    const showErr = (msg) => {
      errBox.textContent = msg;
      errBox.hidden = false;
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const c = getEventsCopy();
      errBox.hidden = true;

      const nameVal = nameField.input.value.trim();
      const phoneVal = normalizeEventPhone(phoneField.select.value, phoneField.input.value);
      const emailVal = emailField.input.value.trim();

      if (!nameVal) {
        showErr(c.err.name);
        nameField.input.focus();
        return;
      }
      if (!phoneVal) {
        showErr(c.err.phone);
        phoneField.input.focus();
        return;
      }
      if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        showErr(c.err.email);
        emailField.input.focus();
        return;
      }

      const selectedSession = sessionPickerState ? sessionPickerState.getSelected() : null;
      if (sessionPickerState && !selectedSession) {
        showErr(c.err.sessionEmpty);
        sessionPickerState.selectEl.focus();
        return;
      }

      const attendVal = attendSelectEl ? attendSelectEl.value.trim() : '';
      if (attendSelectEl && !attendVal) {
        showErr(c.err.attend);
        attendSelectEl.focus();
        return;
      }

      const answers = {};
      for (const item of dynamicInputs) {
        const v = item.input.value.trim();
        if (item.required && !v) {
          showErr(c.err.field(item.label));
          item.input.focus();
          return;
        }
        answers[item.label] = v;
      }

      const webhookUrl = analyticsCfg && analyticsCfg.webhookUrl;
      if (!webhookUrl) {
        showErr(c.err.server);
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = c.submittingBtn;

      try {
        const ctx = getSessionContext();
        const env = detectDeviceAndBrowser();
        const ref = typeof window.getMoreAiRef === 'function' ? window.getMoreAiRef() : null;
        const payload = {
          type: 'event_register',
          event_id: ev.id,
          name: nameVal,
          phone: phoneVal,
          email: emailVal,
          answers,
          website: hpInput.value || '',
          partner: ref && ref.slug ? ref.slug : '',
          visitor_id: ctx.visitor_id,
          session_id: ctx.session_id,
          lang: getLang(),
          device: env.device,
          browser: env.browser,
          source: ctx.source,
          page_url: `${window.location.origin}${window.location.pathname}${window.location.hash || ''}`.slice(0, 300),
          ua: env.ua
        };
        if (selectedSession) {
          payload.session = String(selectedSession.id);
        }
        if (attendSelectEl && attendVal) {
          payload.attend = attendVal;
        }

        const res = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload)
        });
        const resJson = await res.json();

        if (resJson && resJson.ok === true) {
          renderEventSuccessInModal(ev, resJson, selectedSession, attendVal);
          return;
        }

        const errCode = resJson && resJson.error ? String(resJson.error) : 'server';
        if (errCode === 'field') {
          showErr(c.err.field(resJson.field || ''));
        } else if (typeof c.err[errCode] === 'string') {
          showErr(c.err[errCode]);
        } else {
          showErr(c.err.server);
        }
      } catch (_) {
        showErr(c.err.server);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = c.submitBtn;
      }
    });

    modalBody.appendChild(form);
  }

  function loadLatestEvents() {
    const webhookUrl = analyticsCfg && analyticsCfg.webhookUrl;
    const hasDeepLink = Boolean(requestedEventId);

    eventsLoadState = 'loading';
    if (isEventsPage) renderEventsSection();

    if (hasDeepLink) {
      eventDeepLinkActive = true;
      eventDeepLinkDismissed = false;
      openEventStatusModal('loading');
    }

    if (!webhookUrl) {
      loadedEvents = [];
      eventsLoadState = 'error';
      if (isEventsPage) renderEventsSection();
      else setEventsVisible(false);
      if (hasDeepLink && !eventDeepLinkDismissed) {
        openEventStatusModal('load_error');
      }
      return;
    }

    const url = `${webhookUrl}${webhookUrl.includes('?') ? '&' : '?'}action=events`;
    fetch(url)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('HTTP ' + res.status))))
      .then((json) => {
        if (!json || !json.ok || !Array.isArray(json.events)) {
          loadedEvents = [];
          eventsLoadState = 'error';
          if (isEventsPage) renderEventsSection();
          else setEventsVisible(false);
          if (hasDeepLink && !eventDeepLinkDismissed) {
            openEventStatusModal('load_error');
          }
          return;
        }
        loadedEvents = json.events;
        homeEventsMode = String(json.homeMode || '');
        eventsLoadState = loadedEvents.length > 0 ? 'loaded' : 'empty';
        if (isEventsPage || loadedEvents.length > 0) {
          renderEventsSection();
        } else {
          setEventsVisible(false);
        }

        if (hasDeepLink && !eventDeepLinkDismissed) {
          const match = loadedEvents.find((ev) => String(ev && ev.id) === requestedEventId);
          if (match) {
            openEventRegisterModal(match);
          } else {
            openEventStatusModal('not_found');
          }
        }
      })
      .catch(() => {
        loadedEvents = [];
        eventsLoadState = 'error';
        if (isEventsPage) renderEventsSection();
        else setEventsVisible(false);
        if (hasDeepLink && !eventDeepLinkDismissed) {
          openEventStatusModal('load_error');
        }
      });
  }

  // Expose lightweight hooks for i18n.js language switching
  window._moreAiSkills = data.skills || [];
  window._moreAiFolders = folderDefs;
  window._moreAiReloadEvents = loadLatestEvents;
  window._moreAiRerender = () => {
    renderSolutions();
    renderProjects();
    renderFeaturedLibrary();
    renderCooperate();
    renderFaq();
    renderHeroSkillDrop();
    renderLibrary();
    renderFooterSocials();
    renderEventsSection();
    if (activeEventStatusKind && !modalBackdrop.hidden) {
      openEventStatusModal(activeEventStatusKind);
    } else if (activeEventModal && !modalBackdrop.hidden) {
      const ef = document.getElementById('event-reg-form');
      if (ef) {
        const answers = {};
        ef.querySelectorAll('input[data-field-label]').forEach((inp) => {
          answers[inp.dataset.fieldLabel] = inp.value || '';
        });
        openEventRegisterModal(activeEventModal, {
          name: (ef.querySelector('input[name="name"]') || {}).value || '',
          phone_code: (ef.querySelector('select[name="phone_code"]') || {}).value || '+60',
          phone: (ef.querySelector('input[name="phone"]') || {}).value || '',
          email: (ef.querySelector('input[name="email"]') || {}).value || '',
          session: (ef.querySelector('select[name="session"]') || {}).value || '',
          attend: (ef.querySelector('select[name="attend"]') || {}).value || '',
          answers
        });
      }
    }
    const lang = getLang();
    folderDefs.forEach((f) => {
      const sec = document.getElementById(f.id);
      const ear = sec && sec.querySelector(':scope > .folder-ear');
      if (ear) {
        const span = ear.querySelector('span:last-child');
        if (span) span.textContent = f.label;
        ear.setAttribute(
          'aria-label',
          lang === 'en' ? `Jump to section ${f.num}: ${f.label}` : lang === 'ms' ? `Lompat ke bahagian ${f.num}: ${f.label}` : `跳转到第 ${f.num} 部分：${f.label}`
        );
      }
      const tab = folderShelfTrack && folderShelfTrack.querySelector(`.folder-shelf-tab[data-folder-id="${f.id}"] > span:last-child`);
      if (tab) tab.textContent = f.label;
    });

    // Refresh bottom form select options & claim mode copy
    const bottomForm = document.getElementById('wa-quick-form');
    const bottomBox = document.getElementById('wa-quick-box');
    if (bottomForm) {
      refreshInquiryPhoneCopy(bottomForm);
      refreshInquiryEmailCopy(bottomForm);
      refreshInquiryNameAndIndustryCopy(bottomForm);
      const sel = bottomForm.querySelector('select[name="company"]');
      populateIndustrySelect(sel);
      const qSel = bottomForm.querySelector('select[name="question"]');
      populateQuestionSelect(qSel);
      const topicEl = bottomForm.querySelector('input[name="topic"]');
      if (topicEl && bottomTopicMeta) topicEl.value = formatClaimTopicText(bottomTopicMeta);
      applyFormMode(bottomBox, bottomForm, { topic: topicEl ? topicEl.value : '' });
    }

    if (bottomSubmitState) {
      renderBottomSubmitStatus(bottomSubmitState);
    }

    // Refresh open claim modal if currently displayed (preserving status screen or user's typed values!)
    if (modalSubmitState && !modalBackdrop.hidden) {
      renderModalSubmitStatus(modalSubmitState);
    } else if (activeClaimModalState && !modalBackdrop.hidden) {
      const mf = document.getElementById('modal-claim-form');
      if (mf) {
        const pv = {
          name: (mf.querySelector('input[name="name"]') || {}).value || '',
          nameErr: mf.dataset.nameErr || '',
          phone_code: (mf.querySelector('select[name="phone_code"]') || {}).value || '+60',
          phone: (mf.querySelector('input[name="phone"]') || {}).value || '',
          phoneErr: mf.dataset.phoneErr || '',
          email: (mf.querySelector('input[name="email"]') || {}).value || '',
          emailErr: mf.dataset.emailErr || '',
          company: (mf.querySelector('select[name="company"]') || {}).value || '',
          company_other: (mf.querySelector('input[name="company_other"]') || {}).value || '',
          question: (mf.querySelector('select[name="question"]') || {}).value || '',
          question_other: (mf.querySelector('input[name="question_other"]') || {}).value || ''
        };
        openClaimModal({ ...activeClaimModalState, preserveValues: pv });
      }
    }

    // Refresh open article modal if currently reading
    if (activeArticleId && !modalBackdrop.hidden) {
      const artItem = data.library.find((d) => d.id === activeArticleId);
      if (artItem) {
        const readPrefix = lang === 'en' ? 'Read Online' : lang === 'ms' ? 'Baca' : '在线阅读';
        openModal({
          kicker: `${readPrefix} · ${artItem.tag}`,
          title: artItem.title,
          html: renderArticleHtml(artItem)
        });
        appendCopyArticleLinkBtn(artItem.id);
      }
    }

    initMobileCarousels();
    refreshReadMoreLabels();
    renderMobileShelfMenu();
    recalcFolderSticky();
    updateScrollSpy();
    if (typeof window.syncMoreAiPartnerLinks === 'function') window.syncMoreAiPartnerLinks();
  };

  // Init
  if (!isEventsPage) {
    renderSolutions();
    renderProjects();
    renderFeaturedLibrary();
    renderCooperate();
    renderFaq();
    renderHeroSkillDrop();
    renderLibrary();
    renderFooterSocials();
    initFolderStack();
    initMobileCarousels();
    initMobileReadMore();
    initMobileShelfAndBar();
    initSectionAndScrollTracking();
    syncFromHash();
  }
  loadLatestEvents();
  if (!isEventsPage) {
    try {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get('claim') === '1' && !requestedEventId) {
        sp.delete('claim');
        const qs = sp.toString();
        history.replaceState(null, '', window.location.pathname + (qs ? `?${qs}` : '') + window.location.hash);
        setTimeout(() => openClaimModal({ isAll: true, source: '文章页' }), 180);
      }
    } catch (_) {}
  }
  if (typeof window.syncMoreAiPartnerLinks === 'function') window.syncMoreAiPartnerLinks();
  trackEvent('page_view', isEventsPage ? 'page:events' : 'page:home', document.title);
})();
