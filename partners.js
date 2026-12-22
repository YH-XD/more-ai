/* MORE AI partner pages: the homepage remains the single source of truth.
   Profiles and photos are public; never put passwords or other private data here. */
(() => {
  const REF_KEY = 'moreai_partner_ref';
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
    // Add approved partner profiles here; see PARTNER-PAGES.md.
  });

  const hasProfile = (s) => typeof s === 'string' && Object.prototype.hasOwnProperty.call(profiles, s);
  const urlSlug = (new URLSearchParams(window.location.search).get('partner') || '').trim();
  const validUrlSlug = hasProfile(urlSlug) ? urlSlug : null;

  // First-touch permanent attribution: write once when valid, never overwrite, no expiry.
  let attributedSlug = null;
  try {
    const existing = localStorage.getItem(REF_KEY);
    if (hasProfile(existing)) {
      attributedSlug = existing;
    } else if (validUrlSlug) {
      localStorage.setItem(REF_KEY, validUrlSlug);
      attributedSlug = validUrlSlug;
    }
  } catch (_) {
    attributedSlug = validUrlSlug;
  }

  window.getMoreAiRef = () => {
    if (!attributedSlug || !hasProfile(attributedSlug)) return null;
    const p = profiles[attributedSlug];
    return p && p.code ? { slug: attributedSlug, code: p.code } : null;
  };

  window.appendMoreAiRefCode = (text) => {
    const base = String(text || '');
    const ref = window.getMoreAiRef();
    if (!ref || !ref.code) return base;
    const tag = '(' + ref.code + ')';
    const lines = base.split('\n');
    const first = lines[0] || '';
    if (first.indexOf(tag) === -1 && !/\([A-Z]\d{2}\)\s*$/.test(first)) {
      lines[0] = /[。！？]$/.test(first) ? first + tag : (first ? first + ' ' + tag : tag);
    }
    return lines.join('\n');
  };

  const config = window.KAIGE_DATA && window.KAIGE_DATA.config;

  // Apply partner WhatsApp number (if current URL profile specifies one) and/or attribution code.
  const activeProfile = validUrlSlug ? profiles[validUrlSlug] : null;
  const number =
    activeProfile &&
    typeof activeProfile.whatsappNumber === 'string' &&
    /^[1-9][0-9]{7,14}$/.test(activeProfile.whatsappNumber)
      ? activeProfile.whatsappNumber
      : null;

  if (number && config) {
    config.whatsappNumber = number;
  }

  const ref = window.getMoreAiRef();
  if ((number || ref) && config) {
    const targetNum = config.whatsappNumber || '601140535139';
    config.whatsappUrl =
      'https://wa.me/' + targetNum + '?text=' + encodeURIComponent(window.appendMoreAiRefCode(config.whatsappDefaultText || ''));
    document.querySelectorAll('a[href*="wa.me"]').forEach((link) => {
      try {
        const url = new URL(link.href);
        if (url.hostname === 'wa.me') {
          const numPath = number ? '/' + number : url.pathname;
          const origText = url.searchParams.get('text') || config.whatsappDefaultText || '';
          const nextText = window.appendMoreAiRefCode(origText);
          link.href = 'https://wa.me' + numPath + '?text=' + encodeURIComponent(nextText);
        }
      } catch (_) {}
    });
  }

  // Page visual display (name/photo/bio) always follows current URL ?partner= only.
  if (!validUrlSlug) return;
  const profile = profiles[validUrlSlug];

  const setText = (selector, value) => {
    if (typeof value !== 'string' || !value.trim()) return;
    const node = document.querySelector(selector);
    if (node) node.textContent = value;
  };
  const localized = (values, lang) => values && (values[lang] || values.zh);
  const apply = (lang = 'zh') => {
    const photo = document.querySelector('#about .photo-frame img');
    if (photo && profile.photo) photo.src = profile.photo;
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
  };
  window.applyMoreAiPartnerProfile = apply;
  apply('zh');
})();
