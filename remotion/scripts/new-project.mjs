#!/usr/bin/env node
/**
 * CODERA Studio v4.0 — Intelligent Script-Driven Motion Graphics Project Scaffolder
 *
 * Scaffolds a clean zero-generated-text composition with:
 *  - Authentic website/app asset folders (`screenshots/`, `logos/`)
 *  - Minimal professional Cairo subtitles (`CoderaCaptions`)
 *  - Pure animated original CODERA logo closing (`SnappyStingOutro mode="logo-only"`)
 *  - v4.0 script analyzer (`tools/scripts/analyze_script.py`) & asset deduplication (`tools/scripts/asset_registry.py`) workflow
 *
 * Usage:
 *   node scripts/new-project.mjs <slug> --title="<وصف الفكرة للمشروع فقط>"
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REMOTION_ROOT = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const rawSlug = args.find((a) => !a.startsWith('--'));
if (!rawSlug) {
  console.log('Usage: node scripts/new-project.mjs <slug> [--title="<الموضوع>"]');
  process.exit(1);
}

const slug = rawSlug.startsWith('codera-') ? rawSlug : `codera-${rawSlug}`;
const titleArg = args.find((a) => a.startsWith('--title='));
const titleAr = titleArg ? titleArg.slice('--title='.length).replace(/^"|"$/g, '') : slug;

const pascal = slug
  .split(/[-_]+/)
  .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
  .join('');
const configConst = `${slug.toUpperCase().replace(/[^A-Z0-9]+/g, '_')}_CONFIG`;

const projDir = path.join(REMOTION_ROOT, 'src', 'projects', slug);
const scenesDir = path.join(projDir, 'scenes');
const inputDir = path.join(REMOTION_ROOT, 'public', 'inputs', slug);

if (fs.existsSync(projDir)) {
  console.error(`[new-project] Project already exists: ${projDir}`);
  process.exit(1);
}

fs.mkdirSync(scenesDir, { recursive: true });
fs.mkdirSync(path.join(inputDir, 'screenshots'), { recursive: true });
fs.mkdirSync(path.join(inputDir, 'logos'), { recursive: true });

fs.writeFileSync(
  path.join(projDir, 'storyboard.md'),
  `# Storyboard — ${titleAr} (\`${slug}\`)

- **Brand:** CODERA (untouched original logo, official turquoise/silver palette, authentic third-party UI colors preserved)
- **Creative Direction (v4.0):** Intelligent Script-Driven Motion Graphics & Cinematic Storytelling (Content-Adaptive)
- **Strict Text Rule:** ZERO generated on-screen text (no headlines, no text cards, no floating words, no CTA text). Only minimal white Cairo Medium/SemiBold (38–44px) synced voiceover subtitles + authentic text inside real screenshots/logos/code.
- **No Cartoon Characters:** Zero cartoon characters, mascots, avatars, virtual presenters, or branded human characters.
- **Format:** 1080×1920 (9:16), 60fps, H.264 + AAC, no background music unless explicitly requested
- **Closing:** Professional animation of the untouched original CODERA logo (\`SnappyStingOutro mode="logo-only"\`)

## Automated v4.0 Pre-Production & QC
1. Run \`python3 tools/scripts/analyze_script.py --slug ${slug} --file <script.txt>\` to generate \`storyboard.json\` & \`storyboard.md\`.
2. Capture authentic interfaces/logos via \`tools/scripts/capture_web_asset.py\`.
3. Build scenes with genuine motion graphics (\`AnimatedMapTimeline\`, \`ExplodedTechAssembly\`, \`KineticDataFlow\`, \`MorphingGeometryStage\`, \`RealisticWebShowcase\`, \`AnimatedCodeBlock\`).
4. Run \`npm --prefix remotion run assets:audit -- ${slug}\` and \`npm --prefix remotion run lint:policy -- ${slug} --strict-v4\` before exporting.

## Scene Plan
1. **00:00–00:02 — Animated Visual Hook:** Dynamic motion-graphics hook in the first 2 seconds (ZERO generated headlines)
2. **00:02–00:25 — Content-Adaptive Visual Beats (every 2–4s):** Diverse motion graphics + authentic demonstrations, zero recycled plates
3. **00:25–00:28 — Closing Logo Animation:** \`SnappyStingOutro mode="logo-only"\`
`,
  'utf8'
);

fs.writeFileSync(
  path.join(projDir, 'config.ts'),
  `import { STUDIO_DEFAULTS, secToFrames } from '../../shared';

export const ${configConst} = {
  slug: '${slug}',
  titleAr: '${titleAr.replace(/'/g, "\\'")}',
  fps: STUDIO_DEFAULTS.fps,
  width: STUDIO_DEFAULTS.width,
  height: STUDIO_DEFAULTS.height,
  scenes: {
    opening: secToFrames(5),
    outro: secToFrames(3),
  },
  totalDurationInFrames: secToFrames(8),
} as const;
`,
  'utf8'
);

fs.writeFileSync(
  path.join(projDir, 'captions.ts'),
  `import type { CaptionPhrase } from '../../shared';

export const ${configConst.replace(/_CONFIG$/, '_CAPTIONS')}: CaptionPhrase[] = [];
`,
  'utf8'
);

fs.writeFileSync(
  path.join(projDir, 'Main.tsx'),
  `import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import {
  CameraRig,
  CoderaCaptions,
  CoderaFonts,
  SnappyStingOutro,
  ThreeGlassStage,
  TopCornerSignature,
} from '../../shared';
import { ${configConst.replace(/_CONFIG$/, '_CAPTIONS')} } from './captions';
import { ${configConst} } from './config';

export const ${pascal}Main: React.FC = () => {
  const { scenes } = ${configConst};

  return (
    <AbsoluteFill dir="rtl" lang="ar">
      <CoderaFonts />

      {/* Replace with bespoke visual-first scenes & RealisticWebShowcase authentic captures (ZERO generated text) */}
      <Sequence from={0} durationInFrames={scenes.opening}>
        <CameraRig theme="dark">
          <ThreeGlassStage objectPreset="crystal-core" showShaderBackdrop />
        </CameraRig>
      </Sequence>

      <Sequence from={scenes.opening} durationInFrames={scenes.outro}>
        <SnappyStingOutro mode="logo-only" />
      </Sequence>

      <Sequence from={0} durationInFrames={scenes.opening}>
        <CoderaCaptions phrases={${configConst.replace(/_CONFIG$/, '_CAPTIONS')}} hideAfterFrame={scenes.opening - 10} />
      </Sequence>

      <TopCornerSignature outroStartFrame={scenes.opening} showLabel={false} />
    </AbsoluteFill>
  );
};
`,
  'utf8'
);

// Auto-register in Root.tsx
const rootPath = path.join(REMOTION_ROOT, 'src', 'Root.tsx');
let rootSrc = fs.readFileSync(rootPath, 'utf8');
const importLines = `import { ${configConst} } from './projects/${slug}/config';\nimport { ${pascal}Main } from './projects/${slug}/Main';\n`;
const compBlock = `      <Composition
        id={${configConst}.slug}
        component={${pascal}Main}
        durationInFrames={${configConst}.totalDurationInFrames}
        fps={${configConst}.fps}
        width={${configConst}.width}
        height={${configConst}.height}
      />\n`;

if (!rootSrc.includes(`./projects/${slug}/Main`)) {
  rootSrc = rootSrc.replace('export const RemotionRoot', `${importLines}\nexport const RemotionRoot`);
  rootSrc = rootSrc.replace('    </>', `${compBlock}    </>`);
  fs.writeFileSync(rootPath, rootSrc, 'utf8');
}

console.log(`[CODERA] Created visual-first project: src/projects/${slug}/`);
console.log(`[CODERA] Asset folders ready: public/inputs/${slug}/{screenshots,logos}/`);
console.log(`[CODERA] Registered composition "${slug}" in src/Root.tsx`);
