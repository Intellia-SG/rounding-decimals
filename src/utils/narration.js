// src/utils/narration.js
//
// Semantic helper functions wrap narration text with an ElevenLabs
// "style" tag. Every string here MUST exactly match the on-screen
// text shown in UI components (1:1 parity) and the `phrases` array
// in scripts/generate_audio.js, so audioMap.js lookups succeed.
// (No pre-generated audio ships with this module — narration falls
// back to a silent skip unless VITE_ELEVENLABS_API_KEY is set. See
// `npm run generate-audio` in the README for how to add voice.)

export const say       = (text) => ({ text, style: 'statement' });
export const ask       = (text) => ({ text, style: 'question' });
export const cheer     = (text) => ({ text, style: 'encouragement' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think     = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct  = (text) => ({ text, style: 'instruction' });

export {
  VOICE_SETTINGS,
  VOICE_ID,
  VOICE_MODEL,
} from '../config/audio.config.js';

// ─── INTRO ────────────────────────────────────────────────────────────────
export function introNarration() {
  return [cheer("Let's explore rounding decimals!")];
}

// ─── WONDER ──────────────────────────────────────────────────────────────
// Narrates the EXACT question + subtext shown on screen (built from the
// WONDER_QUESTIONS entry itself) so audio/visual text can never drift apart.
export function wonderHookNarration(wonder) {
  if (!wonder) return [];
  return [
    cheer(`Hmm, I wonder! ${wonder.question}`),
    think(wonder.subtext),
  ];
}

// ─── STORY — "Leo's Fun Run Time" ─────────────────────────────────────────
export const storyNarrations = {
  roundingDecimals: [
    say("Leo just finished the school Fun Run! The stopwatch shows his time: 14.368 seconds — that's a lot of digits! Maya wants to write his time on the results board in a way that's easy to read. Maya wonders... how can we simplify this number without changing what it really means? Let's help Maya and Leo!"),
    say("We can round it! says Maya. Rounding means finding the closest friendly number — a whole number, a tenth, or a hundredth — instead of using every single digit. The number stays close to the real value, just simpler to read and compare. Rounding finds the closest simple number!"),
    say("Leo explained the rule: Look at the digit right after the place you're rounding to. If it's 5 or more, round up. If it's less than 5, round down. For 14.368 rounded to the nearest tenth, we look at the hundredths digit — 6. Since 6 is 5 or more, we round up to 14.4! 5 or more? Round up!"),
    celebrate("Maya and Leo posted every runner's time on the board — rounded and easy to read! Now let's practice rounding all kinds of decimals. Are you ready? Your turn now!"),
  ],
};

// ─── SIMULATE ────────────────────────────────────────────────────────────
const SIMULATION_NARRATIONS = [
  [say("Station one — Round on the Line! A dot marks a decimal on the number line. Tap the end it's closest to. Let's go!")],
  [say("Station two — Place Value Spotlight! Look at the highlighted digit chart. Find the rounded value shown by the spotlighted place. Look carefully!")],
  [say("Final station — Round It Out! You will see a decimal to round. Use the number pad to type your answer, including the decimal point. You've got this!")],
];

export function simulationStationNarration(stationIndex) {
  return SIMULATION_NARRATIONS[stationIndex] ?? [];
}

// ─── PLAY ─────────────────────────────────────────────────────────────────
export const CORRECT_NARRATIONS = [
  cheer("Excellent! You've got it!"),
  cheer("Brilliant! Keep going!"),
  cheer("That's exactly right! Well done!"),
];

export const WRONG_NARRATIONS = [
  think("Not quite, but good try! Remember to look at the digit right after the place."),
  think("Almost! Check whether that digit is 5 or more, then try again."),
];

export function bossBattleNarration() {
  return [emphasize("The Boss Battle begins! Answer the questions correctly to defeat the boss and claim your Rounding Master trophy!")];
}

export function bossWinNarration() {
  return [celebrate("You defeated the boss! The Golden Rounding Trophy is yours!")];
}
