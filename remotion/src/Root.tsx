import React from 'react';
import { Composition } from 'remotion';
import { CODERA_API_DEMO_CONFIG } from './projects/codera-api-demo/config';
import { CoderaApiDemoCover, CoderaApiDemoMain } from './projects/codera-api-demo/Main';
import { CODERA_AI_WORKFLOW_CONFIG } from './projects/codera-ai-workflow/config';
import { CoderaAiWorkflowCover, CoderaAiWorkflowMain } from './projects/codera-ai-workflow/Main';
import { CODERA_AI_FUTURE_JOBS_CONFIG } from './projects/codera-ai-future-jobs/config';
import { CoderaAiFutureJobsCover, CoderaAiFutureJobsMain } from './projects/codera-ai-future-jobs/Main';
import { CODERA_ANTIGRAVITY_MOBILE_CONFIG } from './projects/codera-antigravity-mobile/config';
import {
  CoderaAntigravityMobileCover,
  CoderaAntigravityMobileMain,
} from './projects/codera-antigravity-mobile/Main';
import { CODERA_ANTIGRAVITY_TOOLS_CONFIG } from './projects/codera-antigravity-tools/config';
import {
  CoderaAntigravityToolsCover,
  CoderaAntigravityToolsMain,
} from './projects/codera-antigravity-tools/Main';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={CODERA_ANTIGRAVITY_TOOLS_CONFIG.slug}
        component={CoderaAntigravityToolsMain}
        durationInFrames={CODERA_ANTIGRAVITY_TOOLS_CONFIG.totalDurationInFrames}
        fps={CODERA_ANTIGRAVITY_TOOLS_CONFIG.fps}
        width={CODERA_ANTIGRAVITY_TOOLS_CONFIG.width}
        height={CODERA_ANTIGRAVITY_TOOLS_CONFIG.height}
      />
      <Composition
        id={CODERA_ANTIGRAVITY_TOOLS_CONFIG.coverSlug}
        component={CoderaAntigravityToolsCover}
        durationInFrames={1}
        fps={CODERA_ANTIGRAVITY_TOOLS_CONFIG.fps}
        width={CODERA_ANTIGRAVITY_TOOLS_CONFIG.width}
        height={CODERA_ANTIGRAVITY_TOOLS_CONFIG.height}
      />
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
      <Composition
        id={CODERA_AI_WORKFLOW_CONFIG.slug}
        component={CoderaAiWorkflowMain}
        durationInFrames={CODERA_AI_WORKFLOW_CONFIG.totalDurationInFrames}
        fps={CODERA_AI_WORKFLOW_CONFIG.fps}
        width={CODERA_AI_WORKFLOW_CONFIG.width}
        height={CODERA_AI_WORKFLOW_CONFIG.height}
      />
      <Composition
        id={CODERA_AI_WORKFLOW_CONFIG.coverSlug}
        component={CoderaAiWorkflowCover}
        durationInFrames={1}
        fps={CODERA_AI_WORKFLOW_CONFIG.fps}
        width={CODERA_AI_WORKFLOW_CONFIG.width}
        height={CODERA_AI_WORKFLOW_CONFIG.height}
      />
      <Composition
        id={CODERA_AI_FUTURE_JOBS_CONFIG.slug}
        component={CoderaAiFutureJobsMain}
        durationInFrames={CODERA_AI_FUTURE_JOBS_CONFIG.totalDurationInFrames}
        fps={CODERA_AI_FUTURE_JOBS_CONFIG.fps}
        width={CODERA_AI_FUTURE_JOBS_CONFIG.width}
        height={CODERA_AI_FUTURE_JOBS_CONFIG.height}
      />
      <Composition
        id={CODERA_AI_FUTURE_JOBS_CONFIG.coverSlug}
        component={CoderaAiFutureJobsCover}
        durationInFrames={1}
        fps={CODERA_AI_FUTURE_JOBS_CONFIG.fps}
        width={CODERA_AI_FUTURE_JOBS_CONFIG.width}
        height={CODERA_AI_FUTURE_JOBS_CONFIG.height}
      />
      <Composition
        id={CODERA_ANTIGRAVITY_MOBILE_CONFIG.slug}
        component={CoderaAntigravityMobileMain}
        durationInFrames={CODERA_ANTIGRAVITY_MOBILE_CONFIG.totalDurationInFrames}
        fps={CODERA_ANTIGRAVITY_MOBILE_CONFIG.fps}
        width={CODERA_ANTIGRAVITY_MOBILE_CONFIG.width}
        height={CODERA_ANTIGRAVITY_MOBILE_CONFIG.height}
      />
      <Composition
        id={CODERA_ANTIGRAVITY_MOBILE_CONFIG.coverSlug}
        component={CoderaAntigravityMobileCover}
        durationInFrames={1}
        fps={CODERA_ANTIGRAVITY_MOBILE_CONFIG.fps}
        width={CODERA_ANTIGRAVITY_MOBILE_CONFIG.width}
        height={CODERA_ANTIGRAVITY_MOBILE_CONFIG.height}
      />
    </>
  );
};
