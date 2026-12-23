#!/usr/bin/env node
/**
 * Syncs static <slug>/index.html pages (with Open Graph meta tags) for dynamically approved partners.
 * - Fetches GET <webhookUrl>?action=partners
 * - Only modifies files when API returns { ok: true, partners: [...] }
 * - Never touches reserved directories, hong, leadon, or manually created folders without the marker comment.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const MARKER = '<!-- MORE-AI-AUTO-PARTNER-PAGE -->';
const SLUG_RE = /^[a-z][a-z0-9-]{1,19}$/;
const RESERVED = new Set([
  'admin', 'join', 'events', 'articles', 'privacy',
  'assets', 'downloads', 'scripts', 'p', 'www', 'index', '404',
  'hong', 'leadon', '.git', '.github'
]);
const OG_DESC =
  'MORE AI 帮助马来西亚及华语创业者和中小企业把 AI 用进 WhatsApp 客服、日常运营和客户跟进，也帮助有专业经验的人把方法做成可以销售的 AI 产品或服务。';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getWebhookUrl() {
  if (process.env.PARTNERS_API_URL) return process.env.PARTNERS_API_URL.trim();
  const dataJs = fs.readFileSync(path.join(root, 'data.js'), 'utf8');
  const m = dataJs.match(/webhookUrl:\s*\n?\s*['"]([^'"]+)['"]/);
  if (!m) throw new Error('Could not find webhookUrl in data.js');
  return m[1].trim();
}

function buildPartnerHtml(slug, name) {
  const safeName = escapeHtml(name || slug);
  return `<!doctype html>
${MARKER}
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safeName} · MORE AI</title>
<meta name="description" content="${OG_DESC}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="MORE AI">
<meta property="og:title" content="MORE AI｜让 AI 帮你做事，也帮你做生意">
<meta property="og:description" content="${OG_DESC}">
<meta property="og:url" content="https://moreai.my/${slug}/">
<meta property="og:image" content="https://moreai.my/assets/og-cover.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script>
const destination = new URL('../', location.href);
destination.search = location.search;
destination.searchParams.set('partner', '${slug}');
destination.hash = location.hash;
location.replace(destination.href);
</script>
</head><body><a href="../?partner=${slug}">打开 MORE AI / Open MORE AI</a></body></html>
`;
}

async function main() {
  const baseUrl = getWebhookUrl();
  const apiUrl = `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}action=partners`;

  let json;
  try {
    const res = await fetch(apiUrl);
    if (!res.ok) {
      console.log(`API returned HTTP ${res.status}; skipping sync without changes.`);
      return;
    }
    json = await res.json();
  } catch (err) {
    console.log(`Failed to fetch partners API (${err.message}); skipping sync without changes.`);
    return;
  }

  if (!json || json.ok !== true || !Array.isArray(json.partners)) {
    console.log('API did not return ok:true with partners array; skipping sync without changes.');
    return;
  }

  const activeSlugs = new Set();
  let createdOrUpdated = 0;

  for (const item of json.partners) {
    if (!item || typeof item !== 'object') continue;
    const slug = String(item.slug || '').trim().toLowerCase();
    const name = String(item.name || '').trim();
    if (!SLUG_RE.test(slug) || RESERVED.has(slug)) {
      console.log(`Skipping invalid or reserved slug: "${slug}"`);
      continue;
    }
    activeSlugs.add(slug);

    const dir = path.join(root, slug);
    const filePath = path.join(dir, 'index.html');
    if (fs.existsSync(filePath)) {
      const existing = fs.readFileSync(filePath, 'utf8');
      if (!existing.includes(MARKER)) {
        console.log(`Skipping manually maintained file: ${slug}/index.html`);
        continue;
      }
      const next = buildPartnerHtml(slug, name);
      if (existing !== next) {
        fs.writeFileSync(filePath, next, 'utf8');
        createdOrUpdated++;
        console.log(`Updated ${slug}/index.html`);
      }
    } else {
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(filePath, buildPartnerHtml(slug, name), 'utf8');
      createdOrUpdated++;
      console.log(`Created ${slug}/index.html`);
    }
  }

  // Remove stale auto-generated partner pages that are no longer in the approved list
  let removed = 0;
  const entries = fs.readdirSync(root, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const slug = entry.name;
    if (RESERVED.has(slug) || activeSlugs.has(slug)) continue;
    const filePath = path.join(root, slug, 'index.html');
    if (!fs.existsSync(filePath)) continue;
    const content = fs.readFileSync(filePath, 'utf8');
    if (!content.includes(MARKER)) continue;
    fs.unlinkSync(filePath);
    try {
      const remaining = fs.readdirSync(path.join(root, slug));
      if (remaining.length === 0) fs.rmdirSync(path.join(root, slug));
    } catch (_) {}
    removed++;
    console.log(`Removed stale auto-generated page: ${slug}/index.html`);
  }

  console.log(`Sync complete. Active dynamic partners: ${activeSlugs.size}, written: ${createdOrUpdated}, removed: ${removed}`);
}

main().catch((err) => {
  console.error('sync-partner-pages error:', err);
  process.exit(1);
});
