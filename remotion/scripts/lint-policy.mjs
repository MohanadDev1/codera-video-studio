#!/usr/bin/env node
/**
 * CODERA Studio — Automated Brand & Quality Policy Linter (v3.0)
 *
 * Enforces:
 *  - Arabic RTL root (`dir="rtl"` and `lang="ar"`) in `Main.tsx`
 *  - ZERO purple / violet / magenta hex colors in CODERA compositions
 *  - ZERO legacy previous-creator references
 *  - ZERO static SVG `<defs>` `id="..."` collisions (requires `useId()`)
 *  - Official CODERA closing logo animation (`SnappyStingOutro`)
 *  - Presence of `storyboard.md`
 *
 * Usage:
 *   node scripts/lint-policy.mjs <slug>
 *   node scripts/lint-policy.mjs --all
 *   node scripts/lint-policy.mjs --shared
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REMOTION_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(REMOTION_ROOT, '..');

const CARTOON_CHAR_RE = /\b(cartoon character|mascot|virtual presenter|3d avatar|pixar character|disney character|branded human character)\b/i;
const MOTION_ENGINE_NAMES = [
  'Cinematic3DCommercialCanvas',
  'ThreeGlassStage',
  'DeviceMockup3D',
  'ExplodedTechAssembly',
  'RealisticWebShowcase',
  'AnimatedMapTimeline',
  'KineticDataFlow',
  'MorphingGeometryStage',
  'AnimatedCodeBlock',
  'AnimatedTerminal',
  'ArchitectureDiagram',
  'EditorialCollageStage',
  'TechComparisonSplit',
];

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

function lintProject(slug, strictV4 = false) {
  const projDir = path.join(REMOTION_ROOT, 'src', 'projects', slug);
  const issues = [];
  const push = (severity, rule, file, message) =>
    issues.push({ severity, rule, file: path.relative(REMOTION_ROOT, file), message });

  if (!fs.existsSync(projDir)) {
    push('error', 'PROJECT_MISSING', projDir, `Project directory does not exist: ${slug}`);
    return issues;
  }

  const storyboard = path.join(projDir, 'storyboard.md');
  const storyboardJsonPath = path.join(projDir, 'storyboard.json');
  const isV4Project = strictV4 || fs.existsSync(storyboardJsonPath);

  if (!fs.existsSync(storyboard)) {
    push('warning', 'STORYBOARD_MISSING', storyboard, 'Recommended storyboard.md is missing.');
  }

  const mainTsx = path.join(projDir, 'Main.tsx');
  if (fs.existsSync(mainTsx)) {
    const mainSrc = fs.readFileSync(mainTsx, 'utf8');
    if (!mainSrc.includes('dir="rtl"') || !mainSrc.includes('lang="ar"')) {
      push('error', 'RTL_ROOT_REQUIRED', mainTsx, 'Main.tsx must declare dir="rtl" and lang="ar".');
    }
    if (!mainSrc.includes('SnappyStingOutro')) {
      push('warning', 'OUTRO_LOGO_CHECK', mainTsx, 'Include SnappyStingOutro (mode="logo-only") to end with the original CODERA logo animation.');
    }
  } else {
    push('error', 'MAIN_MISSING', mainTsx, 'Main.tsx is missing.');
  }

  lintSourceFiles(projDir, issues, push);

  // v4.0 Mandatory Quality Control Gates (enforced for all new v4.0 projects or --strict-v4)
  if (isV4Project) {
    // 1. No cartoon characters / mascots / avatars / virtual presenters
    const checkDocs = [storyboard, storyboardJsonPath, ...walkFiles(projDir)];
    for (const f of checkDocs) {
      if (fs.existsSync(f)) {
        const content = fs.readFileSync(f, 'utf8');
        if (CARTOON_CHAR_RE.test(content)) {
          push('error', 'FORBIDDEN_CARTOON_CHARACTER', f, 'Cartoon characters, mascots, avatars, or virtual presenters are forbidden in v4.0.');
        }
      }
    }

    // 2. Motion graphics diversity check (prevent static slideshow-only compositions)
    const combinedSrc = walkFiles(projDir).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
    const usedEngines = MOTION_ENGINE_NAMES.filter((name) => combinedSrc.includes(name));
    const hasCustomSvgMotion = /<svg\b/.test(combinedSrc) && /(interpolate|spring)\s*\(/.test(combinedSrc);
    if (usedEngines.length < 2 && !hasCustomSvgMotion) {
      push(
        'error',
        'INSUFFICIENT_MOTION_DIVERSITY',
        mainTsx,
        `Project uses only ${usedEngines.length} motion engine(s) (${usedEngines.join(', ') || 'none'}). v4.0 requires >= 2 distinct genuine motion-graphics engines or animated SVG/3D motion.`
      );
    }

    // 3. Perceptual visual asset deduplication gate via asset_registry.py
    const regScript = path.join(REPO_ROOT, 'tools', 'scripts', 'asset_registry.py');
    if (fs.existsSync(regScript)) {
      try {
        execFileSync('python3', [regScript, '--audit', slug, '--json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
      } catch (err) {
        const stdout = String(err?.stdout || '');
        try {
          const parsed = JSON.parse(stdout);
          for (const iss of parsed.issues || []) {
            push('error', iss.type || 'ASSET_DUPLICATION', projDir, iss.message);
          }
        } catch {
          push('error', 'ASSET_AUDIT_FAILED', projDir, `Visual asset registry audit failed for ${slug}.`);
        }
      }
    }

    // 4. Strict Non-Musical Adaptive Sound Design Compliance Gate
    const soundPlanPath = path.join(projDir, 'soundDesign.json');
    const soundScript = path.join(REPO_ROOT, 'tools', 'scripts', 'sound_design.py');
    if (fs.existsSync(soundPlanPath) && fs.existsSync(soundScript)) {
      try {
        execFileSync('python3', [soundScript, '--audit', slug], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
      } catch (err) {
        const stdout = String(err?.stdout || '');
        try {
          const parsed = JSON.parse(stdout);
          for (const iss of parsed.issues || []) {
            push('error', iss.type || 'FORBIDDEN_MUSICAL_AUDIO', soundPlanPath, `${iss.role}: ${iss.message}`);
          }
        } catch {
          push('error', 'SOUND_COMPLIANCE_FAILED', soundPlanPath, `Non-musical sound compliance audit failed for ${slug}.`);
        }
      }
      // Also guard Main.tsx against accidentally importing quarantined musical/chime/chord/music SFX
      if (fs.existsSync(mainTsx)) {
        const mainSrc = fs.readFileSync(mainTsx, 'utf8');
        const forbiddenAudioRef = mainSrc.match(
          /\b(ui-chord|chime-bright|glass-chime|notify-ring|phone-notify|logo-silk-bloom|shimmer-cascade|bass-swell|ding\.wav|riser\.wav|short-riser\.wav|bgm|music)\b/i
        );
        if (forbiddenAudioRef) {
          push(
            'error',
            'FORBIDDEN_MUSICAL_AUDIO_REF',
            mainTsx,
            `Forbidden musical/tonal audio reference "${forbiddenAudioRef[0]}" detected. Use only verified non-musical assets from adaptive-library/catalog.json or silence.`
          );
        }
      }
    }
  }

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
const strictV4 = args.includes('--strict-v4');
const checkShared = args.includes('--shared') || checkAll;
const slugs = checkAll
  ? fs
      .readdirSync(projectsRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
  : args.filter((a) => !a.startsWith('--'));

if (slugs.length === 0 && !checkShared) {
  console.log('Usage: node scripts/lint-policy.mjs <slug> [--strict-v4] | --all | --shared');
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
  const issues = lintProject(slug, strictV4);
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
