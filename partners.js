/* MORE AI partner pages: the homepage remains the single source of truth.
   Profiles and photos are public; never put passwords or other private data here. */
(() => {
  const profiles = Object.freeze({
    hong: Object.freeze({
      photo: './assets/hong-photo.jpg'
    }),
    leadon: Object.freeze({
      name: 'Leadon',
      photo: './assets/partners/leadon.webp',
      whatsappNumber: '60162786857'
    })
    // Add approved partner profiles here; see PARTNER-PAGES.md.
  });
  const slug = new URLSearchParams(window.location.search).get('partner');
  if (!slug || !Object.prototype.hasOwnProperty.call(profiles, slug)) return;
  const profile = profiles[slug];
  const config = window.KAIGE_DATA && window.KAIGE_DATA.config;
  const number = typeof profile.whatsappNumber === 'string' && /^[1-9][0-9]{7,14}$/.test(profile.whatsappNumber)
    ? profile.whatsappNumber : null;

  // Set the existing contact configuration before app.js initializes.
  if (number && config) {
    config.whatsappNumber = number;
    config.whatsappUrl = 'https://wa.me/' + number + '?text=' +
      encodeURIComponent(config.whatsappDefaultText || '');
    document.querySelectorAll('a[href*="wa.me/"]').forEach(link => {
      try {
        const url = new URL(link.href);
        if (url.hostname === 'wa.me') {
          url.pathname = '/' + number;
          link.href = url.toString();
        }
      } catch (_) {}
    });
  }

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
      const labels = {zh: 'MORE AI 合作伙伴', en: 'MORE AI Partner', ms: 'Rakan Kongsi MORE AI'};
      setText('#about .hong-badge', localized(profile.role, lang) || labels[lang] || labels.zh);
      setText('#about .photo-caption span', localized(profile.caption, lang) || labels[lang] || labels.zh);
    }
  };
  window.applyMoreAiPartnerProfile = apply;
  apply('zh');
})();