#!/usr/bin/env node
/**
 * CODERA Studio — New Technical Video Project Scaffolder
 *
 * Usage:
 *   node scripts/new-project.mjs <slug> --title="<العنوان بالعربي>" [--topic="API"]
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
  console.log('Usage: node scripts/new-project.mjs <slug> --title="<العنوان>" [--topic="BACKEND"]');
  process.exit(1);
}

const slug = rawSlug.startsWith('codera-') ? rawSlug : `codera-${rawSlug}`;
const titleArg = args.find((a) => a.startsWith('--title='));
const topicArg = args.find((a) => a.startsWith('--topic='));
const titleAr = titleArg ? titleArg.slice('--title='.length).replace(/^"|"$/g, '') : slug;
const topicEn = topicArg ? topicArg.slice('--topic='.length).replace(/^"|"$/g, '') : 'SOFTWARE ENGINEERING';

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
fs.mkdirSync(inputDir, { recursive: true });

fs.writeFileSync(
  path.join(projDir, 'storyboard.md'),
  `- **Brand:** CODERA\n- **Preset:** Premium Hybrid Motion Design\n- **Format:** 1080×1920 (9:16), 60fps\n- **Closing CTA:** تابع كوديرا\n\n## Scene Plan\n\n1. **00:00–00:04 — Hook:** Opening technical hook + kinetic headline\n2. **00:04–00:20 — Visual Explanation:** Editorial Collage / 3D / UI Mockup / Diagram\n3. **00:20–00:30 — Takeaway & Outro:** Practical takeaway + CODERA Outro ("تابع كوديرا")\n`,
  'utf8'
);

fs.writeFileSync(
  path.join(projDir, 'config.ts'),
  `import { STUDIO_DEFAULTS, secToFrames } from '../../shared';

export const ${configConst} = {
  slug: '${slug}',
  titleAr: '${titleAr.replace(/'/g, "\\'")}',
  topicEn: '${topicEn.replace(/'/g, "\\'")}',
  fps: STUDIO_DEFAULTS.fps,
  width: STUDIO_DEFAULTS.width,
  height: STUDIO_DEFAULTS.height,
  scenes: {
    hook: secToFrames(5),
    outro: secToFrames(3),
  },
  totalDurationInFrames: secToFrames(8),
} as const;
`,
  'utf8'
);

fs.writeFileSync(
  path.join(projDir, 'Main.tsx'),
  `import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import {
  CameraRig,
  CoderaFonts,
  CoderaHookCard,
  SnappyStingOutro,
  TopCornerSignature,
} from '../../shared';
import { ${configConst} } from './config';

export const ${pascal}Main: React.FC = () => {
  const { scenes } = ${configConst};

  return (
    <AbsoluteFill dir="rtl" lang="ar">
      <CoderaFonts />

      <Sequence from={0} durationInFrames={scenes.hook}>
        <CameraRig theme="dark">
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '0 80px' }}>
            <CoderaHookCard
              badge="${topicEn}"
              headline="${titleAr.replace(/"/g, '\\"')}"
              subtitle="شرح تقني عملي من فريق كوديرا"
            />
          </AbsoluteFill>
        </CameraRig>
      </Sequence>

      <Sequence from={scenes.hook} durationInFrames={scenes.outro}>
        <SnappyStingOutro mode="codera-cta" />
      </Sequence>

      <TopCornerSignature outroStartFrame={scenes.hook} />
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

console.log(`[CODERA] Created project: src/projects/${slug}/`);
console.log(`[CODERA] Registered composition "${slug}" in src/Root.tsx`);
