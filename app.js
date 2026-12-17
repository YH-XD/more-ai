(() => {
  const data = window.KAIGE_DATA;
  const waUrl = data.config.whatsappUrl;

  const viewHome = document.getElementById('view-home');
  const viewLibrary = document.getElementById('view-library');
  const navLinks = document.querySelectorAll('.top-nav .nav-link');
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
  function openModal({ kicker, title, html }) {
    modalKicker.textContent = kicker || '';
    modalTitle.textContent = title || '';
    modalBody.innerHTML = html || '';
    modalFoot.innerHTML = '';

    const waBtn = document.createElement('a');
    waBtn.href = waUrl;
    waBtn.target = '_blank';
    waBtn.rel = 'noopener noreferrer';
    waBtn.className = 'btn-primary';
    waBtn.textContent = 'WhatsApp 聊聊合作';
    modalFoot.appendChild(waBtn);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-ghost';
    closeBtn.textContent = '关闭';
    closeBtn.addEventListener('click', closeModal);
    modalFoot.appendChild(closeBtn);

    modalBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modalBackdrop.hidden = true;
    modalBody.innerHTML = '';
    document.body.style.overflow = '';
  }

  document.getElementById('modal-close').addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modalBackdrop.hidden) closeModal();
  });

  // Navigation & View Switching
  function showLibrary(pushHash = true) {
    viewHome.hidden = true;
    viewLibrary.hidden = false;
    navLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.route === 'library'));
    if (pushHash && window.location.hash !== '#library') {
      history.pushState(null, '', '#library');
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function scrollToSection(sectionId, pushHash = true) {
    const wasHidden = viewHome.hidden;
    viewHome.hidden = false;
    viewLibrary.hidden = true;
    navLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.nav === sectionId));

    const hash = sectionId === 'top' ? '#top' : `#${sectionId}`;
    if (pushHash && window.location.hash !== hash) {
      history.pushState(null, '', hash);
    }

    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: wasHidden ? 'instant' : 'smooth' });
      return;
    }

    const el = document.getElementById(sectionId);
    if (el) {
      const headerOffset = 80;
      const y = el.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top: Math.max(0, y), behavior: wasHidden ? 'instant' : 'smooth' });
    }
  }

  function syncFromHash() {
    const raw = (window.location.hash || '#top').replace(/^#/, '');
    if (raw === 'library') {
      showLibrary(false);
    } else if (['about', 'solutions', 'teaching', 'projects', 'knowledge', 'cooperate', 'contact'].includes(raw)) {
      scrollToSection(raw, false);
    } else {
      viewHome.hidden = false;
      viewLibrary.hidden = true;
      navLinks.forEach((l) => l.classList.remove('is-active'));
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
    });
  }

  document.addEventListener('click', (e) => {
    const navEl = e.target.closest('[data-nav]');
    if (navEl) {
      e.preventDefault();
      closeMobileMenu();
      scrollToSection(navEl.dataset.nav);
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
    }
  });

  document.getElementById('back-to-top').addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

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

  function renderSolutions() {
    const el = document.getElementById('solutions-grid');
    if (!el) return;
    el.innerHTML = data.solutions
      .map(
        (s) => `
      <article class="item-card solution-card">
        <div>
          <div class="solution-top">
            <span class="solution-icon" aria-hidden="true">${solutionIconSvg(s.icon)}</span>
            <span class="badge">${s.tag}</span>
          </div>
          <h3>${s.title}</h3>
          <p>${s.summary}</p>
        </div>
      </article>`
      )
      .join('');
  }

  // 5｜MORE AI 实战项目
  function renderProjectVisual(p) {
    if (p.visualType === 'videos') {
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
              <div class="video-thumb">
                ${
                  v.localSrc
                    ? `<video class="video-thumb-preview" src="${v.localSrc}#t=0.8" muted playsinline preload="metadata" onerror="this.remove()"></video>`
                    : ''
                }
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
        </div>`;
    }

    return `
      <div class="workflow-diagram">
        ${(p.steps || [])
          .map(
            (st, i) => `
          <div class="wf-step">
            <span class="wf-badge">${st.badge}</span>
            <div class="wf-body">
              <strong>${st.title}</strong>
              <span>${st.desc}</span>
            </div>
          </div>
          ${i < p.steps.length - 1 ? '<div class="wf-arrow" aria-hidden="true">↓</div>' : ''}`
          )
          .join('')}
      </div>`;
  }

  function openVideoModal(idx) {
    const vidProj = data.projects.find((p) => p.visualType === 'videos');
    const v = vidProj && vidProj.videos && vidProj.videos[idx];
    if (!v) return;

    const renderWithPlayer = (useLocal) => {
      const playerHtml = useLocal
        ? `<video src="${v.localSrc}" controls autoplay playsinline></video>`
        : `<iframe src="https://drive.google.com/file/d/${v.driveId}/preview" allow="autoplay; fullscreen" allowfullscreen title="${v.ep} ${v.title}"></iframe>`;

      openModal({
        kicker: `AI 短视频成片 · ${v.ep}`,
        title: v.title,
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
    el.innerHTML = data.projects
      .map(
        (p, idx) => `
      <article class="project-card">
        <div class="project-copy">
          <div class="card-meta">
            <span class="badge">${p.tag}</span>
            <span class="card-num">PROJECT 0${idx + 1}</span>
          </div>
          <h3>${p.title}</h3>
          <p>${p.summary}</p>
        </div>
        <div class="project-visual">
          ${renderProjectVisual(p)}
        </div>
      </article>`
      )
      .join('');
  }

  // 6｜怎么合作
  function renderCooperate() {
    const el = document.getElementById('cooperate-grid');
    if (!el) return;
    el.innerHTML = data.cooperateWays
      .map(
        (c) => `
      <article class="item-card coop-way-card">
        <div>
          <div class="card-meta">
            <span class="badge">合作方式 ${c.num}</span>
          </div>
          <h3>${c.title}</h3>
          <p>${c.summary}</p>
        </div>
        <div class="card-actions">
          <a
            href="${waUrl}"
            class="btn-primary"
            target="_blank"
            rel="noopener noreferrer"
          >${c.btnLabel} →</a>
        </div>
      </article>`
      )
      .join('');
  }

  // WhatsApp Quick Form (预填「Hi，我想要了解更多。」并附带资料)
  const waForm = document.getElementById('wa-quick-form');
  if (waForm) {
    waForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(waForm);
      const name = (fd.get('name') || '').toString().trim();
      const company = (fd.get('company') || '').toString().trim();
      const question = (fd.get('question') || '').toString().trim();

      if (!name && !company && !question) {
        window.open(waUrl, '_blank', 'noopener,noreferrer');
        return;
      }

      const lines = [data.config.whatsappDefaultText];
      if (name) lines.push(`称呼：${name}`);
      if (company) lines.push(`公司/行业：${company}`);
      if (question) lines.push(`想解决的问题：${question}`);

      const customUrl = `https://wa.me/${data.config.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
      window.open(customUrl, '_blank', 'noopener,noreferrer');
    });
  }

  // Library Rendering & Copy
  function escapeAttr(str) {
    return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderArticleHtml(item) {
    const rich = (window.MORE_AI_ARTICLES || {})[item.id];
    if (!rich) return `<p>${item.summary}</p>`;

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
              <button type="button" class="copy-btn" data-copy="${escapeAttr(p.text)}">复制</button>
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
      const orig = btn.textContent;
      btn.textContent = '已复制 ✓';
      btn.classList.add('is-copied');
      showToast('提示词已复制到剪贴板！');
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

  function handleDocAction(id) {
    const item = data.library.find((d) => d.id === id);
    if (!item) return;
    if (item.kind === 'read') {
      openModal({
        kicker: `在线阅读 · ${item.tag}`,
        title: item.title,
        html: renderArticleHtml(item)
      });
    } else {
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
        <div class="card-actions">
          <button type="button" class="${item.kind === 'read' ? 'btn-primary' : 'btn-ghost'}" data-doc-id="${item.id}">
            ${item.action}
          </button>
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
      const okFilter = currentFilter === 'all' || item.kind === currentFilter;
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
        <div class="card-actions">
          <button type="button" class="${item.kind === 'read' ? 'btn-primary' : 'btn-ghost'}" data-doc-id="${item.id}">
            ${item.action}
          </button>
        </div>
      </article>`
      )
      .join('');
  }

  document.getElementById('library-filters').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    currentFilter = btn.dataset.filter;
    renderLibrary();
  });

  document.getElementById('library-search').addEventListener('input', (e) => {
    currentQuery = e.target.value;
    renderLibrary();
  });

  // Init
  renderSolutions();
  renderProjects();
  renderFeaturedLibrary();
  renderCooperate();
  renderLibrary();
  syncFromHash();
})();
