#!/usr/bin/env node
/**
 * CODERA Studio — Fast QA Still Exporter + Social Media Safe-Zone Overlay
 *
 * Usage:
 *   node scripts/fast-qa-stills.mjs <composition-id> <output-dir> <f1,f2,f3,...> [--scale=0.65] [--safezones]
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import { cleanupTempPath, createIsolatedPublicDir, detectBrowser } from './browser-detect.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REMOTION_ROOT = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const positional = args.filter((a) => !a.startsWith('--'));
const [compId, outDirRaw, framesRaw] = positional;

if (!compId || !outDirRaw || !framesRaw || args.includes('--help')) {
  console.log(
    'Usage: node scripts/fast-qa-stills.mjs <composition-id> <output-dir> <f1,f2,...> [--scale=0.65] [--safezones]'
  );
  process.exit(compId ? 0 : 1);
}

const scaleArg = args.find((a) => a.startsWith('--scale='));
const scale = scaleArg ? Math.max(0.25, Math.min(2, Number(scaleArg.slice('--scale='.length)) || 0.7)) : 0.7;
const emitSafeZones = args.includes('--safezones');

const outDir = path.resolve(outDirRaw);
fs.mkdirSync(outDir, { recursive: true });

const frames = framesRaw
  .split(',')
  .map((s) => Number(s.trim()))
  .filter((n) => Number.isFinite(n) && n >= 0);

function renderSafeZoneOverlay(srcImg, destImg, width, height, imgScale) {
  const s = (v) => Math.max(1, Math.round(v * imgScale));
  const w = Math.round(width * imgScale);
  const h = Math.round(height * imgScale);
  const topDead = s(140);
  const bottomInset = s(360);
  const bottomY = Math.max(0, h - bottomInset);
  const sideBtnW = s(150);
  const rightX = Math.max(0, w - sideBtnW);
  const btnTop = s(760);
  const btnH = Math.max(1, bottomY - btnTop);

  const filters = [
    `drawbox=x=0:y=0:w=${w}:h=${topDead}:color=0xEF4444@0.22:t=fill`,
    `drawbox=x=0:y=${topDead}:w=${w}:h=2:color=0x3CDEDE@0.85:t=fill`,
    `drawbox=x=0:y=${bottomY}:w=${w}:h=${bottomInset}:color=0xEF4444@0.26:t=fill`,
    `drawbox=x=0:y=${bottomY}:w=${w}:h=2:color=0xEF4444@0.85:t=fill`,
    `drawbox=x=0:y=${btnTop}:w=${sideBtnW}:h=${btnH}:color=0xF59E0B@0.22:t=fill`,
    `drawbox=x=${rightX}:y=${btnTop}:w=${sideBtnW}:h=${btnH}:color=0xF59E0B@0.22:t=fill`,
  ];

  execFileSync('ffmpeg', ['-y', '-i', srcImg, '-vf', filters.join(','), '-q:v', '2', destImg], {
    stdio: 'pipe',
  });
}

const { browserExecutable, chromeMode } = detectBrowser();
const { publicDir } = createIsolatedPublicDir(REMOTION_ROOT, compId);
let serveUrl = null;
let browser = null;

try {
  console.log(`[CODERA QA] Bundling "${compId}"...`);
  serveUrl = await bundle({
    entryPoint: path.join(REMOTION_ROOT, 'src', 'index.ts'),
    publicDir,
  });

  browser = await openBrowser('chrome', {
    ...(browserExecutable ? { browserExecutable, chromeMode } : {}),
  });

  const composition = await selectComposition({
    serveUrl,
    id: compId,
    puppeteerInstance: browser,
  });

  for (const frame of frames) {
    const clamped = Math.min(composition.durationInFrames - 1, Math.max(0, Math.round(frame)));
    const padded = String(clamped).padStart(4, '0');
    const outImg = path.join(outDir, `f${padded}.jpg`);
    await renderStill({
      composition,
      serveUrl,
      frame: clamped,
      output: outImg,
      imageFormat: 'jpeg',
      jpegQuality: 92,
      scale,
      puppeteerInstance: browser,
    });
    console.log(`  [QA Still] Rendered ${path.basename(outImg)}`);

    if (emitSafeZones) {
      const szImg = path.join(outDir, `f${padded}-safezones.jpg`);
      try {
        renderSafeZoneOverlay(outImg, szImg, composition.width, composition.height, scale);
      } catch (err) {
        console.warn(`  [QA Safezone Warning] FFmpeg overlay skipped: ${err.message}`);
      }
    }
  }
  console.log(`[CODERA QA] Finished ${frames.length} stills -> ${outDir}`);
} finally {
  if (browser) await browser.close({ silent: true });
  cleanupTempPath(serveUrl);
  cleanupTempPath(publicDir);
}
