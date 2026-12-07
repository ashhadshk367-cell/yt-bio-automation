---
name: biology-scene-director
description: Plans 5-6 minute (16:9, 1920x1080, 30fps) 3D + 2.5D biology videos in modular 15-20s scenes with a 2-second hook, escalating stakes, and Three.js + 2.5D cutaway/HUD choreography.
---

# Biology Scene Director

Use this skill when planning or structuring a long-form (5-6 minute) biology explainer video in Remotion combining Three.js 3D scenes with 2.5D cutaways and HUD overlays.

## Target Video Specification

- **Aspect Ratio & Resolution**: `16:9`, `1920x1080`
- **Frame Rate**: `30fps`
- **Total Runtime**: `5-6 minutes` (`9,000-10,800` frames total)
- **Scene Granularity**: Modular `15-20s` scenes (`450-600` frames per scene, ~`15-24` scenes total)

## Narrative & Pacing Rules

1. **2-Second Hook (`frames 0-60`)**:
   - Start Scene 1 immediately in media res with a striking 3D visual + provocative biological question or threat.
   - Do not open with a slow logo, static title card, or generic "In this video..." intro.
2. **Escalating Stakes**:
   - **Act 1 (Hook & Baseline)**: Establish the biological system in healthy equilibrium and introduce the disruption.
   - **Act 2 (Mechanism & Escalation)**: Zoom into cellular/molecular mechanics; raise the stakes as feedback loops, pathogens, or failures compound.
   - **Act 3 (Climax & Resolution)**: Show the tipping point (immune response, repair pathway, or collapse) and conclude with a memorable synthesis.
3. **Scene Boundaries**:
   - Each scene must be self-contained (`15-20s`), own one clear visual beat, and align with a single narration segment in `manifest.json`.
   - Avoid cramming multiple unrelated mechanisms into one scene; split into sequential scenes instead.

## Visual Architecture (Three.js 3D + 2.5D Cutaways / HUD)

Combine depth and clarity by layering two visual planes:

- **Base Layer — Three.js 3D (`@remotion/three`)**:
  - Use procedural or instanced 3D geometry for membranes, organelles, proteins, bloodstreams, and cellular environments.
  - Choreograph smooth, purposeful camera moves (dolly-ins, orbital reveals, scale transitions from tissue → cell → molecule).
  - Use depth cues (rim lighting, subtle fog, depth of field or scale parallax) so foreground subjects separate cleanly from background clutter.
- **Overlay Layer — 2.5D Cutaways & HUD**:
  - Use 2.5D cross-section callouts, animated leader lines, and schematic mini-diagrams when 3D geometry alone obscures internal state.
  - Add clean, restrained HUD telemetry: scale bars (`10 µm`, `5 nm`), process counters, concentration/ATP/pH meters, and concise keyword labels.
  - Keep HUD elements within `1920x1080` safe margins (`>= 64px` from edges) and never obscure the primary 3D focal point.

## Scene Plan Output Format

When directing a video, produce a structured scene-by-scene blueprint before writing scene code:

| Field | Requirement |
| --- | --- |
| `sceneId` | Sequential ID (e.g., `scene-01-hook`, `scene-02-membrane`) |
| `targetDurationSec` | `15-20` seconds (Scene 1 includes the `0-2s` hook beat) |
| `narrativeBeat` | Hook / Escalation / Mechanism / Climax / Resolution |
| `threeDStage` | Models/meshes, lighting mood, and camera trajectory |
| `hudAndCutaways` | 2.5D diagrams, callouts, scale bar, or telemetry widgets |
| `narrationScript` | Spoken script timed for ~130-150 WPM (~35-50 words per 15-20s scene) |
| `audioCues` | Ambient bed mood and key SFX hit points |
