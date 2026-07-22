// scripts/generate_audio.js
//
// Pre-generates all known narration phrases as .mp3 files into
// public/assets/audio/ and writes src/utils/audioMap.js.
//
// Usage: npm run generate-audio
// Requires: VITE_ELEVENLABS_API_KEY in .env.local

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── Load .env.local ────────────────────────────────────────────────────────
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  for (const line of lines) {
    const [key, ...vals] = line.split('=');
    if (key && !process.env[key.trim()]) {
      process.env[key.trim()] = vals.join('=').trim();
    }
  }
}
loadEnv();

const API_KEY = process.env.VITE_ELEVENLABS_API_KEY;
if (!API_KEY) {
  console.error('❌  VITE_ELEVENLABS_API_KEY not set in .env.local');
  process.exit(1);
}

const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const VOICE_MODEL = 'eleven_multilingual_v2';
const AUDIO_DIR = path.join(__dirname, '..', 'public', 'assets', 'audio');
const MAP_PATH  = path.join(__dirname, '..', 'src', 'utils', 'audioMap.js');

const VOICE_SETTINGS = {
  statement:     { stability: 0.65, similarity_boost: 0.80, style: 0.30 },
  question:      { stability: 0.55, similarity_boost: 0.75, style: 0.50 },
  encouragement: { stability: 0.50, similarity_boost: 0.85, style: 0.60 },
  emphasis:      { stability: 0.75, similarity_boost: 0.90, style: 0.20 },
  thinking:      { stability: 0.70, similarity_boost: 0.78, style: 0.40 },
  celebration:   { stability: 0.45, similarity_boost: 0.85, style: 0.80 },
  instruction:   { stability: 0.65, similarity_boost: 0.80, style: 0.30 },
};

// ── Phrases to pre-generate ────────────────────────────────────────────────
// Every string here must exactly match the text passed to playNarration()
// in src/utils/narration.js, so audioMap.js lookups succeed at runtime.
// Generated from the segments actually fired by the app — keep this in
// sync whenever narration.js changes.
const phrases = [
  // WONDER — narrated text is built from each WONDER_QUESTIONS entry
  // (question + subtext), so it always matches the on-screen card exactly.
  { text: "Hmm, I wonder! Leo ran the race in 14.368 seconds. How could we write that time in a simpler way?", style: 'encouragement' },
  { text: "What if we could keep a number close to the truth, but easier to read?", style: 'thinking' },
  { text: "Hmm, I wonder! The thermometer reads 22.7°C, but the weather report says 'about 23°C'. Where did that number come from?", style: 'encouragement' },
  { text: "Rounding helps us talk about numbers without every single digit!", style: 'thinking' },
  { text: "Hmm, I wonder! A book costs $12.49. Rounded to the nearest dollar, about how much is it?", style: 'encouragement' },
  { text: "Rounding money makes it quick to estimate!", style: 'thinking' },
  { text: "Hmm, I wonder! A pencil measures 8.6 cm long. What is that length rounded to the nearest whole centimetre?", style: 'encouragement' },
  { text: "The digit right after the place you're rounding to holds the secret!", style: 'thinking' },
  { text: "Hmm, I wonder! How do we decide whether to round a decimal up or down?", style: 'encouragement' },
  { text: "5 or more, round up. Less than 5, round down!", style: 'thinking' },
  // STORY — Leo's Fun Run Time
  { text: "Leo just finished the school Fun Run! The stopwatch shows his time: 14.368 seconds — that's a lot of digits! Maya wants to write his time on the results board in a way that's easy to read. Maya wonders... how can we simplify this number without changing what it really means? Let's help Maya and Leo!", style: 'statement' },
  { text: "We can round it! says Maya. Rounding means finding the closest friendly number — a whole number, a tenth, or a hundredth — instead of using every single digit. The number stays close to the real value, just simpler to read and compare. Rounding finds the closest simple number!", style: 'statement' },
  { text: "Leo explained the rule: Look at the digit right after the place you're rounding to. If it's 5 or more, round up. If it's less than 5, round down. For 14.368 rounded to the nearest tenth, we look at the hundredths digit — 6. Since 6 is 5 or more, we round up to 14.4! 5 or more? Round up!", style: 'statement' },
  { text: "Maya and Leo posted every runner's time on the board — rounded and easy to read! Now let's practice rounding all kinds of decimals. Are you ready? Your turn now!", style: 'celebration' },
  // SIMULATE
  { text: "Station one — Round on the Line! A dot marks a decimal on the number line. Tap the end it's closest to. Let's go!", style: 'statement' },
  { text: "Station two — Place Value Spotlight! Look at the highlighted digit chart. Find the rounded value shown by the spotlighted place. Look carefully!", style: 'statement' },
  { text: "Final station — Round It Out! You will see a decimal to round. Use the number pad to type your answer, including the decimal point. You've got this!", style: 'statement' },
  // PLAY — Boss Battle
  { text: "The Boss Battle begins! Answer the questions correctly to defeat the boss and claim your Rounding Master trophy!", style: 'emphasis' },
  { text: "You defeated the boss! The Golden Rounding Trophy is yours!", style: 'celebration' },
  // INTRO / reserved — not currently narrated on-screen, but pre-generated
  // for future use (e.g. if IntroScreen narration is wired in later).
  { text: "Let's explore rounding decimals!", style: 'encouragement' },
];


// ── Helpers ───────────────────────────────────────────────────────────────
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 55);
}

// ── CLI args ──────────────────────────────────────────────────────────────
// node scripts/generate_audio.js --index 4
// node scripts/generate_audio.js --text "Hello there!" --style celebration
// node scripts/generate_audio.js --list                (show all phrases + indices)
function parseArgs() {
  const args = process.argv.slice(2);
  const out = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--index') out.index = parseInt(args[++i], 10);
    if (args[i] === '--text') out.text = args[++i];
    if (args[i] === '--style') out.style = args[++i];
    if (args[i] === '--list') out.list = true;
  }
  return out;
}

async function generateAudio(text, style) {
  const settings = VOICE_SETTINGS[style] ?? VOICE_SETTINGS.statement;
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'xi-api-key': API_KEY },
      body: JSON.stringify({ text, model_id: VOICE_MODEL, voice_settings: settings }),
    }
  );
  if (!res.ok) throw new Error(`ElevenLabs error ${res.status}: ${await res.text()}`);
  const buf = await res.arrayBuffer();
  return Buffer.from(buf);
}

// ── Main ──────────────────────────────────────────────────────────────────
(async () => {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const { index, text: cliText, style: cliStyle, list } = parseArgs();

  if (list) {
    phrases.forEach((p, i) => console.log(`[${i}] (${p.style}) ${p.text.slice(0, 70)}…`));
    return;
  }

  if (cliText) {
    const style = cliStyle || 'statement';
    const filename = `audio_${slugify(cliText)}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    console.log(`🎙  Generating single statement (${style}): "${cliText.slice(0, 60)}…"`);
    const buf = await generateAudio(cliText, style);
    fs.writeFileSync(filePath, buf);
    console.log(`✅  Saved: public/assets/audio/${filename}`);
    return;
  }

  if (Number.isInteger(index)) {
    const phrase = phrases[index];
    if (!phrase) {
      console.error(`❌  No phrase at index ${index}. Run with --list to see valid indices.`);
      return;
    }
    const filename = `audio_${slugify(phrase.text)}_${index}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    console.log(`🎙  Generating [${index}] ${phrase.style}: "${phrase.text.slice(0, 60)}…"`);
    const buf = await generateAudio(phrase.text, phrase.style);
    fs.writeFileSync(filePath, buf);
    console.log(`✅  Saved: public/assets/audio/${filename}`);
    console.log(`ℹ️   This single run does NOT rewrite audioMap.js — run without flags to regenerate the full map.`);
    return;
  }

  // No flags: full batch generation
  const audioMapEntries = [];
  let generated = 0;

  for (let i = 0; i < phrases.length; i++) {
    const { text, style } = phrases[i];
    const filename = `audio_${slugify(text)}_${i}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    const assetPath = `assets/audio/${filename}`;

    audioMapEntries.push([text, assetPath]);

    if (fs.existsSync(filePath)) {
      console.log(`⏭  Skipping (exists): ${filename}`);
      continue;
    }

    try {
      process.stdout.write(`🎙  Generating [${i + 1}/${phrases.length}] ${style}: "${text.slice(0, 48)}…" `);
      const buf = await generateAudio(text, style);
      fs.writeFileSync(filePath, buf);
      console.log(`✓ ${filename}`);
      generated++;
      await new Promise((r) => setTimeout(r, 400));
    } catch (err) {
      console.error(`\n❌  Failed: ${err.message}`);
    }
  }

  const mapContent = `// src/utils/audioMap.js
// AUTO-GENERATED by scripts/generate_audio.js — do not edit by hand.
// Run \`npm run generate-audio\` to regenerate.

export const audioMap = {
${audioMapEntries.map(([text, p]) => `  ${JSON.stringify(text)}: ${JSON.stringify(p)},`).join('\n')}
};
`;
  fs.writeFileSync(MAP_PATH, mapContent);

  console.log(`\n✅  Done. Generated ${generated} new files. audioMap.js updated (${audioMapEntries.length} entries).`);
})();
