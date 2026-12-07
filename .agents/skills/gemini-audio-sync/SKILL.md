---
name: gemini-audio-sync
description: Loads GEMINI_API_KEY from .env, generates per-scene narration audio, builds manifest.json with 30fps durationInFrames, and handles clean ambient/SFX mixing.
---

# Gemini Audio Sync

Use this skill when generating voiceover narration with the Gemini API, synchronizing scene durations to `30fps` via `manifest.json`, and mixing ambient/SFX tracks for Remotion.

## Security & Environment Rules

- **Never hardcode API keys** in scripts, Remotion components, workflows, or `manifest.json`.
- Always load `GEMINI_API_KEY` from `.env` at runtime (e.g., via `dotenv/config` in Node/TS or `python-dotenv` in Python) or from CI environment secrets.
- Verify `.env` is listed in `.gitignore` before committing anything.
- Fail fast with a clear error message if `process.env.GEMINI_API_KEY` is missing or empty.

## Per-Scene Narration Workflow

1. **One Audio File Per Scene**:
   - Generate narration independently for each `sceneId` from the scene plan (e.g., `public/audio/narration/scene-01-hook.wav` or `.mp3`).
   - Keep tone consistent across scenes (steady pacing, clear scientific pronunciation, no abrupt volume jumps).
   - Support regenerating a single scene's audio without re-calling the API for unchanged scenes (skip if script hash matches, unless `--force` is passed).
2. **Exact Duration Measurement & `manifest.json`**:
   - Inspect each generated audio file's exact duration in seconds (using `ffprobe`, `mediabunny`, or WAV/MP3 header parsing — never guess from word count).
   - Calculate frame counts strictly at `30fps`:
     - `durationInFrames = Math.ceil((durationSec + tailPaddingSec) * 30)` (use a small, consistent tail padding such as `0.3s-0.5s` so scenes breathe cleanly).
   - Write a deterministic `manifest.json` (e.g., `src/data/manifest.json` or `public/audio/manifest.json`) containing:
     - `fps`: `30`
     - `totalDurationInFrames`: sum of all scene `durationInFrames`
     - `scenes`: array of `{ sceneId, audioPath, durationSec, durationInFrames, startFrame, scriptHash }`
   - Remotion compositions must read `durationInFrames` from `manifest.json` so visual animations and audio never drift out of sync.

## Ambient & SFX Mixing

- **Gain Staging & Ducking**:
  - Keep narration as the primary foreground signal (clear, unclipped, centered).
  - Bed ambient audio low (typically `-22 dB` to `-28 dB` relative to narration, or ducked under speech) so it adds atmosphere without competing with voiceover.
  - Place SFX (membrane pops, molecular snaps, HUD ticks, dramatic swells) at specific frame offsets tied to visual cues, keeping peaks below `-1 dBTP` to prevent clipping when summed.
- **Format Consistency**:
  - Standardize sample rate (e.g., `48000 Hz` or `44100 Hz`) across narration, ambient, and SFX assets so Remotion/FFmpeg concatenation and mixing stay clean and artifact-free.
