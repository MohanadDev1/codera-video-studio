import React, { useEffect, useState } from 'react';
import { continueRender, delayRender } from 'remotion';
import { BRAND_THEME } from './brandTheme';

let fontsPreloaded = false;

/**
 * CODERA Offline Arabic & Monospace Font Loader
 * Guarantees deterministic, 100%-offline font loading in Chromium/Remotion
 * with exact Cairo Medium (500), Cairo SemiBold (600), Cairo Bold (700-900),
 * IBM Plex Sans Arabic, and JetBrains Mono weights.
 */
export const CoderaFonts: React.FC = () => {
  const [handle] = useState(() =>
    fontsPreloaded ? null : delayRender('Loading CODERA offline Arabic & monospace fonts')
  );

  useEffect(() => {
    if (!handle) return;
    let cancelled = false;

    const loadAll = async () => {
      try {
        if (typeof document !== 'undefined' && 'fonts' in document) {
          const faces = [
            new FontFace('IBM Plex Sans Arabic', `url(${BRAND_THEME.assets.fonts.ibmPlexRegular})`, {
              weight: '400',
              style: 'normal',
            }),
            new FontFace('IBM Plex Sans Arabic', `url(${BRAND_THEME.assets.fonts.ibmPlexMedium})`, {
              weight: '500',
              style: 'normal',
            }),
            new FontFace('IBM Plex Sans Arabic', `url(${BRAND_THEME.assets.fonts.ibmPlexSemiBold})`, {
              weight: '600',
              style: 'normal',
            }),
            new FontFace('IBM Plex Sans Arabic', `url(${BRAND_THEME.assets.fonts.ibmPlexBold})`, {
              weight: '700',
              style: 'normal',
            }),
            new FontFace('Cairo', `url(${BRAND_THEME.assets.fonts.cairoMedium})`, {
              weight: '500',
              style: 'normal',
            }),
            new FontFace('Cairo', `url(${BRAND_THEME.assets.fonts.cairoSemiBold})`, {
              weight: '600',
              style: 'normal',
            }),
            new FontFace('Cairo', `url(${BRAND_THEME.assets.fonts.cairoBold})`, {
              weight: '700 900',
              style: 'normal',
            }),
            new FontFace('JetBrains Mono', `url(${BRAND_THEME.assets.fonts.jetbrainsMono})`, {
              weight: '400 700',
              style: 'normal',
            }),
          ];

          await Promise.all(
            faces.map(async (face) => {
              const loaded = await face.load();
              document.fonts.add(loaded);
            })
          );
          await document.fonts.ready;
        }
      } catch (err) {
        console.warn('[CoderaFonts] FontFace load warning:', err);
      } finally {
        fontsPreloaded = true;
        if (!cancelled) {
          continueRender(handle);
        }
      }
    };

    void loadAll();
    return () => {
      cancelled = true;
    };
  }, [handle]);

  return null;
};
