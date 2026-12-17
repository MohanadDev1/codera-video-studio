---
name: storyboard
description: Analyze a technical topic or script and author a bespoke scene-by-scene visual storyboard tailored to CODERA's minimalist engineering style.
---

# `/storyboard` — CODERA Technical Storyboard Generator

## Rules
- Target **30–60 seconds** (`1080×1920`, `30fps`) unless requested otherwise.
- Design a **strong hook inside the first 3 seconds** (Frame 0 visual motion — zero blank intro).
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
