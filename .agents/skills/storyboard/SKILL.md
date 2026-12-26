---
name: storyboard
description: Analyze a technical topic or script and author a bespoke scene-by-scene visual storyboard tailored to CODERA's minimalist engineering style.
---

# `/storyboard` — CODERA Technical Storyboard Generator

## Rules
- Target **30–60 seconds** (`1080×1920`, `60fps`) unless requested otherwise.
- Follow the **CODERA Hybrid Motion Design** preset (Mixed-Media Editorial Collage, Cinematic Motion, 3D Glass/Metallic, UI/UX 3D Device Mockups, Kinetic Type, Technical Explainers), alternating dark/light scenes and avoiding repetitive layouts.
- Design a **powerful visual hook inside the first 1 second** (Frame 0 visual motion — zero blank intro) with meaningful visual beats every **1–3 seconds**.
- Do NOT include background music unless explicitly requested (use `coderaSfx` + voice-ducked SFX only).
- Match every scene's visual metaphor to its exact engineering meaning (never repeat the same template layout across scenes):
  - Data flow / APIs / microservices -> `ArchitectureDiagram`
  - Implementation / syntax -> `AnimatedCodeBlock`
  - CLI commands / DevOps / logs -> `AnimatedTerminal`
  - X vs Y choices -> `TechComparisonSplit`
  - Benchmarks / latency / impact -> `AnimatedStatCard`
  - Key steps -> `TechConceptCard`
- Always end with CODERA Outro + **`تابع كوديرا`**.

## Output
Write `remotion/src/projects/<slug>/storyboard.md` (or `hyperframes/projects/<slug>/storyboard.md`) specifying per scene: timestamps, duration in frames, exact Arabic copy + isolated English technical terms, visual component/animation, transition, and SFX cues.
