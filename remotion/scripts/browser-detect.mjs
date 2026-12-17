import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/**
 * CODERA Studio — Portable Browser Discovery & Isolated Project Staging
 * Discovers system Chrome / Edge / Brave or cached headless-shell automatically
 * and stages isolated single-project bundles so rendering stays fast.
 */

const VARIANT_SUFFIXES = ['-captions', '-preview', '-cover', '-vertical', '-test', '-draft'];

function findCachedHeadlessShells() {
  const results = [];
  const bases = [
    path.join(os.homedir(), '.cache', 'hyperframes', 'chrome', 'chrome-headless-shell'),
    path.join(os.homedir(), '.cache', 'remotion', 'chrome-headless-shell'),
  ];
  for (const base of bases) {
    if (!fs.existsSync(base)) continue;
    try {
      const entries = fs
        .readdirSync(base, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
        .sort()
        .reverse();
      for (const verDir of entries) {
        const candidates =
          process.platform === 'win32'
            ? [path.join(base, verDir, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe')]
            : process.platform === 'darwin'
              ? [
                  path.join(base, verDir, 'chrome-headless-shell-mac-arm64', 'chrome-headless-shell'),
                  path.join(base, verDir, 'chrome-headless-shell-mac-x64', 'chrome-headless-shell'),
                ]
              : [path.join(base, verDir, 'chrome-headless-shell-linux64', 'chrome-headless-shell')];
        for (const exe of candidates) {
          if (fs.existsSync(exe)) results.push(exe);
        }
      }
    } catch {
      // Ignore inaccessible cache dirs
    }
  }
  return results;
}

function getSystemBrowserCandidates() {
  if (process.platform === 'win32') {
    const programFiles = process.env.PROGRAMFILES || 'C:\\Program Files';
    const programFilesX86 = process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)';
    const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
    return [
      path.join(programFiles, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(programFilesX86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(localAppData, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(programFiles, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe'),
      path.join(programFiles, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(programFilesX86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    ];
  }
  if (process.platform === 'darwin') {
    return [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
    ];
  }
  return ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
}

export function getBrowserCandidates() {
  const envPath = (process.env.CODERA_CHROME_PATH || process.env.STUDIO_CHROME_PATH)?.trim();
  return [
    ...(envPath ? [envPath] : []),
    ...findCachedHeadlessShells(),
    ...getSystemBrowserCandidates(),
  ];
}

export function detectBrowser() {
  const candidates = getBrowserCandidates();
  const browserExecutable = candidates.find((p) => fs.existsSync(p)) ?? null;
  const chromeMode = browserExecutable?.includes('headless-shell')
    ? 'headless-shell'
    : 'chrome-for-testing';
  return { browserExecutable, chromeMode };
}

export function resolveInputSlug(remotionRoot, slug, explicitInputSlug) {
  const inputsRoot = path.join(remotionRoot, 'public', 'inputs');
  if (explicitInputSlug && fs.existsSync(path.join(inputsRoot, explicitInputSlug))) {
    return explicitInputSlug;
  }
  if (fs.existsSync(path.join(inputsRoot, slug))) {
    return slug;
  }
  for (const suffix of VARIANT_SUFFIXES) {
    if (slug.endsWith(suffix)) {
      const baseSlug = slug.slice(0, -suffix.length);
      if (fs.existsSync(path.join(inputsRoot, baseSlug))) return baseSlug;
    }
  }
  return null;
}

function linkDir(target, linkPath) {
  const type = process.platform === 'win32' ? 'junction' : 'dir';
  fs.symlinkSync(target, linkPath, type);
}

/**
 * Stages a zero-copy isolated public directory containing shared brand/fonts/sfx + only the active project's inputs.
 */
export function createIsolatedPublicDir(remotionRoot, slug, explicitInputSlug) {
  const publicRoot = path.join(remotionRoot, 'public');
  const tempPublic = fs.mkdtempSync(path.join(os.tmpdir(), `codera-pub-${slug}-`));

  for (const sub of ['brand', 'fonts', 'shared', 'sfx']) {
    const src = path.join(publicRoot, sub);
    if (fs.existsSync(src)) {
      linkDir(src, path.join(tempPublic, sub));
    }
  }

  const resolvedInput = resolveInputSlug(remotionRoot, slug, explicitInputSlug);
  if (resolvedInput) {
    const inputsDest = path.join(tempPublic, 'inputs');
    fs.mkdirSync(inputsDest, { recursive: true });
    linkDir(path.join(publicRoot, 'inputs', resolvedInput), path.join(inputsDest, resolvedInput));
  }

  return { publicDir: tempPublic, resolvedInputSlug: resolvedInput };
}

export function cleanupTempPath(targetPath) {
  if (!targetPath) return;
  try {
    fs.rmSync(targetPath, { recursive: true, force: true });
  } catch {
    // Ignore cleanup race on Windows file handles
  }
}
