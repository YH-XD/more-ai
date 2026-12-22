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

if (errors.length > 0) {
  console.error('Partner validation FAILED:');
  errors.forEach((e) => console.error('  - ' + e));
  process.exit(1);
}

console.log(`Partner validation PASSED (${slugs.length} profiles):`);
slugs.forEach((slug) => {
  console.log(`  - ${slug} => ${profiles[slug].code}`);
});
