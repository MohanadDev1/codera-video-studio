#!/usr/bin/env node
/**
 * CODERA Studio — Broadcast MP4 Exporter (1080×1920, 30fps, H.264 yuv420p, AAC 192k, +faststart)
 *
 * Usage:
 *   node scripts/export-video.mjs <composition-id> [--out=<path>] [--crf=18] [--concurrency=4] [--still=<frame>]
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { cleanupTempPath, createIsolatedPublicDir, detectBrowser } from './browser-detect.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REMOTION_ROOT = path.resolve(__dirname, '..');
const WORKSPACE_ROOT = path.resolve(REMOTION_ROOT, '..');

const args = process.argv.slice(2);
const positional = args.filter((a) => !a.startsWith('--'));
const compId = positional[0];

if (!compId || args.includes('--help') || args.includes('-h')) {
  console.log(
    'Usage: node scripts/export-video.mjs <composition-id> [--out=<path>] [--crf=18] [--concurrency=4] [--still=<frame>]'
  );
  process.exit(compId ? 0 : 1);
}

const outArg = args.find((a) => a.startsWith('--out='));
const crfArg = args.find((a) => a.startsWith('--crf='));
const concArg = args.find((a) => a.startsWith('--concurrency='));
const stillArg = args.find((a) => a.startsWith('--still='));

const crf = crfArg ? Math.max(12, Math.min(28, Number(crfArg.slice('--crf='.length)) || 18)) : 18;
const concurrency = concArg
  ? Math.max(1, Number(concArg.slice('--concurrency='.length)) || 2)
  : Math.max(2, Math.min(6, Math.floor(os.cpus().length / 2)));
const stillFrame = stillArg ? Number(stillArg.slice('--still='.length)) : null;

const rendersDir = path.join(WORKSPACE_ROOT, 'renders');
fs.mkdirSync(rendersDir, { recursive: true });

const finalOutput = outArg
  ? path.resolve(outArg.slice('--out='.length))
  : path.join(rendersDir, stillFrame !== null ? `${compId}.png` : `${compId}.mp4`);
fs.mkdirSync(path.dirname(finalOutput), { recursive: true });

const { browserExecutable, chromeMode } = detectBrowser();
const { publicDir } = createIsolatedPublicDir(REMOTION_ROOT, compId);
let serveUrl = null;
const rawMp4 = path.join(os.tmpdir(), `codera-raw-${compId}-${Date.now()}.mp4`);

try {
  console.log(`[CODERA Export] Bundling "${compId}"...`);
  if (browserExecutable) {
    console.log(`[CODERA Export] Browser: ${browserExecutable} (${chromeMode})`);
  }

  serveUrl = await bundle({
    entryPoint: path.join(REMOTION_ROOT, 'src', 'index.ts'),
    publicDir,
  });

  const composition = await selectComposition({
    serveUrl,
    id: compId,
    ...(browserExecutable ? { browserExecutable, chromeMode } : {}),
  });

  if (stillFrame !== null && Number.isFinite(stillFrame)) {
    console.log(`[CODERA Export] Rendering still frame ${stillFrame} -> ${finalOutput}`);
    await renderStill({
      composition,
      serveUrl,
      frame: stillFrame,
      output: finalOutput,
      imageFormat: finalOutput.endsWith('.jpg') || finalOutput.endsWith('.jpeg') ? 'jpeg' : 'png',
      ...(browserExecutable ? { browserExecutable, chromeMode } : {}),
    });
    console.log(`[CODERA Export] Done: ${finalOutput}`);
    process.exit(0);
  }

  const totalFrames = composition.durationInFrames;
  let lastLoggedPct = -10;
  console.log(
    `[CODERA Export] Rendering ${composition.width}x${composition.height} @ ${composition.fps}fps (${totalFrames} frames, CRF ${crf}, concurrency ${concurrency})...`
  );

  await renderMedia({
    composition,
    serveUrl,
    codec: 'h264',
    crf,
    pixelFormat: 'yuv420p',
    colorSpace: 'bt709',
    imageFormat: 'jpeg',
    jpegQuality: 94,
    audioCodec: 'aac',
    audioBitrate: '192k',
    outputLocation: rawMp4,
    concurrency,
    ...(browserExecutable ? { browserExecutable, chromeMode } : {}),
    onProgress: ({ renderedFrames, progress }) => {
      const pct = Math.floor(progress * 100);
      if (pct >= lastLoggedPct + 10 || renderedFrames === totalFrames) {
        lastLoggedPct = pct;
        console.log(`  [Render] Frame ${renderedFrames} / ${totalFrames} (${pct}%)`);
      }
    },
  });

  // Finalize broadcast MP4 with BT.709 color tagging & +faststart moov atom
  console.log('[CODERA Export] Finalizing MP4 (+faststart, bt709)...');
  try {
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-i',
        rawMp4,
        '-c:v',
        'copy',
        '-c:a',
        'copy',
        '-movflags',
        '+faststart',
        finalOutput,
      ],
      { stdio: 'pipe' }
    );
  } catch {
    fs.copyFileSync(rawMp4, finalOutput);
  }

  const sizeMb = (fs.statSync(finalOutput).size / (1024 * 1024)).toFixed(2);
  console.log(`[CODERA Export] SUCCESS -> ${finalOutput} (${sizeMb} MB)`);
} finally {
  cleanupTempPath(rawMp4);
  cleanupTempPath(serveUrl);
  cleanupTempPath(publicDir);
}
