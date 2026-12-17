import React from 'react';
import { Composition } from 'remotion';
import { CODERA_API_DEMO_CONFIG } from './projects/codera-api-demo/config';
import { CoderaApiDemoCover, CoderaApiDemoMain } from './projects/codera-api-demo/Main';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={CODERA_API_DEMO_CONFIG.slug}
        component={CoderaApiDemoMain}
        durationInFrames={CODERA_API_DEMO_CONFIG.totalDurationInFrames}
        fps={CODERA_API_DEMO_CONFIG.fps}
        width={CODERA_API_DEMO_CONFIG.width}
        height={CODERA_API_DEMO_CONFIG.height}
      />
      <Composition
        id={CODERA_API_DEMO_CONFIG.coverSlug}
        component={CoderaApiDemoCover}
        durationInFrames={1}
        fps={CODERA_API_DEMO_CONFIG.fps}
        width={CODERA_API_DEMO_CONFIG.width}
        height={CODERA_API_DEMO_CONFIG.height}
      />
    </>
  );
};
