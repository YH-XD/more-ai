/* MORE AI 动效：黑白开关、菜单滑动、弹窗从按的地方长出来、活动占位、模糊变清楚、按钮变进度、断网重连、预先读取。
   全部是加上去的：这里出错，网站其他功能照常。 */
(() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (s, el = document) => el.querySelector(s);
  const store = { get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} } };
  const part = (fn) => { try { fn(); } catch (e) { console.warn('motion:', e); } };
  const langText = (zh, en, ms) => ({ en, ms })[root.lang] || zh;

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

  /* 1 + 2. 黑白开关 */
  part(() => {
    const box = $('.header-actions') || $('.events-standalone-header-inner'); if (!box) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'mode-switch'; b.setAttribute('role', 'switch');
    b.innerHTML = '<span class="mode-knob" aria-hidden="true"><svg class="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="i-moon" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg></span>';
    const say = () => { const d = root.dataset.mode === 'dark'; b.setAttribute('aria-checked', d); b.setAttribute('aria-label', langText('黑色背景', 'Dark background', 'Latar gelap')); };
    const lang = $('.lang-switch', box); if (lang && !box.matches('.header-actions')) { const w = document.createElement('div'); w.className = 'mode-wrap'; lang.before(w); w.append(lang, b); }
    else if (lang) lang.after(b); else box.prepend(b);
    const flip = () => { if (root.dataset.mode === 'dark') delete root.dataset.mode; else root.dataset.mode = 'dark'; store.set('moreai_mode', root.dataset.mode || 'light'); say(); };
    /* 圆点先拉长，滑过去，再变回圆 */
    const squash = (toDark) => {
      if (calm.matches) return;
      const a = 3, z = 27, w = 22, from = toDark ? a : z, to = toDark ? z : a;
      $('.mode-knob', b).animate([
        { left: from + 'px', width: w + 'px', height: '22px', top: '3px' },
        { left: Math.min(from, to) + 3 + 'px', width: w + 16 + 'px', height: '18px', top: '5px', offset: .45 },
        { left: to + 'px', width: w - 3 + 'px', height: '24px', top: '2px', offset: .8 },
        { left: to + 'px', width: w + 'px', height: '22px', top: '3px' }], { duration: 420, easing: 'ease-out' });
    };
    let busy = false;
    b.addEventListener('click', () => {
      if (busy) return;
      const toDark = root.dataset.mode !== 'dark';
      if (calm.matches || !b.animate) return flip();
      busy = true;
      const r = b.getBoundingClientRect();
      ink(r.left + r.width / 2, r.top + r.height / 2, toDark ? '#101012' : '#FFFFFF', flip, () => squash(toDark)).then(() => { busy = false; });
    });
    /* 全部页面同步：别的分页换了，或者按「返回」回到旧的一页，都跟着最新的选择 */
    const sync = () => { let m = null; try { m = localStorage.getItem('moreai_mode'); } catch (_) { return; } if (!m || (m === 'dark') === (root.dataset.mode === 'dark')) return; if (m === 'dark') root.dataset.mode = 'dark'; else delete root.dataset.mode; say(); };
    addEventListener('storage', (e) => { if (e.key === 'moreai_mode') sync(); }); addEventListener('pageshow', (e) => { if (e.persisted) sync(); });
    say(); new MutationObserver(say).observe(root, { attributes: true, attributeFilter: ['lang'] });
  });

  /* 3. 菜单胶囊：前面那边先到，后面那边再跟上 */
  part(() => {
    const nav = $('.top-nav'); if (!nav) return;
    const pill = document.createElement('span'); pill.className = 'glide-pill'; pill.setAttribute('aria-hidden', 'true');
    nav.classList.add('has-glide'); nav.prepend(pill);
    let at = null;
    const go = (el) => {
      if (!el || !el.offsetWidth) { pill.style.opacity = 0; at = null; return; }
      const l = el.offsetLeft, r = nav.clientWidth - l - el.offsetWidth;
      pill.style.top = el.offsetTop + 'px'; pill.style.height = el.offsetHeight + 'px';
      if (at && !calm.matches) {
        const right = l > at.l, fast = '.18s cubic-bezier(.2, .8, .3, 1)', slow = '.42s cubic-bezier(.2, .8, .3, 1)';
        pill.style.transition = `left ${right ? slow : fast}, right ${right ? fast : slow}, opacity .2s`;
      } else pill.style.transition = 'opacity .2s';
      pill.style.left = l + 'px'; pill.style.right = r + 'px'; pill.style.opacity = 1; at = { l };
    };
    const home = () => go($('.nav-link.is-active', nav));
    nav.addEventListener('pointerover', (e) => { const a = e.target.closest('.nav-link'); if (a) go(a); });
    nav.addEventListener('pointerleave', home);
    nav.addEventListener('focusin', (e) => { const a = e.target.closest('.nav-link'); if (a) go(a); });
    new MutationObserver(() => { if (!nav.matches(':hover')) home(); }).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });
    addEventListener('resize', home); home();
  });

  /* 4. 弹窗从你按的地方长出来 */
  part(() => {
    const back = $('#modal-backdrop'), panel = back && $('.modal-panel', back); if (!panel) return;
    let p = null;
    addEventListener('pointerdown', (e) => { p = { x: e.clientX, y: e.clientY, t: Date.now() }; }, true);
    new MutationObserver(() => {
      if (back.hidden || calm.matches || !p || Date.now() - p.t > 1500) return;
      const r = panel.getBoundingClientRect();
      panel.animate([{ transform: `translate(${p.x - r.left - r.width / 2}px, ${p.y - r.top - r.height / 2}px) scale(.12)`, opacity: 0 }, { opacity: 1, offset: .45 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2, .9, .25, 1)' });
      back.animate([{ backgroundColor: 'rgba(0, 0, 0, 0)' }, {}], { duration: 260 });
      p = null;
    }).observe(back, { attributes: true, attributeFilter: ['hidden'] });
  });

  /* 5. 活动：上次有活动，这次就先占好位置，页面不会跳 */
  part(() => {
    const sec = $('#events'), grid = $('#events-grid'); if (!sec || !grid) return;
    const has = () => !!$('.event-card', grid);
    const skel = '<div class="ev-skel" aria-hidden="true"><i></i><div><i style="width:80%;min-height:28px"></i><i style="width:60%"></i><i style="width:92%"></i><i style="width:45%"></i><i style="width:55%;min-height:46px"></i></div></div>';
    const wait = () => { if (has()) return; grid.innerHTML = skel; sec.hidden = false; };
    if (store.get('moreai_has_events') === '1' || document.body.dataset.page === 'events') wait();
    let was = !!$('.ev-skel', grid);
    new MutationObserver(() => {
      const skelNow = !!$('.ev-skel', grid);
      if (has()) {
        store.set('moreai_has_events', '1');
        if (was && !calm.matches) { grid.classList.add('ev-reveal'); setTimeout(() => grid.classList.remove('ev-reveal'), 800); }
      } else if (!skelNow && sec.hidden) store.set('moreai_has_events', '0');
      was = skelNow;
    }).observe(sec, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    window._moreAiEventsWait = wait;
  });

  /* 6. 照片先模糊再清楚 */
  part(() => {
    const LQ = {
    "hong-photo.jpg": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABIMDRANCxIQDhAUExIVGywdGxgYGzYnKSAsQDlEQz85Pj1HUGZXR0thTT0+WXlaYWltcnNyRVV9hnxvhWZwcm7/2wBDARMUFBsXGzQdHTRuST5Jbm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm7/wAARCAAUABQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDrLifaG52qvU5xWFo2o6lNqTrcIhhYEjb/AAY6fWs3X0vZ72T5XKxHaAv55xUFjeXlvPjMyxtjeVT7v51CnqdX1a8OZM71H3LmisyyhuJYN4unYE8Egc/pRV6HKXbqzguPmljBYdxwarJpdrKw3Rn5eRg0UUrDuaCqEUKoAA4AHaiiimI//9k=",
    "proof-aics.jpg": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABIMDRANCxIQDhAUExIVGywdGxgYGzYnKSAsQDlEQz85Pj1HUGZXR0thTT0+WXlaYWltcnNyRVV9hnxvhWZwcm7/2wBDARMUFBsXGzQdHTRuST5Jbm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm7/wAARCAAKABQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDkSfm4AH8qXH+0oqNetSdqYhucHrRQetFAH//Z",
    "proof-sheets.jpg": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABIMDRANCxIQDhAUExIVGywdGxgYGzYnKSAsQDlEQz85Pj1HUGZXR0thTT0+WXlaYWltcnNyRVV9hnxvhWZwcm7/2wBDARMUFBsXGzQdHTRuST5Jbm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm7/wAARCAALABQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDsE+ZyOB+FKzkKCMc+tMPBJHBqRlBAGKAHhQR823NFAAFFAH//2Q==",
    "event-cover-default.jpg": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABIMDRANCxIQDhAUExIVGywdGxgYGzYnKSAsQDlEQz85Pj1HUGZXR0thTT0+WXlaYWltcnNyRVV9hnxvhWZwcm7/2wBDARMUFBsXGzQdHTRuST5Jbm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm5ubm7/wAARCAALABQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDj3mZ41QqgC9CBzTVGTzTasWYHmD/eFJuyuNK7LaW+UVrnbvIyN55x2oplz/rjwOg7UVz6vW5tsf/Z"
};
    const dress = (img) => {
      if (img.dataset.lq) return;
      const k = Object.keys(LQ).find((n) => (img.getAttribute('src') || '').includes(n)) || img.dataset.name; if (!LQ[k]) return;
      img.dataset.lq = '1'; img.classList.add('lq'); img.style.backgroundImage = `url(${LQ[k]})`;
      const clear = () => { img.classList.remove('lq-wait'); setTimeout(() => { img.style.backgroundImage = ''; }, 600); };
      if (img.complete && img.naturalWidth) return clear();
      img.classList.add('lq-wait'); img.addEventListener('load', clear, { once: true }); img.addEventListener('error', clear, { once: true });
      setTimeout(clear, 8000); /* 保险：最多模糊 8 秒 */
    };
    const all = (el) => { if (el.matches && el.matches('img')) dress(el); el.querySelectorAll && el.querySelectorAll('img').forEach(dress); };
    all(document); new MutationObserver((m) => m.forEach((x) => x.addedNodes.forEach(all))).observe(document.body, { childList: true, subtree: true });
  });

  /* 7. 报名按钮变成进度条。不写百分比，因为不知道真的还剩多少 */
  part(() => {
    const body = $('#modal-body'); if (!body) return;
    new MutationObserver((m) => m.forEach(({ target: b }) => {
      if (!b.matches || !b.matches('#event-reg-form button[type=submit]')) return;
      if (b.disabled) b.classList.add('is-bar');
      else if (b.classList.contains('is-bar')) { b.classList.add('is-full'); setTimeout(() => b.classList.remove('is-bar', 'is-full'), 280); }
    })).observe(body, { subtree: true, attributes: true, attributeFilter: ['disabled'] });
  });

  /* 8. 断网：倒数，自己重连，连上了把活动再读一次 */
  part(() => {
    let bar = null, timer = 0, left = 0, step = 5;
    const back = () => { clearInterval(timer); if (bar) bar.remove(); bar = null; step = 5; if (window._moreAiReloadEvents && !$('#events-grid .event-card')) window._moreAiReloadEvents(); };
    const online = () => (window._netTest ? window._netTest() : navigator.onLine);
    const tryNow = () => { if (online()) return back(); step = Math.min(step * 2, 40); count(); };
    const count = () => { left = step; clearInterval(timer); draw(); timer = setInterval(() => { left -= 1; if (left <= 0) tryNow(); else draw(); }, 1000); };
    const draw = () => { const t = $('span', bar); t.innerHTML = langText(`网络断了，<b>${left}</b> 秒后自动再试`, `You are offline. Retrying in <b>${left}</b>s`, `Tiada internet. Cuba lagi dalam <b>${left}</b>s`); };
    const down = () => {
      if (bar) return;
      bar = document.createElement('div'); bar.className = 'net-bar'; bar.setAttribute('role', 'status');
      bar.innerHTML = '<span></span><button type="button"></button>'; $('button', bar).textContent = langText('现在再试', 'Retry now', 'Cuba lagi'); $('button', bar).onclick = tryNow;
      document.body.append(bar); step = 5; count();
    };
    addEventListener('offline', down); addEventListener('online', back); window._netDown = down;
  });

  /* 9. 手一移到链接上，就先把那一页读好 */
  part(() => {
    const done = new Set();
    const get = (e) => {
      const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.origin !== location.origin || a.hash && a.pathname === location.pathname || /\/admin\b|\.docx?$/.test(a.pathname) || done.has(a.href)) return;
      if (navigator.connection && navigator.connection.saveData) return;
      done.add(a.href); const l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.append(l);
    };
    document.addEventListener('pointerover', get, { passive: true }); document.addEventListener('touchstart', get, { passive: true });
  });
})();
