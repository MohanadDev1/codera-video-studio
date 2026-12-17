#!/usr/bin/env node
/**
 * CODERA Studio — Local Tool Runner (`tsc`, `remotion`)
 * Usage:
 *   node scripts/run-tool.mjs tsc --noEmit
 *   node scripts/run-tool.mjs remotion studio src/index.ts
 */
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REMOTION_ROOT = path.resolve(__dirname, '..');

const [toolName, ...toolArgs] = process.argv.slice(2);
if (!toolName) {
  console.error('Usage: node scripts/run-tool.mjs <tsc|remotion> [args...]');
  process.exit(1);
}

const TOOL_SCRIPTS = {
  tsc: path.join(REMOTION_ROOT, 'node_modules', 'typescript', 'bin', 'tsc'),
  remotion: path.join(REMOTION_ROOT, 'node_modules', '@remotion', 'cli', 'remotion-cli.js'),
};

const scriptPath = TOOL_SCRIPTS[toolName];
if (!scriptPath) {
  console.error(`[run-tool] Unknown tool: ${toolName}`);
  process.exit(1);
}

const child = spawn(process.execPath, [scriptPath, ...toolArgs], {
  cwd: REMOTION_ROOT,
  env: process.env,
  stdio: 'inherit',
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});

child.on('error', (err) => {
  console.error(`[run-tool] Failed to start ${toolName}:`, err);
  process.exit(1);
});
