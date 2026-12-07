#!/usr/bin/env node
/**
 * Standalone Scene 1 generator & renderer:
 * 1. Loads GEMINI_API_KEY from .env (or process.env in CI)
 * 2. Generates Scene 1 narration script & TTS audio via Gemini API
 * 3. Measures exact audio duration and updates remotion-project/src/data/manifest.json (30fps)
 * 4. Renders Scene1Hook to remotion-project/out/scene-01-hook.mp4 via Remotion CLI
 */

import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const REMOTION_DIR = path.join(ROOT_DIR, 'remotion-project');
const MANIFEST_PATH = path.join(REMOTION_DIR, 'src', 'data', 'manifest.json');
const AUDIO_REL_PATH = 'audio/narration/scene-01-hook.wav';
const AUDIO_OUT_PATH = path.join(REMOTION_DIR, 'public', AUDIO_REL_PATH);
const VIDEO_OUT_PATH = path.join(REMOTION_DIR, 'out', 'scene-01-hook.mp4');

const FPS = 30;
const TAIL_PADDING_SEC = 0.4;
const MIN_SCENE_FRAMES = 15 * FPS; // 450 frames (15s)

const args = new Set(process.argv.slice(2));
const SKIP_RENDER = args.has('--skip-render');
const SKIP_AUDIO = args.has('--skip-audio');
const QA_FRAMES = args.has('--qa-frames');

/**
 * Minimal .env loader (never logs or exposes secret values).
 */
function loadDotEnv(envPath) {
  if (!fs.existsSync(envPath)) return;
  const raw = fs.readFileSync(envPath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

function getGeminiApiKey() {
  loadDotEnv(path.join(ROOT_DIR, '.env'));
  loadDotEnv(path.join(REMOTION_DIR, '.env'));
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    throw new Error(
      'GEMINI_API_KEY is missing. Set it in .env at the repository root or in CI secrets.',
    );
  }
  return key;
}

/**
 * Generates a tight 15-second (~35-40 word) narration script for Scene 1.
 */
async function generateNarrationScript(apiKey, fallbackScript) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const prompt = [
    'Write a punchy 15-second YouTube documentary narration script (32 to 40 words total) for Scene 1 of:',
    '"Animals That Break Normal Biology (And Shouldn\'t Exist)".',
    'Requirements:',
    '- First 2 seconds must be an immediate, gripping hook.',
    '- Escalate biological stakes by the end of the 15 seconds.',
    '- Output ONLY the spoken narration text, no stage directions, no markdown.',
  ].join('\n');

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      contents: [{parts: [{text: prompt}]}],
      generationConfig: {temperature: 0.7, maxOutputTokens: 120},
    }),
  });

  if (!res.ok) {
    const msg = await res.text();
    console.warn(`Script generation returned ${res.status}, using fallback script. Details: ${msg.slice(0, 200)}`);
    return fallbackScript;
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? '')
    .join(' ')
    .trim();

  return text || fallbackScript;
}

/**
 * Wraps raw 16-bit mono/stereo PCM bytes in a standard 44-byte RIFF/WAVE header.
 */
function pcmToWavBuffer(pcmBuffer, sampleRate = 24000, channels = 1, bitsPerSample = 16) {
  const byteRate = sampleRate * channels * (bitsPerSample / 8);
  const blockAlign = channels * (bitsPerSample / 8);
  const header = Buffer.alloc(44);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM subchunk size
  header.writeUInt16LE(1, 20); // AudioFormat = 1 (PCM)
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);

  return Buffer.concat([header, pcmBuffer]);
}

function getWavDurationSec(wavBuffer) {
  if (wavBuffer.length < 44 || wavBuffer.toString('ascii', 0, 4) !== 'RIFF') {
    throw new Error('Invalid WAV buffer when measuring audio duration.');
  }
  const byteRate = wavBuffer.readUInt32LE(28);
  const dataSize = wavBuffer.readUInt32LE(40);
  return dataSize / byteRate;
}

/**
 * Generates TTS audio via Gemini API and writes a valid .wav file.
 */
async function generateNarrationAudio(apiKey, scriptText) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      contents: [{parts: [{text: scriptText}]}],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {voiceName: 'Charon'},
          },
        },
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini TTS request failed (${res.status}): ${errText.slice(0, 300)}`);
  }

  const data = await res.json();
  const inlineData = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
  if (!inlineData?.data) {
    throw new Error('Gemini TTS response did not include inline audio data.');
  }

  const rawAudio = Buffer.from(inlineData.data, 'base64');
  const mime = (inlineData.mimeType ?? 'audio/L16;codec=pcm;rate=24000').toLowerCase();

  let wavBuffer;
  if (mime.includes('wav')) {
    wavBuffer = rawAudio;
  } else {
    const rateMatch = mime.match(/rate=(\d+)/);
    const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
    wavBuffer = pcmToWavBuffer(rawAudio, sampleRate, 1, 16);
  }

  fs.mkdirSync(path.dirname(AUDIO_OUT_PATH), {recursive: true});
  fs.writeFileSync(AUDIO_OUT_PATH, wavBuffer);

  const durationSec = getWavDurationSec(wavBuffer);
  return {durationSec};
}

function runRemotionCli(cliArgs) {
  const localCli = path.join(REMOTION_DIR, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
  const cmd = fs.existsSync(localCli) ? process.execPath : process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const fullArgs = fs.existsSync(localCli) ? [localCli, ...cliArgs] : ['remotion', ...cliArgs];

  const result = spawnSync(cmd, fullArgs, {
    cwd: REMOTION_DIR,
    stdio: 'inherit',
  });
  if (result.status !== 0) {
    throw new Error(`Remotion CLI exited with code ${result.status}`);
  }
}

async function main() {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const scene = manifest.scenes[0];

  if (!SKIP_AUDIO) {
    const apiKey = getGeminiApiKey();
    console.log('Generating Scene 1 narration script via Gemini...');
    const narrationScript = await generateNarrationScript(apiKey, scene.narrationScript);

    console.log('Generating Scene 1 narration audio via Gemini TTS...');
    const {durationSec} = await generateNarrationAudio(apiKey, narrationScript);

    const computedFrames = Math.ceil((durationSec + TAIL_PADDING_SEC) * FPS);
    const durationInFrames = Math.max(MIN_SCENE_FRAMES, computedFrames);

    scene.narrationScript = narrationScript;
    scene.audioPath = AUDIO_REL_PATH;
    scene.durationSec = Number(durationSec.toFixed(3));
    scene.durationInFrames = durationInFrames;
    scene.scriptHash = createHash('sha256').update(narrationScript).digest('hex').slice(0, 12);

    manifest.fps = FPS;
    manifest.totalDurationInFrames = durationInFrames;
    fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
    console.log(
      `Updated manifest.json: ${scene.durationSec}s audio -> ${durationInFrames} frames @ ${FPS}fps`,
    );
  }

  if (QA_FRAMES) {
    const qaDir = path.join(REMOTION_DIR, 'out', 'qa', 'scene-01-hook');
    fs.mkdirSync(qaDir, {recursive: true});
    const glFlags = process.env.CI ? ['--gl=angle'] : [];
    console.log('Rendering Scene 1 QA check frames...');
    runRemotionCli([
      'render',
      'Scene1Hook',
      qaDir,
      '--frames=15,120,300',
      '--image-format=png',
      ...glFlags,
    ]);
  }

  if (!SKIP_RENDER) {
    fs.mkdirSync(path.dirname(VIDEO_OUT_PATH), {recursive: true});
    const glFlags = process.env.CI ? ['--gl=angle'] : [];
    console.log('Rendering Scene1Hook MP4...');
    runRemotionCli([
      'render',
      'Scene1Hook',
      VIDEO_OUT_PATH,
      ...glFlags,
    ]);
    console.log(`Rendered Scene 1 to ${VIDEO_OUT_PATH}`);
  } else {
    console.log('Skipping Remotion render (--skip-render).');
  }
}

main().catch((err) => {
  console.error('generate-scene failed:', err.message);
  process.exit(1);
});
