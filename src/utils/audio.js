// src/utils/audio.js
// Unified audio engine: static (.mp3 via audioMap) -> optional ElevenLabs -> silent skip,
// plus Web Audio API tactile sound effects (click, correct chime, wrong tone, badge).
import { audioMap } from './audioMap.js';
import { VOICE_ID, VOICE_MODEL, VOICE_SETTINGS } from '../config/audio.config.js';

const BASE_URL = import.meta.env.BASE_URL || '/';

let _currentAudio = null;
let _isMuted = false;
let _playbackToken = 0;
const _elevenLabsCache = new Map();

export function setMuted(muted) {
  _isMuted = muted;
  if (muted) {
    stopAudio();
  }
}

export function isMuted() {
  return _isMuted;
}

export async function getAudioUrl(segment) {
  const text = typeof segment === 'string' ? segment : segment?.text;
  const style = typeof segment === 'string' ? 'statement' : segment?.style || 'statement';
  if (!text) return null;

  if (audioMap[text]) {
    const path = audioMap[text];
    return path.startsWith('http') ? path : `${BASE_URL}${path.replace(/^\//, '')}`;
  }

  const apiKey = import.meta.env.VITE_ELEVENLABS_API_KEY;
  if (!apiKey) return null;

  const cacheKey = `${style}::${text}`;
  if (_elevenLabsCache.has(cacheKey)) {
    return _elevenLabsCache.get(cacheKey);
  }

  try {
    const settings = VOICE_SETTINGS[style] || VOICE_SETTINGS.statement;
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': apiKey,
        },
        body: JSON.stringify({
          text,
          model_id: VOICE_MODEL,
          voice_settings: settings,
        }),
      }
    );
    if (!response.ok) return null;
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    _elevenLabsCache.set(cacheKey, url);
    return url;
  } catch {
    return null;
  }
}

export function stopAudio() {
  _playbackToken++;
  if (_currentAudio) {
    _currentAudio.pause();
    _currentAudio.onended = null;
    _currentAudio.onerror = null;
    _currentAudio.currentTime = 0;
    _currentAudio = null;
  }
}

export const stopNarration = stopAudio;

export async function narrate(segments, optsOrRestart = {}) {
  const isBool = typeof optsOrRestart === 'boolean';
  const restart = isBool ? optsOrRestart : optsOrRestart.restart !== false;
  const shouldContinue = isBool ? undefined : optsOrRestart.shouldContinue;
  const onSegmentStart = isBool ? undefined : optsOrRestart.onSegmentStart;

  if (restart) stopAudio();
  if (_isMuted || !segments) return;

  const list = Array.isArray(segments) ? segments : [{ text: segments, style: 'statement' }];
  if (list.length === 0) return;

  const token = _playbackToken;
  let nextUrlPromise = getAudioUrl(list[0]);

  for (let i = 0; i < list.length; i++) {
    if (_isMuted || token !== _playbackToken) return;
    if (shouldContinue && !shouldContinue()) return;

    const url = await nextUrlPromise;
    if (i + 1 < list.length) {
      nextUrlPromise = getAudioUrl(list[i + 1]);
    }
    if (_isMuted || token !== _playbackToken) return;
    if (shouldContinue && !shouldContinue()) return;

    if (onSegmentStart) onSegmentStart(i, list[i]);
    if (!url) continue;

    await new Promise((resolve) => {
      if (_currentAudio) {
        _currentAudio.pause();
        _currentAudio = null;
      }
      const audio = new Audio(url);
      _currentAudio = audio;
      audio.onended = () => {
        if (_currentAudio === audio) _currentAudio = null;
        resolve();
      };
      audio.onerror = () => {
        if (_currentAudio === audio) _currentAudio = null;
        resolve();
      };
      audio.play().catch(() => resolve());
    });
  }
}

let _audioCtx = null;
function getCtx() {
  if (!_audioCtx && typeof window !== 'undefined') {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) _audioCtx = new AudioContext();
  }
  if (_audioCtx && _audioCtx.state === 'suspended') {
    _audioCtx.resume().catch(() => {});
  }
  return _audioCtx;
}

function tone(freq, dur, type = 'sine', vol = 0.14) {
  if (_isMuted) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch {
    // ignore
  }
}

export const sounds = {
  click:   () => tone(560, 0.05, 'sine', 0.09),
  correct: () => { tone(523.25, 0.11, 'triangle', 0.15); setTimeout(() => tone(783.99, 0.18, 'triangle', 0.15), 85); },
  wrong:   () => tone(190, 0.2, 'sawtooth', 0.11),
  streak:  () => { tone(659.25, 0.1, 'triangle', 0.14); setTimeout(() => tone(880, 0.18, 'triangle', 0.14), 80); },
  badge:   () => { tone(523.25, 0.11, 'triangle', 0.14); setTimeout(() => tone(659.25, 0.11, 'triangle', 0.14), 95); setTimeout(() => tone(880, 0.22, 'triangle', 0.15), 190); },
};

export function playClickSound() {
  sounds.click();
}

export function playCorrectChime() {
  sounds.correct();
}

export function playWrongTone() {
  sounds.wrong();
}
