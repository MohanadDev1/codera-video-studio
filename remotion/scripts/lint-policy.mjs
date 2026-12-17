#!/usr/bin/env node
/**
 * CODERA Studio — Automated Brand & Quality Policy Linter
 *
 * Enforces:
 *  - Arabic RTL root (`dir="rtl"` and `lang="ar"`) in `Main.tsx`
 *  - ZERO purple / violet / magenta hex colors in CODERA compositions
 *  - ZERO legacy previous-creator references
 *  - ZERO static SVG `<defs>` `id="..."` collisions (requires `useId()`)
 *  - Closing CTA presence (`تابع كوديرا` or `SnappyStingOutro`)
 *  - Presence of `storyboard.md`
 *
 * Usage:
 *   node scripts/lint-policy.mjs <slug>
 *   node scripts/lint-policy.mjs --all
 *   node scripts/lint-policy.mjs --shared
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REMOTION_ROOT = path.resolve(__dirname, '..');

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkFiles(full));
    else if (/\.(ts|tsx|css)$/.test(ent.name)) out.push(full);
  }
  return out;
}

function isPurpleHex(hex) {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  // Purple/violet signature: high red & blue, clearly lower green
  return r > 90 && b > 120 && g < Math.min(r, b) * 0.72;
}

const MOJIBAKE_RE = /â€”|â€“|Â·|Ã—|Ø§|Ù„|Ø¹/;

function lintSourceFiles(dir, issues, push) {
  for (const file of walkFiles(dir)) {
    const src = fs.readFileSync(file, 'utf8');
    if (/\bsabeel\b/i.test(src) || /سبيل/.test(src)) {
      push('error', 'LEGACY_BRAND_REF', file, 'Legacy brand reference detected.');
    }
    if (MOJIBAKE_RE.test(src)) {
      push('error', 'UTF8_MOJIBAKE', file, 'Corrupted UTF-8 mojibake sequence detected.');
    }
    const hexMatches = src.match(/#[0-9a-fA-F]{6}\b/g) || [];
    for (const h of hexMatches) {
      if (isPurpleHex(h)) {
        push('error', 'FORBIDDEN_PURPLE_COLOR', file, `Purple/violet color "${h}" violates CODERA palette.`);
      }
    }
    if (/<(?:linearGradient|radialGradient|clipPath|mask|filter|pattern)\b[^>]*\bid=["'][^"'${}]+["']/.test(src)) {
      push('error', 'STATIC_SVG_ID', file, 'Use React useId() for SVG <defs> IDs to avoid DOM collisions.');
    }
  }
}

function lintProject(slug) {
  const projDir = path.join(REMOTION_ROOT, 'src', 'projects', slug);
  const issues = [];
  const push = (severity, rule, file, message) =>
    issues.push({ severity, rule, file: path.relative(REMOTION_ROOT, file), message });

  if (!fs.existsSync(projDir)) {
    push('error', 'PROJECT_MISSING', projDir, `Project directory does not exist: ${slug}`);
    return issues;
  }

  const storyboard = path.join(projDir, 'storyboard.md');
  if (!fs.existsSync(storyboard)) {
    push('warning', 'STORYBOARD_MISSING', storyboard, 'Recommended storyboard.md is missing.');
  }

  const mainTsx = path.join(projDir, 'Main.tsx');
  if (fs.existsSync(mainTsx)) {
    const mainSrc = fs.readFileSync(mainTsx, 'utf8');
    if (!mainSrc.includes('dir="rtl"') || !mainSrc.includes('lang="ar"')) {
      push('error', 'RTL_ROOT_REQUIRED', mainTsx, 'Main.tsx must declare dir="rtl" and lang="ar".');
    }
    if (!mainSrc.includes('SnappyStingOutro') && !mainSrc.includes('تابع كوديرا')) {
      push('warning', 'OUTRO_CTA_CHECK', mainTsx, 'Include SnappyStingOutro or closing CTA "تابع كوديرا".');
    }
  } else {
    push('error', 'MAIN_MISSING', mainTsx, 'Main.tsx is missing.');
  }

  lintSourceFiles(projDir, issues, push);

  return issues;
}

function lintSharedLibrary() {
  const issues = [];
  const push = (severity, rule, file, message) =>
    issues.push({ severity, rule, file: path.relative(REMOTION_ROOT, file), message });
  lintSourceFiles(path.join(REMOTION_ROOT, 'src', 'shared'), issues, push);
  lintSourceFiles(path.join(REMOTION_ROOT, 'src', 'templates'), issues, push);
  return issues;
}

const args = process.argv.slice(2);
const projectsRoot = path.join(REMOTION_ROOT, 'src', 'projects');
const checkAll = args.includes('--all');
const checkShared = args.includes('--shared') || checkAll;
const slugs = checkAll
  ? fs
      .readdirSync(projectsRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
  : args.filter((a) => !a.startsWith('--'));

if (slugs.length === 0 && !checkShared) {
  console.log('Usage: node scripts/lint-policy.mjs <slug> | --all | --shared');
  process.exit(1);
}

let totalErrors = 0;
let totalWarnings = 0;

if (checkShared) {
  const issues = lintSharedLibrary();
  const errs = issues.filter((i) => i.severity === 'error');
  const warns = issues.filter((i) => i.severity === 'warning');
  totalErrors += errs.length;
  totalWarnings += warns.length;
  if (issues.length === 0) {
    console.log('[PASS] shared + templates — 0 errors, 0 warnings');
  } else {
    console.log(`[${errs.length ? 'FAIL' : 'WARN'}] shared + templates — ${errs.length} errors, ${warns.length} warnings`);
    for (const i of issues) {
      console.log(`  - [${i.severity.toUpperCase()}] ${i.rule} (${i.file}): ${i.message}`);
    }
  }
}

for (const slug of slugs) {
  const issues = lintProject(slug);
  const errs = issues.filter((i) => i.severity === 'error');
  const warns = issues.filter((i) => i.severity === 'warning');
  totalErrors += errs.length;
  totalWarnings += warns.length;
  if (issues.length === 0) {
    console.log(`[PASS] ${slug} — 0 errors, 0 warnings`);
  } else {
    console.log(`[${errs.length ? 'FAIL' : 'WARN'}] ${slug} — ${errs.length} errors, ${warns.length} warnings`);
    for (const i of issues) {
      console.log(`  - [${i.severity.toUpperCase()}] ${i.rule} (${i.file}): ${i.message}`);
    }
  }
}

process.exit(totalErrors > 0 ? 1 : 0);
