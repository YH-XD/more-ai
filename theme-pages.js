/* 文章页、伙伴加入页、隐私页的黑白开关。跟首页记住同一个选择（moreai_mode） */
(() => {
  const root = document.documentElement, box = document.querySelector('.topbar-inner'); if (!box) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  /* 墨水：一个纯色圆放大盖满画面，再换颜色，再淡出。只动大小和透明度，画面多大都顺 */
  const ink = (x, y, color, change, after) => {
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 4, d = document.createElement('div');
    d.setAttribute('aria-hidden', 'true');
    d.style.cssText = `position:fixed;z-index:2147483000;left:${x - far}px;top:${y - far}px;width:${far * 2}px;height:${far * 2}px;border-radius:50%;background:${color};will-change:transform,opacity`;
    document.body.append(d); root.classList.add('is-inking');
    const end = () => { d.remove(); root.classList.remove('is-inking'); };
    return d.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 400, easing: 'cubic-bezier(.45, 0, .35, 1)', fill: 'forwards' }).finished
      .then(() => { change(); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); })
      .then(() => { if (after) after(); return d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'ease-out', fill: 'forwards' }).finished; })
      .then(end, end);
  };
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'mode-switch'; b.setAttribute('role', 'switch');
  b.innerHTML = '<span class="mode-knob" aria-hidden="true"><svg class="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="i-moon" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg></span>';
  const dark = () => root.dataset.mode === 'dark';
  const say = () => { b.setAttribute('aria-checked', dark()); b.setAttribute('aria-label', { en: 'Dark background', ms: 'Latar gelap' }[root.lang] || '黑色背景'); };
  const wrap = document.createElement('div'), lang = box.querySelector('.lang-switch'); wrap.className = 'mode-wrap';
  if (lang) { lang.before(wrap); wrap.append(lang, b); } else { wrap.append(b); box.append(wrap); }
  const flip = () => { if (dark()) delete root.dataset.mode; else root.dataset.mode = 'dark'; try { localStorage.setItem('moreai_mode', root.dataset.mode || 'light'); } catch (_) {} say(); };
  let busy = false;
  b.addEventListener('click', () => {
    if (busy) return;
    if (calm.matches || !b.animate) return flip();
    busy = true;
    const r = b.getBoundingClientRect();
    ink(r.left + r.width / 2, r.top + r.height / 2, dark() ? '#F6F6F7' : '#101012', flip).then(() => { busy = false; });
  });
  /* 全部页面同步：别的分页换了，或者按「返回」回到旧的一页，都跟着最新的选择 */
  const sync = () => { let m = null; try { m = localStorage.getItem('moreai_mode'); } catch (_) { return; } if (!m || (m === 'dark') === (root.dataset.mode === 'dark')) return; if (m === 'dark') root.dataset.mode = 'dark'; else delete root.dataset.mode; say(); };
  addEventListener('storage', (e) => { if (e.key === 'moreai_mode') sync(); }); addEventListener('pageshow', (e) => { if (e.persisted) sync(); });
  say(); new MutationObserver(say).observe(root, { attributes: true, attributeFilter: ['lang'] });
})();
