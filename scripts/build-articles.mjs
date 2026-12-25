#!/usr/bin/env node
/**
 * MORE AI — Static Article Pages, Directory, Sitemap & Robots Generator
 * Reads data.js, i18n.js, articles.js, articles-en.js, articles-ms.js directly
 * and deterministically generates:
 *   - articles/<id>/index.html          (zh)
 *   - articles/en/<id>/index.html       (en, only when full translation exists)
 *   - articles/ms/<id>/index.html       (ms, only when full translation exists)
 *   - articles/index.html               (all articles directory)
 *   - sitemap.xml
 *   - robots.txt
 *
 * Idempotent: running twice produces zero diffs.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SITE_ORIGIN = 'https://moreai.my';
const OG_IMAGE = `${SITE_ORIGIN}/assets/og-cover.jpg`;
const GA_ID = 'G-NH7YE132JD';

function loadScriptInSandbox(relPath, sandbox) {
  const code = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  vm.runInNewContext(code, sandbox, { filename: relPath });
}

function loadLocalizedData() {
  const noop = () => {};
  const makeDummyEl = () => ({
    textContent: '',
    innerHTML: '',
    hidden: false,
    dataset: {},
    style: {},
    classList: { toggle: noop, add: noop, remove: noop, contains: () => false },
    setAttribute: noop,
    getAttribute: () => '',
    querySelector: () => null,
    querySelectorAll: () => [],
    closest: () => null,
    addEventListener: noop
  });

  const sandbox = {
    window: null,
    document: {
      documentElement: { lang: 'zh-CN' },
      title: 'MORE AI',
      querySelector: () => null,
      querySelectorAll: () => [],
      getElementById: () => null,
      addEventListener: noop
    },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    URL,
    URLSearchParams,
    MutationObserver: undefined,
    console
  };
  sandbox.window = sandbox;

  loadScriptInSandbox('data.js', sandbox);
  loadScriptInSandbox('articles.js', sandbox);
  loadScriptInSandbox('articles-en.js', sandbox);
  loadScriptInSandbox('articles-ms.js', sandbox);
  loadScriptInSandbox('i18n.js', sandbox);

  const clone = (v) => JSON.parse(JSON.stringify(v));

  sandbox.setMoreAiLang('zh');
  const libZh = clone(sandbox.KAIGE_DATA.library || []);
  sandbox.setMoreAiLang('en');
  const libEn = clone(sandbox.KAIGE_DATA.library || []);
  sandbox.setMoreAiLang('ms');
  const libMs = clone(sandbox.KAIGE_DATA.library || []);

  const toMap = (arr) => Object.fromEntries(arr.map((it) => [it.id, it]));

  return {
    config: clone(sandbox.KAIGE_DATA.config || {}),
    libraryOrder: libZh.map((it) => it.id),
    metaByLang: {
      zh: toMap(libZh),
      en: toMap(libEn),
      ms: toMap(libMs)
    },
    articlesByLang: {
      zh: sandbox.MORE_AI_ARTICLES || {},
      en: sandbox.MORE_AI_ARTICLES_EN || {},
      ms: sandbox.MORE_AI_ARTICLES_MS || {}
    }
  };
}

function hasFullArticle(rich) {
  if (!rich || typeof rich !== 'object') return false;
  const hasBlocks = Array.isArray(rich.blocks) && rich.blocks.length > 0;
  const hasPrompts = Array.isArray(rich.promptGroups) && rich.promptGroups.length > 0;
  return hasBlocks || hasPrompts;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeBodyWithStrong(str) {
  return escapeHtml(str)
    .replace(/&lt;strong&gt;/gi, '<strong>')
    .replace(/&lt;\/strong&gt;/gi, '</strong>');
}

function stripTags(str) {
  return String(str || '').replace(/<\/?strong>/gi, '');
}

function escapeJsonLd(obj) {
  return JSON.stringify(obj, null, 2).replace(/</g, '\\u003c');
}

const LANG_UI = {
  zh: {
    htmlLang: 'zh-CN',
    inLanguage: 'zh-Hans',
    hreflang: 'zh-Hans',
    siteSuffix: '｜MORE AI',
    backHome: '← 返回首页',
    allArticles: '全部文章',
    copyLabel: '复制',
    copiedLabel: '已复制 ✓',
    ctaHeading: '想把这套方法直接用进你的生意？',
    ctaClaim: '免费领取行业 AI 助理',
    ctaWa: 'WhatsApp 问我们',
    waFallbackText: 'Hi，我想了解 MORE AI 可以怎样帮我的生意。',
    dirTitle: '实战资料库 · 全部文章｜MORE AI',
    dirDesc: 'MORE AI 实战资料库全部在线手册：覆盖 WhatsApp AI 客服、Google Sheets CRM、AI 短视频、餐饮 AI 与 AI Skill 产品化。',
    dirKicker: 'MORE AI 实战资料库',
    dirH1: '全部实战文章',
    dirLead: '围绕 WhatsApp AI 客服、客户跟进、短视频制作与 AI Skill 产品化整理的实操手册，点击即可完整阅读。',
    readMore: '阅读全文 →',
    langNames: { zh: '中', en: 'EN', ms: 'BM' }
  },
  en: {
    htmlLang: 'en',
    inLanguage: 'en',
    hreflang: 'en',
    siteSuffix: ' | MORE AI',
    backHome: '← Back to Home',
    allArticles: 'All Articles',
    copyLabel: 'Copy',
    copiedLabel: 'Copied ✓',
    ctaHeading: 'Want to apply this directly in your business?',
    ctaClaim: 'Get Free Industry AI Assistants',
    ctaWa: 'Ask us on WhatsApp',
    waFallbackText: "Hi, I'd like to know how MORE AI can help my business.",
    readMore: 'Read full guide →',
    langNames: { zh: '中', en: 'EN', ms: 'BM' }
  },
  ms: {
    htmlLang: 'ms',
    inLanguage: 'ms',
    hreflang: 'ms',
    siteSuffix: ' | MORE AI',
    backHome: '← Kembali ke Utama',
    allArticles: 'Semua Artikel',
    copyLabel: 'Salin',
    copiedLabel: 'Disalin ✓',
    ctaHeading: 'Mahu guna kaedah ini terus dalam bisnes anda?',
    ctaClaim: 'Tebus Pembantu AI Industri Percuma',
    ctaWa: 'Tanya kami di WhatsApp',
    waFallbackText: 'Hi, saya nak tahu bagaimana MORE AI boleh bantu bisnes saya.',
    readMore: 'Baca panduan penuh →',
    langNames: { zh: '中', en: 'EN', ms: 'BM' }
  }
};

const SHARED_CSS = `
    :root {
      --bg: #F6F6F7;
      --card: #FFFFFF;
      --ink: #151515;
      --muted: #52525B;
      --border: #E4E4E7;
      --gold: #FFC107;
      --gold-text: #8A6500;
      --gold-soft: #FFF9E6;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      max-width: 100%;
      overflow-x: clip;
    }
    body {
      font-family: "Noto Sans SC", "Montserrat", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: var(--bg);
      color: var(--ink);
      font-size: 16px;
      line-height: 1.75;
      -webkit-font-smoothing: antialiased;
    }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 20;
      background: #151515;
      border-bottom: 2px solid var(--gold);
      padding: 12px 16px;
    }
    .topbar-inner {
      max-width: 820px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .topbar-left {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
      flex-wrap: wrap;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      text-decoration: none;
      flex-shrink: 0;
    }
    .brand img {
      height: 34px;
      width: auto;
      display: block;
      border-radius: 6px;
    }
    .top-nav-links {
      display: inline-flex;
      align-items: center;
      gap: 12px;
    }
    .top-link {
      color: #F4F4F5;
      text-decoration: none;
      font-size: 13.5px;
      font-weight: 700;
      white-space: nowrap;
    }
    .top-link:hover {
      color: var(--gold);
    }
    .lang-switch {
      display: inline-flex;
      background: #27272A;
      border-radius: 999px;
      padding: 3px;
      gap: 2px;
      flex-shrink: 0;
    }
    .lang-link {
      text-decoration: none;
      color: #D4D4D8;
      font-size: 12.5px;
      font-weight: 800;
      padding: 5px 10px;
      border-radius: 999px;
      line-height: 1;
    }
    .lang-link.is-active {
      background: var(--gold);
      color: #151515;
    }
    .wrap {
      max-width: 820px;
      margin: 0 auto;
      padding: 28px 16px 64px;
    }
    .article-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 22px;
      padding: 34px 30px;
      box-shadow: 0 12px 32px rgba(21, 21, 21, 0.06);
    }
    .kicker {
      display: inline-flex;
      align-items: center;
      padding: 5px 12px;
      border-radius: 999px;
      background: #FEF3C7;
      color: #7A5900;
      font-size: 13px;
      font-weight: 800;
      margin: 0 0 12px;
    }
    h1 {
      margin: 0 0 12px;
      font-size: clamp(24px, 3.2vw, 34px);
      line-height: 1.28;
      font-weight: 900;
      color: var(--ink);
    }
    .article-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 0 0 18px;
    }
    .article-meta span {
      display: inline-flex;
      padding: 4px 11px;
      border-radius: 999px;
      background: #F4F4F6;
      border: 1px solid var(--border);
      font-size: 13px;
      font-weight: 700;
      color: var(--muted);
    }
    .article-lead {
      margin: 0 0 24px;
      padding: 16px 18px;
      border-radius: 14px;
      background: var(--gold-soft);
      border: 1px solid #FDE68A;
      font-size: 15.5px;
      line-height: 1.7;
      color: #27272A;
      font-weight: 500;
    }
    .article-sec {
      margin-top: 26px;
      padding-top: 20px;
      border-top: 1px solid #F1F1F3;
    }
    .article-sec:first-of-type {
      margin-top: 0;
      padding-top: 0;
      border-top: none;
    }
    .article-sec h2 {
      margin: 0 0 10px;
      font-size: 20px;
      line-height: 1.38;
      font-weight: 800;
      color: var(--ink);
    }
    .article-sec p {
      margin: 0 0 12px;
      font-size: 15.5px;
      color: #27272A;
    }
    .article-sec ul {
      margin: 0 0 12px;
      padding-left: 20px;
      color: #27272A;
    }
    .article-sec li {
      margin-bottom: 8px;
      font-size: 15.5px;
    }
    .article-tip {
      margin-top: 12px;
      padding: 13px 16px;
      border-radius: 12px;
      background: #FAFAFA;
      border-left: 4px solid var(--gold);
      font-size: 14.5px;
      color: #3F3F46;
    }
    .prompt-group {
      margin-top: 26px;
    }
    .prompt-group-title {
      margin: 0 0 12px;
      font-size: 19px;
      font-weight: 800;
      color: var(--ink);
    }
    .prompt-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .prompt-card {
      padding: 16px;
      border-radius: 14px;
      background: #FAFAFA;
      border: 1px solid var(--border);
    }
    .prompt-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 8px;
    }
    .prompt-title {
      font-size: 15px;
      font-weight: 800;
      color: var(--ink);
    }
    .prompt-title em {
      font-style: normal;
      color: var(--gold-text);
      margin-right: 4px;
    }
    .copy-btn {
      flex-shrink: 0;
      padding: 5px 12px;
      border-radius: 999px;
      border: 1px solid #D4D4D8;
      background: #FFFFFF;
      color: var(--ink);
      font-family: inherit;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
    }
    .copy-btn:hover {
      border-color: var(--gold);
      background: var(--gold-soft);
    }
    .prompt-text {
      margin: 0;
      font-size: 14.5px;
      line-height: 1.65;
      color: #27272A;
      white-space: pre-line;
      word-break: break-word;
    }
    .article-cta-box {
      margin-top: 34px;
      padding: 24px 22px;
      border-radius: 18px;
      background: #151515;
      color: #FFFFFF;
      border: 1.5px solid rgba(255, 193, 7, 0.45);
    }
    .article-cta-box h2 {
      margin: 0 0 16px;
      font-size: 19px;
      font-weight: 900;
      color: #FFFFFF;
    }
    .article-cta-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
    .cta-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 12px 20px;
      border-radius: 12px;
      font-size: 15px;
      font-weight: 800;
      text-decoration: none;
      cursor: pointer;
    }
    .cta-btn-gold {
      background: var(--gold);
      color: #151515;
    }
    .cta-btn-gold:hover {
      filter: brightness(0.96);
    }
    .cta-btn-outline {
      background: #27272A;
      color: #FFFFFF;
      border: 1px solid rgba(255, 255, 255, 0.22);
    }
    .cta-btn-outline:hover {
      border-color: var(--gold);
      color: var(--gold);
    }
    .dir-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px;
      margin-top: 22px;
    }
    .dir-item {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 12px;
      padding: 20px;
      border-radius: 18px;
      background: var(--card);
      border: 1px solid var(--border);
      box-shadow: 0 6px 18px rgba(21, 21, 21, 0.04);
    }
    .dir-item h2 {
      margin: 8px 0 6px;
      font-size: 18px;
      line-height: 1.35;
      font-weight: 900;
    }
    .dir-item h2 a {
      color: var(--ink);
      text-decoration: none;
    }
    .dir-item h2 a:hover {
      color: var(--gold-text);
    }
    .dir-item p {
      margin: 0;
      font-size: 14.5px;
      line-height: 1.6;
      color: var(--muted);
    }
    .dir-item-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      padding-top: 8px;
      border-top: 1px solid #F4F4F6;
    }
    .dir-read-link {
      font-size: 14px;
      font-weight: 800;
      color: #151515;
      text-decoration: none;
    }
    .dir-read-link:hover {
      color: var(--gold-text);
    }
    .dir-lang-pills {
      display: inline-flex;
      gap: 6px;
    }
    .dir-lang-pills a {
      font-size: 12.5px;
      font-weight: 800;
      padding: 3px 8px;
      border-radius: 999px;
      background: #F4F4F6;
      color: #3F3F46;
      text-decoration: none;
    }
    .dir-lang-pills a:hover {
      background: var(--gold);
      color: #151515;
    }
    @media (max-width: 720px) {
      .article-card { padding: 22px 18px; }
      .dir-grid { grid-template-columns: 1fr; }
      .brand img { height: 28px; }
      .top-link { font-size: 13px; }
      .lang-link { padding: 5px 8px; font-size: 12px; }
      .article-cta-actions .cta-btn { width: 100%; }
    }
`;

function renderArticleBodyHtml(rich, copyLabel) {
  const parts = [];
  if (Array.isArray(rich.meta) && rich.meta.length) {
    parts.push(`<div class="article-meta">${rich.meta.map((m) => `<span>${escapeHtml(m)}</span>`).join('')}</div>`);
  }
  if (rich.lead) {
    parts.push(`<p class="article-lead">${escapeBodyWithStrong(rich.lead)}</p>`);
  }
  if (Array.isArray(rich.blocks)) {
    rich.blocks.forEach((b) => {
      const inner = [];
      if (b.heading) inner.push(`<h2>${escapeHtml(stripTags(b.heading))}</h2>`);
      if (Array.isArray(b.paragraphs)) {
        b.paragraphs.forEach((p) => inner.push(`<p>${escapeBodyWithStrong(p)}</p>`));
      }
      if (Array.isArray(b.list)) {
        inner.push(`<ul>${b.list.map((li) => `<li>${escapeBodyWithStrong(li)}</li>`).join('')}</ul>`);
      }
      if (b.tip) inner.push(`<div class="article-tip">${escapeBodyWithStrong(b.tip)}</div>`);
      parts.push(`<section class="article-sec">${inner.join('\n')}</section>`);
    });
  }
  if (Array.isArray(rich.promptGroups)) {
    rich.promptGroups.forEach((g) => {
      const cards = (g.items || [])
        .map(
          (p) => `
          <div class="prompt-card">
            <div class="prompt-card-head">
              <span class="prompt-title"><em>#${escapeHtml(p.id)}</em> ${escapeHtml(p.title)}</span>
              <button type="button" class="copy-btn" data-copy="${escapeHtml(p.text)}">${escapeHtml(copyLabel)}</button>
            </div>
            <p class="prompt-text">${escapeHtml(p.text)}</p>
          </div>`
        )
        .join('\n');
      parts.push(`<section class="prompt-group"><h2 class="prompt-group-title">${escapeHtml(g.name)}</h2><div class="prompt-list">${cards}</div></section>`);
    });
  }
  return parts.join('\n');
}

function buildArticleRuntimeScript(lang, pageId) {
  const ui = LANG_UI[lang];
  return `
  <script>
    window.__MORE_AI_LANG__ = ${JSON.stringify(lang)};
    try { localStorage.setItem('moreai_lang', ${JSON.stringify(lang)}); } catch (_) {}
  </script>
  <script src="${lang === 'zh' ? '../../' : '../../../'}data.js?v=36"></script>
  <script src="${lang === 'zh' ? '../../' : '../../../'}partners.js?v=8"></script>
  <script>
    (() => {
      const lang = ${JSON.stringify(lang)};
      if (window.MoreAiWa && typeof window.MoreAiWa.refreshLinks === 'function') {
        window.MoreAiWa.refreshLinks(lang);
      }
      if (typeof window.syncMoreAiPartnerLinks === 'function') {
        window.syncMoreAiPartnerLinks();
      }

      // Copy prompt buttons
      document.addEventListener('click', (e) => {
        const btn = e.target.closest && e.target.closest('.copy-btn');
        if (!btn) return;
        const text = btn.getAttribute('data-copy') || '';
        const done = () => {
          const orig = btn.textContent;
          btn.textContent = ${JSON.stringify(ui.copiedLabel)};
          setTimeout(() => { btn.textContent = orig; }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(done);
        } else {
          done();
        }
      });

      // Record page_view using existing MORE AI analytics webhook conventions
      try {
        if (localStorage.getItem('moreai_notrack') === '1') return;
        const cfg = window.KAIGE_DATA && window.KAIGE_DATA.config;
        const webhookUrl = cfg && cfg.analytics && cfg.analytics.webhookUrl;
        if (!webhookUrl) return;
        let vid = localStorage.getItem('moreai_vid') || '';
        if (!vid) {
          vid = 'v_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
          localStorage.setItem('moreai_vid', vid);
        }
        const sid = localStorage.getItem('moreai_sid') || ('s_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8));
        const ref = typeof window.getMoreAiRef === 'function' ? window.getMoreAiRef() : null;
        const partnerSlug = ref && ref.slug ? ref.slug : '';
        const rawLabel = document.title;
        const labeled = partnerSlug ? '[' + partnerSlug + '] ' + rawLabel : rawLabel;
        const ua = navigator.userAgent || '';
        const w = window.screen ? window.screen.width : window.innerWidth;
        const device = /Mobi|Android|iPhone|iPod/i.test(ua) || w <= 768 ? '手机' : '电脑';
        const payload = JSON.stringify({
          type: 'page_view',
          id: ${JSON.stringify(pageId)},
          label: labeled.slice(0, 200),
          partner: partnerSlug,
          visitor_id: vid,
          session_id: sid,
          device,
          screen_w: w,
          lang,
          page_url: (window.location.origin + window.location.pathname).slice(0, 300),
          ua: ua.slice(0, 240)
        });
        fetch(webhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          keepalive: true,
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: payload
        }).catch(() => {});
      } catch (_) {}
    })();
  </script>`;
}

function renderArticlePage({ id, lang, meta, rich, availLangs, waNum }) {
  const ui = LANG_UI[lang];
  const rootPrefix = lang === 'zh' ? '../../' : '../../../';
  const dirPrefix = lang === 'zh' ? '../' : '../../';
  const urlPath = lang === 'zh' ? `/articles/${id}/` : `/articles/${lang}/${id}/`;
  const canonical = `${SITE_ORIGIN}${urlPath}`;
  const cleanTitle = stripTags(meta.title);
  const pageTitle = `${cleanTitle}${ui.siteSuffix}`;
  const description = stripTags(meta.summary || rich.lead || meta.title);

  const hreflangs = [];
  if (availLangs.length > 1) {
    if (availLangs.includes('zh')) {
      hreflangs.push(`  <link rel="alternate" hreflang="zh-Hans" href="${SITE_ORIGIN}/articles/${id}/" />`);
    }
    if (availLangs.includes('en')) {
      hreflangs.push(`  <link rel="alternate" hreflang="en" href="${SITE_ORIGIN}/articles/en/${id}/" />`);
    }
    if (availLangs.includes('ms')) {
      hreflangs.push(`  <link rel="alternate" hreflang="ms" href="${SITE_ORIGIN}/articles/ms/${id}/" />`);
    }
    hreflangs.push(`  <link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}/articles/${id}/" />`);
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: cleanTitle,
    description,
    inLanguage: ui.inLanguage,
    url: canonical,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonical
    },
    image: OG_IMAGE,
    publisher: {
      '@type': 'Organization',
      name: 'MORE AI',
      url: `${SITE_ORIGIN}/`
    }
  };

  const langSwitchHtml =
    availLangs.length > 1
      ? `<div class="lang-switch" role="group" aria-label="Language">
        ${availLangs
          .map((l) => {
            const href = l === 'zh' ? `${dirPrefix}${id}/` : `${dirPrefix}${l}/${id}/`;
            return `<a href="${href}" class="lang-link${l === lang ? ' is-active' : ''}">${ui.langNames[l]}</a>`;
          })
          .join('\n        ')}
      </div>`
      : '';

  const waHref = `https://wa.me/${waNum}?text=${encodeURIComponent(ui.waFallbackText)}`;

  return `<!DOCTYPE html>
<html lang="${ui.htmlLang}">
<head>
  <script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${GA_ID}');
  </script>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%23151515'/%3E%3Cpath d='M14 46V19.5c0-2.2 2.7-3.3 4.2-1.6L32 33.5l13.8-15.6c1.5-1.7 4.2-.6 4.2 1.6V46' fill='none' stroke='%23FFFFFF' stroke-width='6.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ccircle cx='50' cy='14' r='5.5' fill='%23FFC107'/%3E%3C/svg%3E" />
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <link rel="canonical" href="${canonical}" />
${hreflangs.join('\n')}
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="MORE AI" />
  <meta property="og:title" content="${escapeHtml(pageTitle)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${OG_IMAGE}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <script type="application/ld+json">
${escapeJsonLd(jsonLd)}
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800;900&family=Noto+Sans+SC:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
  <script>(function(){try{var m=localStorage.getItem("moreai_mode");if(m==="dark")document.documentElement.dataset.mode="dark"}catch(_){}})()</script>
  <style>${SHARED_CSS}</style>
  <link rel="stylesheet" href="${rootPrefix}theme-pages.css?v=1" />
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="topbar-left">
        <a href="${rootPrefix}" class="brand" aria-label="MORE AI">
          <img src="${rootPrefix}assets/more-ai-header-logo.jpg" alt="MORE AI" />
        </a>
        <nav class="top-nav-links" aria-label="Breadcrumb">
          <a href="${rootPrefix}" class="top-link">${escapeHtml(ui.backHome)}</a>
          <a href="${dirPrefix}" class="top-link">${escapeHtml(ui.allArticles)}</a>
        </nav>
      </div>
      ${langSwitchHtml}
    </div>
  </header>

  <main class="wrap">
    <article class="article-card">
      <p class="kicker">${escapeHtml(meta.tag || 'MORE AI')}</p>
      <h1>${escapeHtml(meta.title)}</h1>
      ${renderArticleBodyHtml(rich, ui.copyLabel)}
      <aside class="article-cta-box">
        <h2>${escapeHtml(ui.ctaHeading)}</h2>
        <div class="article-cta-actions">
          <a href="${rootPrefix}?claim=1#wa-quick-box" class="cta-btn cta-btn-gold">🎁 ${escapeHtml(ui.ctaClaim)}</a>
          <a href="${escapeHtml(waHref)}" class="cta-btn cta-btn-outline" target="_blank" rel="noopener noreferrer" data-wa-intent="general" data-wa-loc="文章页底部WhatsApp">${escapeHtml(ui.ctaWa)}</a>
        </div>
      </aside>
    </article>
  </main>
${buildArticleRuntimeScript(lang, `page:article:${lang}:${id}`)}
  <script src="${rootPrefix}theme-pages.js?v=1"></script>
</body>
</html>
`;
}

function renderDirectoryPage(entries, waNum) {
  const ui = LANG_UI.zh;
  const canonical = `${SITE_ORIGIN}/articles/`;
  const cardsHtml = entries
    .map(({ id, metaZh, availLangs }) => {
      const langLinks = availLangs
        .map((l) => {
          const href = l === 'zh' ? `./${id}/` : `./${l}/${id}/`;
          return `<a href="${href}">${ui.langNames[l]}</a>`;
        })
        .join('');
      return `
      <article class="dir-item">
        <div>
          <p class="kicker">${escapeHtml(metaZh.tag || 'MORE AI')}</p>
          <h2><a href="./${id}/">${escapeHtml(metaZh.title)}</a></h2>
          <p>${escapeHtml(metaZh.summary || '')}</p>
        </div>
        <div class="dir-item-foot">
          <a href="./${id}/" class="dir-read-link">${escapeHtml(ui.readMore)}</a>
          <div class="dir-lang-pills">${langLinks}</div>
        </div>
      </article>`;
    })
    .join('\n');

  const waHref = `https://wa.me/${waNum}?text=${encodeURIComponent(ui.waFallbackText)}`;

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${GA_ID}');
  </script>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%23151515'/%3E%3Cpath d='M14 46V19.5c0-2.2 2.7-3.3 4.2-1.6L32 33.5l13.8-15.6c1.5-1.7 4.2-.6 4.2 1.6V46' fill='none' stroke='%23FFFFFF' stroke-width='6.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ccircle cx='50' cy='14' r='5.5' fill='%23FFC107'/%3E%3C/svg%3E" />
  <title>${escapeHtml(ui.dirTitle)}</title>
  <meta name="description" content="${escapeHtml(ui.dirDesc)}" />
  <link rel="canonical" href="${canonical}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="MORE AI" />
  <meta property="og:title" content="${escapeHtml(ui.dirTitle)}" />
  <meta property="og:description" content="${escapeHtml(ui.dirDesc)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${OG_IMAGE}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800;900&family=Noto+Sans+SC:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
  <script>(function(){try{var m=localStorage.getItem("moreai_mode");if(m==="dark")document.documentElement.dataset.mode="dark"}catch(_){}})()</script>
  <style>${SHARED_CSS}</style>
  <link rel="stylesheet" href="../theme-pages.css?v=1" />
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="topbar-left">
        <a href="../" class="brand" aria-label="MORE AI">
          <img src="../assets/more-ai-header-logo.jpg" alt="MORE AI" />
        </a>
        <nav class="top-nav-links" aria-label="Breadcrumb">
          <a href="../" class="top-link">${escapeHtml(ui.backHome)}</a>
        </nav>
      </div>
    </div>
  </header>

  <main class="wrap">
    <p class="kicker">${escapeHtml(ui.dirKicker)}</p>
    <h1>${escapeHtml(ui.dirH1)}</h1>
    <p class="article-lead">${escapeHtml(ui.dirLead)}</p>
    <section class="dir-grid">
${cardsHtml}
    </section>
    <aside class="article-cta-box">
      <h2>${escapeHtml(ui.ctaHeading)}</h2>
      <div class="article-cta-actions">
        <a href="../?claim=1#wa-quick-box" class="cta-btn cta-btn-gold">🎁 ${escapeHtml(ui.ctaClaim)}</a>
        <a href="${escapeHtml(waHref)}" class="cta-btn cta-btn-outline" target="_blank" rel="noopener noreferrer" data-wa-intent="general" data-wa-loc="文章目录底部WhatsApp">${escapeHtml(ui.ctaWa)}</a>
      </div>
    </aside>
  </main>
  <script src="../data.js?v=36"></script>
  <script src="../partners.js?v=8"></script>
  <script>
    (() => {
      if (window.MoreAiWa && typeof window.MoreAiWa.refreshLinks === 'function') {
        window.MoreAiWa.refreshLinks('zh');
      }
      if (typeof window.syncMoreAiPartnerLinks === 'function') {
        window.syncMoreAiPartnerLinks();
      }
    })();
  </script>
  <script src="../theme-pages.js?v=1"></script>
</body>
</html>
`;
}

function writeFileIfChanged(absPath, content) {
  fs.mkdirSync(path.dirname(absPath), { recursive: true });
  const normalized = content.replace(/\r\n/g, '\n');
  if (fs.existsSync(absPath)) {
    const prev = fs.readFileSync(absPath, 'utf8');
    if (prev === normalized) return false;
  }
  fs.writeFileSync(absPath, normalized, 'utf8');
  return true;
}

function main() {
  const { config, libraryOrder, metaByLang, articlesByLang } = loadLocalizedData();
  const waNum = config.whatsappNumber || '601140535139';
  const generatedUrls = [`${SITE_ORIGIN}/`, `${SITE_ORIGIN}/events/`, `${SITE_ORIGIN}/articles/`];
  const dirEntries = [];
  const skippedNoFullText = [];
  const counts = { zh: 0, en: 0, ms: 0 };
  let changedFiles = 0;

  for (const id of libraryOrder) {
    const richZh = articlesByLang.zh[id];
    const metaZh = metaByLang.zh[id];
    if (!metaZh || !hasFullArticle(richZh)) {
      skippedNoFullText.push(id);
      continue;
    }

    const availLangs = ['zh'];
    if (hasFullArticle(articlesByLang.en[id])) availLangs.push('en');
    if (hasFullArticle(articlesByLang.ms[id])) availLangs.push('ms');

    dirEntries.push({ id, metaZh, availLangs });

    for (const lang of availLangs) {
      const meta = metaByLang[lang][id] || metaZh;
      const rich = articlesByLang[lang][id];
      const outPath =
        lang === 'zh'
          ? path.join(ROOT, 'articles', id, 'index.html')
          : path.join(ROOT, 'articles', lang, id, 'index.html');
      const html = renderArticlePage({ id, lang, meta, rich, availLangs, waNum });
      if (writeFileIfChanged(outPath, html)) changedFiles++;
      counts[lang]++;
      generatedUrls.push(lang === 'zh' ? `${SITE_ORIGIN}/articles/${id}/` : `${SITE_ORIGIN}/articles/${lang}/${id}/`);
    }
  }

  // Directory page
  const dirHtml = renderDirectoryPage(dirEntries, waNum);
  if (writeFileIfChanged(path.join(ROOT, 'articles', 'index.html'), dirHtml)) changedFiles++;

  // Privacy page in sitemap
  generatedUrls.push(`${SITE_ORIGIN}/privacy/`);

  // sitemap.xml
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${generatedUrls.map((u) => `  <url>\n    <loc>${u}</loc>\n  </url>`).join('\n')}
</urlset>
`;
  if (writeFileIfChanged(path.join(ROOT, 'sitemap.xml'), sitemapXml)) changedFiles++;

  // robots.txt
  const robotsTxt = `User-agent: *
Allow: /
Disallow: /admin/

User-agent: Googlebot
Allow: /
Disallow: /admin/

User-agent: Google-Extended
Allow: /
Disallow: /admin/

User-agent: GPTBot
Allow: /
Disallow: /admin/

User-agent: OAI-SearchBot
Allow: /
Disallow: /admin/

User-agent: PerplexityBot
Allow: /
Disallow: /admin/

User-agent: ClaudeBot
Allow: /
Disallow: /admin/

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;
  if (writeFileIfChanged(path.join(ROOT, 'robots.txt'), robotsTxt)) changedFiles++;

  console.log(
    JSON.stringify(
      {
        counts,
        totalArticlePages: counts.zh + counts.en + counts.ms,
        sitemapUrls: generatedUrls.length,
        skippedNoFullText,
        changedFiles
      },
      null,
      2
    )
  );
}

main();
