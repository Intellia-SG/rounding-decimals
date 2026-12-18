// src/utils/narration.js
export const say       = (text) => ({ text, style: 'statement' });
export const ask       = (text) => ({ text, style: 'question' });
export const cheer     = (text) => ({ text, style: 'encouragement' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think     = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct  = (text) => ({ text, style: 'instruction' });

export { VOICE_SETTINGS, VOICE_ID, VOICE_MODEL } from '../config/audio.config.js';

export function introNarration() {
  return [cheer("Let's explore rounding decimals!")];
}

export function wonderHookNarration(wonder) {
  if (!wonder) return [];
  return [
    cheer(`Hmm, I wonder! ${wonder.question}`),
    think(wonder.subtext),
  ];
}

export const storyNarrations = {
  roundingDecimals: [
    say("Leo just finished the school Fun Run! The stopwatch shows his time: 14.368 seconds — that's a lot of digits! Maya wants to write his time on the results board in a way that's easy to read."),
    say("At the School Fair Stall, Leo shows the Place Value Spotlight rule: look at the digit right after the place you're rounding to. 5 or more, round up! Less than 5, round down!"),
    celebrate("Maya, Leo, and Ollie publish the Official Results Board! Even tricky 9s carry neatly to keep rounded numbers super close to the truth."),
  ],
};

export function simulationStationNarration(idx) {
  const lines = [
    [say("Welcome to Station A: Fun Run Track Line! Place each runner's decimal on the track ruler and tap the closest friendly benchmark.")],
    [say("Welcome to Station B: School Fair Stall! Select the requested item right on the stall image, spotlight its deciding digit, and round the label.")],
    [say("Welcome to Station C: Results and Receipt Desk! Round each real-world measurement, watch out for carry-over nines, and audit how close you stayed to the truth.")],
  ];
  return lines[idx] ?? [];
}

export function bossBattleNarration() {
  return [emphasize("The Boss Battle begins! Answer the questions correctly to defeat the boss and claim your Rounding Master trophy!")];
}

export function bossWinNarration() {
  return [celebrate("You defeated the boss! The Golden Rounding Trophy is yours!")];
}
