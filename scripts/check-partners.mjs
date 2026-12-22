#!/usr/bin/env node
/**
 * Validates partner profiles in partners.js:
 * - No duplicate or missing slugs (must be lowercase alphanumeric/hyphen)
 * - No duplicate or missing codes (must match /^[A-Z]\d{2}$/)
 * - Exits 1 on any error, 0 when all checks pass.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const partnersPath = path.join(root, 'partners.js');
const src = fs.readFileSync(partnersPath, 'utf8');

const errors = [];

// 1. Extract the profiles object block from partners.js and check duplicate keys in raw source
const blockMatch = src.match(/const\s+profiles\s*=\s*Object\.freeze\(\s*\{([\s\S]*?)\n\s*\}\s*\);/);
if (!blockMatch) {
  console.error('ERROR: Could not locate `const profiles = Object.freeze({ ... });` in partners.js');
  process.exit(1);
}

const rawBlock = blockMatch[1];
const rawKeyMatches = [...rawBlock.matchAll(/^\s{4}(['"]?)([a-zA-Z0-9_-]+)\1\s*:\s*Object\.freeze\(/gm)];
const rawKeySeen = new Set();
for (const m of rawKeyMatches) {
  const k = m[2];
  if (rawKeySeen.has(k)) {
    errors.push(`Duplicate slug key in partners.js source: "${k}"`);
  }
  rawKeySeen.add(k);
}

// 2. Evaluate the profiles literal safely in an isolated VM context
let profiles;
try {
  profiles = vm.runInNewContext(`(Object.freeze({${rawBlock}\n}))`, {}, { timeout: 500 });
} catch (err) {
  console.error('ERROR: Failed to evaluate profiles in partners.js:', err.message);
  process.exit(1);
}

const slugs = Object.keys(profiles);
if (slugs.length === 0) {
  errors.push('No partner profiles found in partners.js.');
}

const seenCodes = new Map();
for (const slug of slugs) {
  if (!/^[a-z0-9-]+$/.test(slug)) {
    errors.push(`Invalid slug "${slug}": must be lowercase letters, digits, or hyphens.`);
  }
  const p = profiles[slug];
  if (!p || typeof p !== 'object') {
    errors.push(`Profile "${slug}" is not an object.`);
    continue;
  }
  const code = p.code;
  if (typeof code !== 'string' || !code.trim()) {
    errors.push(`Profile "${slug}" is missing required "code" field.`);
  } else {
    if (!/^[A-Z]\d{2}$/.test(code)) {
      errors.push(`Profile "${slug}" has invalid code "${code}" (expected format like H01, L01).`);
    }
    if (seenCodes.has(code)) {
      errors.push(`Duplicate code "${code}" used by both "${seenCodes.get(code)}" and "${slug}".`);
    } else {
      seenCodes.set(code, slug);
    }
  }
}

// 3. Validate Open Graph cover image and static OG meta tags on index.html and every <slug>/index.html
const ogCoverPath = path.join(root, 'assets', 'og-cover.jpg');
if (!fs.existsSync(ogCoverPath)) {
  errors.push('Missing Open Graph cover image: assets/og-cover.jpg');
}

function checkOgTags(relPath, expectedUrl) {
  const fullPath = path.join(root, relPath);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing HTML page: ${relPath}`);
    return;
  }
  const html = fs.readFileSync(fullPath, 'utf8');
  const checks = [
    ['og:type', /<meta\s+property=["']og:type["']\s+content=["']website["']\s*\/?>/i],
    ['og:site_name', /<meta\s+property=["']og:site_name["']\s+content=["']MORE AI["']\s*\/?>/i],
    ['og:title', /<meta\s+property=["']og:title["']\s+content=["']MORE AI｜让 AI 帮你做事，也帮你做生意["']\s*\/?>/i],
    ['og:description', /<meta\s+property=["']og:description["']\s+content=["'][^"']+["']\s*\/?>/i],
    ['og:url', new RegExp(`<meta\\s+property=["']og:url["']\\s+content=["']${expectedUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']\\s*/?>`, 'i')],
    ['og:image', /<meta\s+property=["']og:image["']\s+content=["']https:\/\/moreai\.my\/assets\/og-cover\.jpg["']\s*\/?>/i],
    ['og:image:width', /<meta\s+property=["']og:image:width["']\s+content=["']1200["']\s*\/?>/i],
    ['og:image:height', /<meta\s+property=["']og:image:height["']\s+content=["']630["']\s*\/?>/i],
    ['twitter:card', /<meta\s+name=["']twitter:card["']\s+content=["']summary_large_image["']\s*\/?>/i]
  ];
  for (const [label, regex] of checks) {
    if (!regex.test(html)) {
      errors.push(`${relPath} is missing or has invalid static meta tag: ${label}`);
    }
  }
}

checkOgTags('index.html', 'https://moreai.my/');
for (const slug of slugs) {
  checkOgTags(path.join(slug, 'index.html'), `https://moreai.my/${slug}/`);
}

if (errors.length > 0) {
  console.error('Partner validation FAILED:');
  errors.forEach((e) => console.error('  - ' + e));
  process.exit(1);
}

console.log(`Partner validation PASSED (${slugs.length} profiles + Open Graph tags on ${slugs.length + 1} pages):`);
slugs.forEach((slug) => {
  console.log(`  - ${slug} => ${profiles[slug].code}`);
});
