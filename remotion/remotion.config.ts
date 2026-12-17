import os from 'node:os';
import { Config } from '@remotion/cli/config';
import { detectBrowser } from './scripts/browser-detect.mjs';

/**
 * CODERA Studio — Remotion 4 Production Configuration
 * Default spec: 1080×1920 (9:16), 30fps, H.264 yuv420p, AAC audio.
 */
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(94);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
Config.setOverwriteOutput(true);
Config.setConcurrency(Math.max(2, Math.min(6, Math.floor(os.cpus().length / 2))));
Config.setChromiumOpenGlRenderer('angle');

const { browserExecutable, chromeMode } = detectBrowser();
if (browserExecutable) {
  Config.setBrowserExecutable(browserExecutable);
  Config.setChromeMode(chromeMode);
}
