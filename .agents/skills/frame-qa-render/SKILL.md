---
name: frame-qa-render
description: Renders check frames per scene before full video renders to catch layout/mesh/black-frame bugs, keeps rendering modular per scene, and prepares GitHub Actions workflows for cloud builds.
---

# Frame QA & Modular Render

Use this skill when validating 3D/2.5D Remotion scenes visually before committing to a full render, structuring modular per-scene renders, and setting up GitHub Actions cloud rendering workflows.

## 1. Pre-Render Check Frames (QA Gate)

Never launch a full 5-6 minute render without running a check-frame pass first:

1. **Sample Key Frames Per Scene**:
   - For every scene in `manifest.json`, render representative stills (using `npx remotion still` or `renderStill()`):
     - **Entry frame** (e.g., `start + 15%` of scene) — confirms meshes, textures, and HUD mounted cleanly.
     - **Midpoint frame** (`50%`) — verifies peak action, camera framing, and 2.5D cutaway alignment.
     - **Exit frame** (`85%`) — checks transition state and label legibility.
   - Save check frames to a dedicated QA output folder (e.g., `out/qa/<sceneId>/`) that is gitignored.
2. **Visual Inspection Checklist**:
   - **No black/blank frames**: Verify Three.js `<ThreeCanvas>` / WebGL context initialized and lit properly (no unlit scenes or missing camera).
   - **Mesh & Geometry integrity**: Check for missing textures, inverted normals, Z-fighting, or camera clipping through meshes.
   - **2.5D & HUD layout**: Confirm text doesn't clip at `1920x1080` edges, leader lines point to the right 3D targets, and overlays don't overlap each other.

## 2. Modular Per-Scene Rendering

- Register each scene as its own addressable composition or render target (using `durationInFrames` from `manifest.json`), alongside the master composition.
- Render scenes individually to `out/scenes/<sceneId>.mp4` (H.264 / `yuv420p`, `1920x1080`, `30fps`) so a single visual fix only requires re-rendering that one scene.
- Concatenate verified scene clips (or render the master composition once all scenes pass QA) into the final deliverable (`out/final.mp4`), verifying audio-video sync across scene boundaries.

## 3. GitHub Actions Cloud Builds

Prepare `.github/workflows/` workflows for reproducible cloud rendering:

- **Two-Stage / Matrix Pipeline**:
  1. **QA Job**: Installs dependencies, runs typecheck/lint, and renders check frames for modified or all scenes, uploading `out/qa/` as a workflow artifact for fast inspection.
  2. **Modular Render Matrix**: Fans out per-scene `remotion render` jobs in parallel across runners (`strategy.matrix.scene`), uploading each `out/scenes/<sceneId>.mp4` artifact.
  3. **Assemble Job**: Downloads scene artifacts and concatenates them into the final video artifact.
- **Performance & Secrets Hygiene**:
  - Cache `node_modules` and Remotion/Chromium browser binaries.
  - Configure Chromium/WebGL flags appropriate for headless Linux runners (e.g., `--gl=angle` / SwiftShader or GPU runner configuration as needed for Three.js).
  - Store any required API keys (such as `GEMINI_API_KEY`) in GitHub Actions Secrets — never in workflow YAML or repository files.
