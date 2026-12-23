/* MORE AI partner pages: the homepage remains the single source of truth.
   Profiles and photos are public; never put passwords or other private data here. */
(() => {
  const REF_KEY = 'moreai_partner_ref';
  const REF_CODE_KEY = 'moreai_partner_ref_code';
  const CACHE_KEY = 'moreai_partners_cache';
  const DEFAULT_WA_NUMBER = '601140535139';
  const DEFAULT_PHOTO = './assets/hong-photo.jpg';
  const SLUG_RE = /^[a-z][a-z0-9-]{1,19}$/;
  const CODE_RE = /^[A-Z][0-9]{2,3}$/;
  const RESERVED_SLUGS = new Set([
    'admin', 'join', 'events', 'articles', 'privacy',
    'assets', 'downloads', 'scripts', 'p', 'www', 'index', '404'
  ]);
  const isValidPartnerSlug = (s) => typeof s === 'string' && SLUG_RE.test(s) && !RESERVED_SLUGS.has(s);

  const profiles = Object.freeze({
    hong: Object.freeze({
      code: 'H01',
      photo: './assets/hong-photo.jpg'
    }),
    leadon: Object.freeze({
      code: 'L01',
      name: 'Leadon',
      photo: './assets/partners/leadon.webp'
    })
    // Add approved static partner profiles here; see PARTNER-PAGES.md.
  });

  const hasStaticProfile = (s) => typeof s === 'string' && Object.prototype.hasOwnProperty.call(profiles, s);
  const dynamicProfiles = Object.create(null);

  function sanitizeDynamicList(list) {
    const out = [];
    if (!Array.isArray(list)) return out;
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (!item || typeof item !== 'object') continue;
      const slug = String(item.slug || '').trim().toLowerCase();
      const code = String(item.code || '').trim().toUpperCase();
      const name = String(item.name || '').trim();
      const photo = String(item.photo || '').trim();
      if (!isValidPartnerSlug(slug) || !CODE_RE.test(code) || !name) continue;
      if (hasStaticProfile(slug)) continue; // Never overwrite hong or leadon
      out.push({
        slug,
        code,
        name,
        photo: /^https?:\/\//i.test(photo) ? photo : ''
      });
    }
    return out;
  }

  function loadDynamicIntoMap(list) {
    Object.keys(dynamicProfiles).forEach((k) => delete dynamicProfiles[k]);
    sanitizeDynamicList(list).forEach((p) => {
      dynamicProfiles[p.slug] = Object.freeze({
        code: p.code,
        name: p.name,
        photo: p.photo,
        isDynamic: true
      });
    });
  }

  function getProfile(s) {
    if (typeof s !== 'string' || !s) return null;
    if (hasStaticProfile(s)) return profiles[s];
    if (Object.prototype.hasOwnProperty.call(dynamicProfiles, s)) return dynamicProfiles[s];
    return null;
  }

  // Hydrate dynamic partners from localStorage cache immediately
  try {
    const rawCache = localStorage.getItem(CACHE_KEY);
    if (rawCache) {
      const parsed = JSON.parse(rawCache);
      if (parsed && Array.isArray(parsed.list)) {
        loadDynamicIntoMap(parsed.list);
      }
    }
  } catch (_) {}

  const rawUrlSlug = (new URLSearchParams(window.location.search).get('partner') || '').trim().toLowerCase();
  const urlSlug = isValidPartnerSlug(rawUrlSlug) ? rawUrlSlug : '';

  // First-touch permanent attribution:
  // - Never overwrite an already-recorded slug (even if dynamic list hasn't loaded or partner was later deactivated).
  // - Store both slug and code so historical customers keep their code even if a partner is later deactivated.
  let attributedSlug = null;
  let attributedCode = null;
  let hasStoredSlug = false;

  function loadExistingAttribution() {
    try {
      const storedSlug = (localStorage.getItem(REF_KEY) || '').trim().toLowerCase();
      const storedCode = (localStorage.getItem(REF_CODE_KEY) || '').trim().toUpperCase();
      if (storedSlug && SLUG_RE.test(storedSlug)) {
        hasStoredSlug = true;
        attributedSlug = storedSlug;
        const p = getProfile(storedSlug);
        attributedCode = (p && p.code) || (CODE_RE.test(storedCode) ? storedCode : null);
        if (attributedCode && storedCode !== attributedCode) {
          try { localStorage.setItem(REF_CODE_KEY, attributedCode); } catch (_) {}
        }
        return;
      }
    } catch (_) {
      // localStorage unavailable: fall back to current URL profile only
      const p = getProfile(urlSlug);
      if (p && p.code) {
        attributedSlug = urlSlug;
        attributedCode = p.code;
      }
      return;
    }

    // No stored slug yet: record if current URL partner is already known
    if (urlSlug) {
      const p = getProfile(urlSlug);
      if (p && p.code) {
        try {
          localStorage.setItem(REF_KEY, urlSlug);
          localStorage.setItem(REF_CODE_KEY, p.code);
        } catch (_) {}
        hasStoredSlug = true;
        attributedSlug = urlSlug;
        attributedCode = p.code;
      }
    }
  }

  function tryRecordAttributionAfterFetch() {
    // Re-check stored slug first: NEVER overwrite an existing attribution
    try {
      const storedSlug = (localStorage.getItem(REF_KEY) || '').trim().toLowerCase();
      if (storedSlug && SLUG_RE.test(storedSlug)) {
        hasStoredSlug = true;
        attributedSlug = storedSlug;
        const p = getProfile(storedSlug);
        const storedCode = (localStorage.getItem(REF_CODE_KEY) || '').trim().toUpperCase();
        attributedCode = (p && p.code) || (CODE_RE.test(storedCode) ? storedCode : attributedCode);
        if (attributedCode && storedCode !== attributedCode) {
          try { localStorage.setItem(REF_CODE_KEY, attributedCode); } catch (_) {}
        }
        return;
      }
    } catch (_) {
      if (!attributedSlug && urlSlug) {
        const p = getProfile(urlSlug);
        if (p && p.code) {
          attributedSlug = urlSlug;
          attributedCode = p.code;
        }
      }
      return;
    }

    if (!hasStoredSlug && urlSlug) {
      const p = getProfile(urlSlug);
      if (p && p.code) {
        try {
          localStorage.setItem(REF_KEY, urlSlug);
          localStorage.setItem(REF_CODE_KEY, p.code);
        } catch (_) {}
        hasStoredSlug = true;
        attributedSlug = urlSlug;
        attributedCode = p.code;
      }
    }
  }

  loadExistingAttribution();

  window.getMoreAiRef = () => {
    if (!attributedSlug || !attributedCode) return null;
    return { slug: attributedSlug, code: attributedCode };
  };

  window.getMoreAiCurrentPartner = () => {
    if (urlSlug && getProfile(urlSlug)) return urlSlug;
    if (attributedSlug && isValidPartnerSlug(attributedSlug)) return attributedSlug;
    return '';
  };

  window.withMoreAiPartner = (href, overrideSlug) => {
    const raw = String(href || '').trim();
    if (!raw || raw.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(raw)) return raw;
    const slug = typeof overrideSlug === 'string' ? overrideSlug : window.getMoreAiCurrentPartner();
    if (!slug) return raw;
    try {
      const u = new URL(raw, window.location.href);
      if (u.origin !== window.location.origin) return raw;
      if (/^\/admin(\/|$)/i.test(u.pathname)) return raw;
      u.searchParams.set('partner', slug);
      return u.pathname + u.search + u.hash;
    } catch (_) {
      return raw;
    }
  };

  function syncPartnerAddressAndLinks() {
    const slug = window.getMoreAiCurrentPartner();
    if (!slug) return;
    // On standalone /events/ page, if URL has no ?partner= but attribution exists, append to address bar
    if (document.body && document.body.dataset.page === 'events' && !urlSlug) {
      try {
        const cur = new URL(window.location.href);
        if (!cur.searchParams.get('partner')) {
          cur.searchParams.set('partner', slug);
          history.replaceState(null, '', cur.pathname + cur.search + cur.hash);
        }
      } catch (_) {}
    }
    // Propagate current partner across all same-origin internal page links (nav, logo, back-home, lang switcher, articles, privacy)
    document.querySelectorAll('a[href]').forEach((a) => {
      const raw = (a.getAttribute('href') || '').trim();
      if (!raw || raw.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(raw)) return;
      if (a.dataset && a.dataset.waIntent) return;
      try {
        const u = new URL(raw, window.location.href);
        if (u.origin !== window.location.origin) return;
        if (/^\/admin(\/|$)/i.test(u.pathname)) return;
        if (u.pathname === window.location.pathname && u.hash && !u.search) return;
        if (u.searchParams.get('partner') === slug) return;
        u.searchParams.set('partner', slug);
        a.setAttribute('href', u.pathname + u.search + u.hash);
      } catch (_) {}
    });
  }

  window.syncMoreAiPartnerLinks = syncPartnerAddressAndLinks;

  window.appendMoreAiRefCode = (text) => {
    const base = String(text || '');
    const ref = window.getMoreAiRef();
    if (!ref || !ref.code) return base;
    const tag = '(' + ref.code + ')';
    const lines = base.split('\n');
    const first = lines[0] || '';
    if (first.indexOf(tag) === -1 && !/\([A-Z]\d{2,3}\)\s*$/.test(first)) {
      lines[0] = /[。！？]$/.test(first) ? first + tag : (first ? first + ' ' + tag : tag);
    }
    return lines.join('\n');
  };

  const WA_INTENT_TEMPLATES = Object.freeze({
    general: Object.freeze({
      zh: 'Hi，我想了解 MORE AI 可以怎样帮我的生意。',
      en: "Hi, I'd like to know how MORE AI can help my business.",
      ms: 'Hi, saya nak tahu bagaimana MORE AI boleh bantu bisnes saya.'
    }),
    'ai-cs': Object.freeze({
      zh: 'Hi，我想了解 AI CS（WhatsApp AI 客服）。',
      en: "Hi, I'd like to know more about AI CS (WhatsApp AI customer service).",
      ms: 'Hi, saya nak tahu tentang AI CS (khidmat pelanggan AI WhatsApp).'
    }),
    'ai-pa': Object.freeze({
      zh: 'Hi，我想了解 AI PA（AI 助理）。',
      en: "Hi, I'd like to know more about AI PA (AI assistant).",
      ms: 'Hi, saya nak tahu tentang AI PA (pembantu AI).'
    }),
    'ai-crm': Object.freeze({
      zh: 'Hi，我想了解 AI CRM（客户跟进）。',
      en: "Hi, I'd like to know more about AI CRM (customer follow-up).",
      ms: 'Hi, saya nak tahu tentang AI CRM (susulan pelanggan).'
    }),
    teaching: Object.freeze({
      zh: 'Hi，我想了解 MORE AI 的实战教学。',
      en: "Hi, I'd like to know more about MORE AI's hands-on training.",
      ms: 'Hi, saya nak tahu tentang latihan praktikal MORE AI.'
    }),
    consulting: Object.freeze({
      zh: 'Hi，我想预约业务流程咨询。',
      en: "Hi, I'd like to book a business workflow consultation.",
      ms: 'Hi, saya nak tempah konsultasi aliran kerja bisnes.'
    }),
    enterprise: Object.freeze({
      zh: 'Hi，我想洽谈企业 AI 项目。',
      en: "Hi, I'd like to discuss an AI project for my company.",
      ms: 'Hi, saya nak berbincang tentang projek AI untuk syarikat saya.'
    }),
    'skill-product': Object.freeze({
      zh: 'Hi，我想把我的专业做成 AI Skill。',
      en: "Hi, I'd like to turn my expertise into an AI Skill.",
      ms: 'Hi, saya nak jadikan kepakaran saya satu AI Skill.'
    }),
    claim: Object.freeze({
      zh: 'Hi，我想领取 MORE AI 的行业 AI 助理。',
      en: "Hi, I'd like to claim the MORE AI industry AI assistant.",
      ms: 'Hi, saya nak tebus Pembantu AI industri MORE AI.'
    })
  });

  function getWaLang(overrideLang) {
    const l = overrideLang || window.__MORE_AI_LANG__ || 'zh';
    return l === 'en' || l === 'ms' ? l : 'zh';
  }

  function getWaNumber() {
    const cfg = window.KAIGE_DATA && window.KAIGE_DATA.config;
    return (cfg && cfg.whatsappNumber) || DEFAULT_WA_NUMBER;
  }

  function buildWaFirstLine(intent, extra = {}) {
    const key = typeof intent === 'string' && intent.trim() ? intent.trim() : 'general';
    const lang = getWaLang(extra.lang);
    let base = '';
    if (key === 'event-ask') {
      const title = String(extra.eventTitle || '').trim();
      if (lang === 'en') {
        base = title ? `Hi, I have a question about the event "${title}".` : 'Hi, I have a question about an upcoming event.';
      } else if (lang === 'ms') {
        base = title ? `Hi, saya ada soalan tentang acara "${title}".` : 'Hi, saya ada soalan tentang acara terkini.';
      } else {
        base = title ? `Hi，我想问活动「${title}」。` : 'Hi，我想了解近期活动。';
      }
    } else if (key === 'event-registered') {
      const cleanTitle = String(extra.eventTitle || '').trim();
      const cleanSess = String(extra.sessionText || '').trim();
      if (lang === 'en') {
        base = cleanSess
          ? `Hi, I've registered for "${cleanTitle}" (${cleanSess})`
          : `Hi, I've registered for "${cleanTitle}"`;
      } else if (lang === 'ms') {
        base = cleanSess
          ? `Hi, saya telah mendaftar untuk "${cleanTitle}" (${cleanSess})`
          : `Hi, saya telah mendaftar untuk "${cleanTitle}"`;
      } else {
        base = cleanSess ? `Hi，我已报名「${cleanTitle}」（${cleanSess}）` : `Hi，我已报名「${cleanTitle}」`;
      }
    } else {
      const entry = WA_INTENT_TEMPLATES[key] || WA_INTENT_TEMPLATES.general;
      base = entry[lang] || entry.zh;
    }
    return window.appendMoreAiRefCode(base);
  }

  function formatWaAttendLine(attendVal, lang) {
    const cleanAttend = String(attendVal || '').trim();
    if (!cleanAttend) return '';
    if (lang === 'en') {
      const val = cleanAttend === '线上' ? 'Online' : cleanAttend === '线下' ? 'In person' : cleanAttend;
      return `Attendance: ${val}`;
    }
    if (lang === 'ms') {
      const val = cleanAttend === '线上' ? 'Dalam talian' : cleanAttend === '线下' ? 'Bersemuka' : cleanAttend;
      return `Penyertaan: ${val}`;
    }
    return `参加方式：${cleanAttend}`;
  }

  function buildWaMessage(intent, extra = {}) {
    const key = typeof intent === 'string' && intent.trim() ? intent.trim() : 'general';
    const lang = getWaLang(extra.lang);
    const firstLine = buildWaFirstLine(key, extra);
    if (key === 'event-registered') {
      const attendLine = formatWaAttendLine(extra.attendVal, lang);
      return attendLine ? `${firstLine}\n${attendLine}` : firstLine;
    }
    if (Array.isArray(extra.lines) && extra.lines.length) {
      return [firstLine, ...extra.lines.filter(Boolean)].join('\n');
    }
    return firstLine;
  }

  function buildWaUrl(intent, extra = {}) {
    const num = extra.number || getWaNumber();
    const msg = buildWaMessage(intent, extra);
    return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
  }

  function refreshWaLinks(overrideLang) {
    const lang = getWaLang(overrideLang);
    const num = getWaNumber();
    const cfg = window.KAIGE_DATA && window.KAIGE_DATA.config;
    if (cfg) {
      cfg.whatsappUrl = buildWaUrl('general', { lang, number: num });
    }
    document.querySelectorAll('a[data-wa-intent], a[href*="wa.me"]').forEach((link) => {
      const intent = (link.dataset && link.dataset.waIntent) || '';
      if (intent) {
        link.href = buildWaUrl(intent, {
          lang,
          number: num,
          eventTitle: link.dataset.waEventTitle || '',
          sessionText: link.dataset.waEventSession || '',
          attendVal: link.dataset.waEventAttend || ''
        });
        return;
      }
      try {
        const url = new URL(link.href);
        if (url.hostname === 'wa.me') {
          const origText = url.searchParams.get('text') || '';
          const nextText = origText ? window.appendMoreAiRefCode(origText) : buildWaFirstLine('general', { lang });
          link.href = `https://wa.me/${num}?text=${encodeURIComponent(nextText)}`;
        }
      } catch (_) {}
    });
  }

  window.MoreAiWa = Object.freeze({
    templates: WA_INTENT_TEMPLATES,
    getNumber: getWaNumber,
    buildFirstLine: buildWaFirstLine,
    buildMessage: buildWaMessage,
    buildUrl: buildWaUrl,
    refreshLinks: refreshWaLinks
  });

  const config = window.KAIGE_DATA && window.KAIGE_DATA.config;

  function applyWhatsappLinks() {
    if (!config) return;
    const activeProfile = getProfile(urlSlug);
    // Dynamic partners always send to MORE AI's default number with (code)
    const customNum =
      activeProfile &&
      !activeProfile.isDynamic &&
      typeof activeProfile.whatsappNumber === 'string' &&
      /^[1-9][0-9]{7,14}$/.test(activeProfile.whatsappNumber)
        ? activeProfile.whatsappNumber
        : null;

    if (customNum) {
      config.whatsappNumber = customNum;
    }

    refreshWaLinks();
  }

  const setText = (selector, value) => {
    if (typeof value !== 'string' || !value.trim()) return;
    const node = document.querySelector(selector);
    if (node) node.textContent = value;
  };
  const localized = (values, lang) => values && (values[lang] || values.zh);

  function setPartnerAreaHidden(hidden) {
    const selectors = ['#about .about-photo-card', '#about .hong-profile-box'];
    selectors.forEach((sel) => {
      const el = document.querySelector(sel);
      if (el) el.style.visibility = hidden ? 'hidden' : '';
    });
  }

  function applyPartnerProfile(lang = 'zh') {
    const profile = getProfile(urlSlug);
    if (!profile) return;
    const photo = document.querySelector('#about .photo-frame img');
    if (photo) {
      if (!photo.dataset.fallbackBound) {
        photo.dataset.fallbackBound = '1';
        photo.addEventListener('error', () => {
          if (photo.getAttribute('src') !== DEFAULT_PHOTO) {
            photo.src = DEFAULT_PHOTO;
          }
        });
      }
      if (profile.photo) {
        photo.src = profile.photo;
      } else {
        photo.src = DEFAULT_PHOTO;
      }
    }
    if (profile.name) {
      setText('#about .photo-caption strong', profile.name + ' · MORE AI');
      if (photo) photo.alt = profile.name + ' · MORE AI';
      const bio = localized(profile.bio, lang);
      if (bio) {
        setText('#about .hong-profile-box p', bio);
      } else {
        const introductions = {
          zh: '我是 ' + profile.name + '，欢迎了解 MORE AI。',
          en: 'I am ' + profile.name + '. Welcome to MORE AI.',
          ms: 'Saya ' + profile.name + '. Selamat datang ke MORE AI.'
        };
        setText('#about .hong-profile-box p', introductions[lang] || introductions.zh);
      }
      const labels = { zh: 'MORE AI 合作伙伴', en: 'MORE AI Partner', ms: 'Rakan Kongsi MORE AI' };
      setText('#about .hong-badge', localized(profile.role, lang) || labels[lang] || labels.zh);
      setText('#about .photo-caption span', localized(profile.caption, lang) || labels[lang] || labels.zh);
    }
  }

  window.applyMoreAiPartnerProfile = applyPartnerProfile;

  // Apply immediately if known statically or from cache
  applyWhatsappLinks();
  syncPartnerAddressAndLinks();
  const knownImmediately = Boolean(getProfile(urlSlug));
  if (knownImmediately) {
    applyPartnerProfile(window.__MORE_AI_LANG__ || 'zh');
  }

  // If URL has an uncached partner slug, temporarily hide the About person card to avoid flashing Hong
  const pendingUnknownSlug = Boolean(urlSlug && !knownImmediately);
  let revealTimer = null;
  if (pendingUnknownSlug) {
    setPartnerAreaHidden(true);
    revealTimer = setTimeout(() => setPartnerAreaHidden(false), 3500);
  }

  // Background fetch of approved dynamic partners list
  const webhookUrl = config && config.analytics && config.analytics.webhookUrl;
  if (webhookUrl && typeof fetch === 'function') {
    const apiUrl = webhookUrl + (webhookUrl.indexOf('?') === -1 ? '?' : '&') + 'action=partners';
    fetch(apiUrl)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json && json.ok === true && Array.isArray(json.partners)) {
          const clean = sanitizeDynamicList(json.partners);
          loadDynamicIntoMap(clean);
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({ list: clean, ts: Date.now() }));
          } catch (_) {}
          tryRecordAttributionAfterFetch();
          applyWhatsappLinks();
          syncPartnerAddressAndLinks();
          if (getProfile(urlSlug)) {
            applyPartnerProfile(window.__MORE_AI_LANG__ || 'zh');
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (pendingUnknownSlug) {
          if (revealTimer) clearTimeout(revealTimer);
          setPartnerAreaHidden(false);
        }
      });
  } else if (pendingUnknownSlug) {
    if (revealTimer) clearTimeout(revealTimer);
    setPartnerAreaHidden(false);
  }
})();
