// src/core/questions/questionBank.js
// Procedural question generator — 100 questions, 10 types, 10 worlds (Grade 5)
import { BADGES } from '../../config/worlds.config.js';
import {
  randInt, shuffleArray, makeDecimal, decimalValue, decimalDisplay,
  roundDecimal, boundsForPlace, positionBetween, roundingOptions,
  digitOptions, PLACE_NAMES,
} from '../decimals/rounding.js';

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function setupForDiff(diff) {
  if (diff === 1) return { fracDigits: 1, place: 0 };
  if (diff === 2) return Math.random() > 0.5
    ? { fracDigits: 2, place: 0 }
    : { fracDigits: 2, place: 1 };
  return Math.random() > 0.5
    ? { fracDigits: 3, place: 1 }
    : { fracDigits: 3, place: 2 };
}

function wholeRangeForDiff(diff) {
  return diff === 1 ? [1, 20] : [1, 99];
}

const studentNames = ['Maya', 'Leo', 'Sam', 'Lily', 'Emma', 'Noah', 'Ava', 'Lucas', 'Chloe', 'Ethan'];

const contexts = [
  { subject: 'Fun Run sprint time', unit: 'seconds', emoji: '🏃' },
  { subject: 'apple basket weight', unit: 'kg',      emoji: '🍎' },
  { subject: 'lemonade pitcher',    unit: 'litres',  emoji: '🍋' },
  { subject: 'storybook price',     unit: 'dollars', emoji: '📚' },
  { subject: 'craft ribbon length', unit: 'cm',      emoji: '🎀' },
  { subject: 'hydration tank',      unit: 'litres',  emoji: '💧' },
  { subject: 'rainfall gauge',      unit: 'cm',      emoji: '🌧️' },
];

// Q1: Number line diagram — round the marked value
function genQ1(id, diff) {
  const { fracDigits, place } = setupForDiff(diff);
  const [min, max] = wholeRangeForDiff(diff);
  const d = makeDecimal(fracDigits, min, max);
  const rounded = roundDecimal(d, place);
  const bounds = boundsForPlace(d, place);
  const value = decimalValue(d);
  const position = positionBetween(value, bounds.lowerValue, bounds.upperValue);
  const placeLabel = PLACE_NAMES[place];
  return {
    id, type: 'round_numberline', world: 0, difficulty: diff,
    whole: d.whole, frac: d.frac, place, value, display: rounded.display,
    lowerDisplay: bounds.lowerDisplay, upperDisplay: bounds.upperDisplay, position,
    questionText: `Look at the number line. What is ${decimalDisplay(d)} rounded to the nearest ${placeLabel}?`,
    visual: 'numberline',
    hint1: `${decimalDisplay(d)} sits between ${bounds.lowerDisplay} and ${bounds.upperDisplay}.`,
    hint2: `Look at the digit right after the ${placeLabel} place — it's ${rounded.decidingDigit}.`,
    explanation: `The digit after the ${placeLabel} place is ${rounded.decidingDigit}, which is ${rounded.roundUp ? '5 or more, so we round up' : 'less than 5, so we round down'} to ${rounded.display}.`,
    options: roundingOptions(rounded.display, place, [bounds.lowerDisplay, bounds.upperDisplay]),
    correctAnswer: rounded.display,
  };
}

// Q2: Rounding sentence — fill the blank
function genQ2(id, diff) {
  const { fracDigits, place } = setupForDiff(diff);
  const [min, max] = wholeRangeForDiff(diff);
  const d = makeDecimal(fracDigits, min, max);
  const rounded = roundDecimal(d, place);
  const bounds = boundsForPlace(d, place);
  const placeLabel = PLACE_NAMES[place];
  return {
    id, type: 'round_sentence_blank', world: 0, difficulty: diff,
    whole: d.whole, frac: d.frac, place, value: decimalValue(d), display: rounded.display,
    questionText: `Round ${decimalDisplay(d)} to the nearest ${placeLabel}. ${decimalDisplay(d)} ≈ ___`,
    visual: 'sentence',
    hint1: `Find the ${placeLabel} place, then look at the digit right after it.`,
    hint2: `That digit is ${rounded.decidingDigit} — ${rounded.roundUp ? 'round up' : 'round down'}.`,
    explanation: `${decimalDisplay(d)} rounds to ${rounded.display}.`,
    options: roundingOptions(rounded.display, place, [bounds.lowerDisplay, bounds.upperDisplay]),
    correctAnswer: rounded.display,
  };
}

// Q3: Place-value chart — round using the highlighted digit
function genQ3(id, diff) {
  const { fracDigits, place } = setupForDiff(diff);
  const [min, max] = wholeRangeForDiff(diff);
  const d = makeDecimal(fracDigits, min, max);
  const rounded = roundDecimal(d, place);
  const bounds = boundsForPlace(d, place);
  const placeLabel = PLACE_NAMES[place];
  return {
    id, type: 'place_value_picture', world: 0, difficulty: diff,
    whole: d.whole, frac: d.frac, place, value: decimalValue(d), display: rounded.display,
    showTarget: true, showDecider: true,
    questionText: `Look at the place-value chart. Round ${decimalDisplay(d)} to the nearest ${placeLabel}.`,
    visual: 'placevalue',
    hint1: `The gold box is the ${placeLabel} place. Check the blue decider digit right next to it.`,
    hint2: `That digit is ${rounded.decidingDigit} — ${rounded.roundUp ? '5 or more means round up' : 'less than 5 means round down'}.`,
    explanation: `The deciding digit is ${rounded.decidingDigit}, so ${decimalDisplay(d)} rounds to ${rounded.display}.`,
    options: roundingOptions(rounded.display, place, [bounds.lowerDisplay, bounds.upperDisplay]),
    correctAnswer: rounded.display,
  };
}

// Q4: Word problem — real-world rounding
function genQ4(id, diff) {
  const { fracDigits, place } = setupForDiff(diff);
  const [min, max] = wholeRangeForDiff(diff);
  const d = makeDecimal(fracDigits, min, max);
  const rounded = roundDecimal(d, place);
  const bounds = boundsForPlace(d, place);
  const value = decimalValue(d);
  const position = positionBetween(value, bounds.lowerValue, bounds.upperValue);
  const placeLabel = PLACE_NAMES[place];
  const name = pick(studentNames);
  const c = pick(contexts);
  return {
    id, type: 'word_problem', world: 0, difficulty: diff,
    whole: d.whole, frac: d.frac, place, value, display: rounded.display,
    lowerDisplay: bounds.lowerDisplay, upperDisplay: bounds.upperDisplay, position,
    questionText: `${name} recorded the ${c.subject} as ${decimalDisplay(d)} ${c.unit}. Round it to the nearest ${placeLabel}.`,
    visual: 'numberline', itemEmoji: c.emoji, characterName: name,
    hint1: `Find where ${decimalDisplay(d)} sits between ${bounds.lowerDisplay} and ${bounds.upperDisplay}.`,
    hint2: `Look at the digit right after the ${placeLabel} place — it's ${rounded.decidingDigit}.`,
    explanation: `${decimalDisplay(d)} rounds to ${rounded.display} ${c.unit}.`,
    options: roundingOptions(rounded.display, place, [bounds.lowerDisplay, bounds.upperDisplay]),
    correctAnswer: rounded.display,
  };
}

// Q5: Rounding rule link
function genQ5(id, diff) {
  const { fracDigits, place } = setupForDiff(diff);
  const [min, max] = wholeRangeForDiff(diff);
  const d = makeDecimal(fracDigits, min, max);
  const rounded = roundDecimal(d, place);
  const bounds = boundsForPlace(d, place);
  const placeLabel = PLACE_NAMES[place];
  const ruleText = rounded.roundUp ? 'round UP' : 'round DOWN';
  return {
    id, type: 'rounding_rule_link', world: 0, difficulty: diff,
    whole: d.whole, frac: d.frac, place, value: decimalValue(d), display: rounded.display,
    questionText: `The digit after the ${placeLabel} place in ${decimalDisplay(d)} is ${rounded.decidingDigit}, so we ${ruleText}. ${decimalDisplay(d)} rounds to ___`,
    visual: 'sentence',
    hint1: `5 or more → round up. Less than 5 → round down.`,
    hint2: `The digit is ${rounded.decidingDigit}, so we ${ruleText.toLowerCase()}.`,
    explanation: `${decimalDisplay(d)} rounds to ${rounded.display}.`,
    options: roundingOptions(rounded.display, place, [bounds.lowerDisplay, bounds.upperDisplay]),
    correctAnswer: rounded.display,
  };
}

// Q6: True / False
function genQ6(id, diff) {
  const { fracDigits, place } = setupForDiff(diff);
  const [min, max] = wholeRangeForDiff(diff);
  const d = makeDecimal(fracDigits, min, max);
  const rounded = roundDecimal(d, place);
  const bounds = boundsForPlace(d, place);
  const isTrue = Math.random() > 0.5;
  const wrongDisplay = rounded.roundUp ? bounds.lowerDisplay : bounds.upperDisplay;
  const shownDisplay = isTrue ? rounded.display : wrongDisplay;
  const placeLabel = PLACE_NAMES[place];
  return {
    id, type: 'true_false', world: 0, difficulty: diff,
    whole: d.whole, frac: d.frac, place, value: decimalValue(d), display: shownDisplay,
    questionText: `Is this correct? ${decimalDisplay(d)} rounded to the nearest ${placeLabel} = ${shownDisplay}`,
    visual: 'sentence',
    hint1: `Look at the digit right after the ${placeLabel} place — it's ${rounded.decidingDigit}.`,
    hint2: `${rounded.decidingDigit} is ${rounded.roundUp ? '5 or more, so round up' : 'less than 5, so round down'}.`,
    explanation: `${decimalDisplay(d)} actually rounds to ${rounded.display}, so the statement is ${isTrue ? 'True ✓' : 'False ✗'}.`,
    options: ['True', 'False'],
    correctAnswer: isTrue ? 'True' : 'False',
  };
}

// Q7: Match the number line
function genQ7(id, diff) {
  const { fracDigits, place } = setupForDiff(diff);
  const [min, max] = wholeRangeForDiff(diff);
  const d = makeDecimal(fracDigits, min, max);
  const rounded = roundDecimal(d, place);
  const bounds = boundsForPlace(d, place);
  const correctPos = positionBetween(decimalValue(d), bounds.lowerValue, bounds.upperValue);

  const candidates = shuffleArray([0.08, 0.22, 0.36, 0.64, 0.78, 0.92]);
  const wrongPositions = [];
  for (const c of candidates) {
    if (wrongPositions.length >= 3) break;
    if (Math.abs(c - correctPos) >= 0.16 && wrongPositions.every((w) => Math.abs(w - c) >= 0.12)) {
      wrongPositions.push(c);
    }
  }
  const fallbackPool = [0.1, 0.3, 0.7, 0.9];
  for (const f of fallbackPool) {
    if (wrongPositions.length >= 3) break;
    if (Math.abs(f - correctPos) >= 0.14 && wrongPositions.every((w) => Math.abs(w - f) >= 0.12)) {
      wrongPositions.push(f);
    }
  }

  const raw = shuffleArray([
    { pos: correctPos, isCorrect: true },
    { pos: wrongPositions[0] ?? 0.12, isCorrect: false },
    { pos: wrongPositions[1] ?? 0.35, isCorrect: false },
    { pos: wrongPositions[2] ?? 0.88, isCorrect: false },
  ]);

  const matchOptions = raw.map((o, i) => ({
    key: `nl_${i}_${o.pos.toFixed(3)}`,
    position: o.pos,
    lowerDisplay: bounds.lowerDisplay,
    upperDisplay: bounds.upperDisplay,
    valueDisplay: decimalDisplay(d),
  }));
  const correctOpt = matchOptions[raw.findIndex((o) => o.isCorrect)].key;

  return {
    id, type: 'match_numberline', world: 0, difficulty: diff,
    whole: d.whole, frac: d.frac, place, value: decimalValue(d), display: rounded.display,
    lowerDisplay: bounds.lowerDisplay, upperDisplay: bounds.upperDisplay,
    questionText: `Which number line correctly shows ${decimalDisplay(d)} between ${bounds.lowerDisplay} and ${bounds.upperDisplay}?`,
    visual: 'match_numberline',
    matchOptions,
    hint1: `${decimalDisplay(d)} is closer to ${rounded.display}.`,
    hint2: `Picture where ${decimalDisplay(d)} sits between ${bounds.lowerDisplay} and ${bounds.upperDisplay} (halfway is 0.5 of the bar).`,
    explanation: `${decimalDisplay(d)} sits at ${Math.round(correctPos * 100)}% across the bar, closer to ${rounded.display}.`,
    options: matchOptions.map((o) => o.key),
    correctAnswer: correctOpt,
  };
}

// Q8: Find the original number — distractors share nearby whole/decimal values
function genQ8(id, diff) {
  const { fracDigits, place } = setupForDiff(diff);
  const [min, max] = wholeRangeForDiff(diff);
  const d = makeDecimal(fracDigits, min, max);
  const rounded = roundDecimal(d, place);
  const placeLabel = PLACE_NAMES[place];
  const correctStr = decimalDisplay(d);

  const distractors = new Set();
  let guard = 0;
  while (distractors.size < 3 && guard < 80) {
    guard++;
    const nearWhole = Math.max(1, d.whole + randInt(-1, 1));
    const cand = makeDecimal(fracDigits, nearWhole, nearWhole);
    const candStr = decimalDisplay(cand);
    if (candStr === correctStr) continue;
    if (roundDecimal(cand, place).display === rounded.display) continue;
    distractors.add(candStr);
  }
  let bump = 1;
  while (distractors.size < 3) {
    const candStr = `${d.whole + bump}.${d.frac}`;
    if (candStr !== correctStr) distractors.add(candStr);
    bump++;
  }

  return {
    id, type: 'find_original_number', world: 0, difficulty: diff,
    whole: d.whole, frac: d.frac, place, value: decimalValue(d), display: rounded.display,
    questionText: `Which number rounds to ${rounded.display} when rounded to the nearest ${placeLabel}?`,
    visual: 'sentence',
    hint1: `Round each option to the nearest ${placeLabel} and compare it to ${rounded.display}.`,
    hint2: `Only one option lands exactly on ${rounded.display} after rounding.`,
    explanation: `${correctStr} rounds to ${rounded.display}, because the digit after the ${placeLabel} place is ${rounded.decidingDigit}.`,
    options: shuffleArray([correctStr, ...[...distractors].slice(0, 3)]),
    correctAnswer: correctStr,
  };
}

// Q9: Carry-over 9s & hundredths extension
function genQ9(id, diff) {
  const place = diff === 1 ? 1 : 2;
  const forceCarry = Math.random() > 0.35;
  let d;
  if (forceCarry) {
    d = place === 1
      ? { whole: randInt(1, 30), frac: `9${randInt(5, 9)}` }
      : { whole: randInt(1, 49), frac: `${randInt(0, 9)}9${randInt(5, 9)}` };
  } else {
    d = makeDecimal(place + 1, 1, 99);
  }
  const rounded = roundDecimal(d, place);
  const bounds = boundsForPlace(d, place);
  const placeLabel = PLACE_NAMES[place];
  return {
    id, type: 'harder_rounding', world: 0, difficulty: diff,
    whole: d.whole, frac: d.frac, place, value: decimalValue(d), display: rounded.display,
    questionText: `${decimalDisplay(d)} rounded to the nearest ${placeLabel} = ___`,
    visual: 'sentence',
    hint1: `Look at the digit after the ${placeLabel} place — it's ${rounded.decidingDigit}.`,
    hint2: rounded.roundUp
      ? `${rounded.decidingDigit} is 5 or more, so round up${forceCarry ? ' — watch the 9 carry over!' : '.'}`
      : `${rounded.decidingDigit} is less than 5, so round down.`,
    explanation: `${decimalDisplay(d)} rounds to ${rounded.display}.`,
    options: roundingOptions(rounded.display, place, [bounds.lowerDisplay, bounds.upperDisplay]),
    correctAnswer: rounded.display,
  };
}

// Q10: Find the place-value digit (WITHOUT giving away the answer via gold highlight!)
function genQ10(id, diff) {
  const digitsNeeded = diff === 1 ? 1 : diff === 2 ? 2 : 3;
  const d = makeDecimal(digitsNeeded, 1, 99);
  const askOptions = diff === 1 ? ['tenths'] : diff === 2 ? ['tenths', 'hundredths'] : ['tenths', 'hundredths', 'thousandths'];
  const ask = pick(askOptions);
  const placeIndex = { tenths: 1, hundredths: 2, thousandths: 3 }[ask];
  const correctDigit = String(d.frac[placeIndex - 1] ?? 0);
  return {
    id, type: 'find_place_digit', world: 0, difficulty: diff,
    whole: d.whole, frac: d.frac, place: placeIndex, value: decimalValue(d), display: correctDigit,
    showTarget: false, showDecider: false,
    questionText: `In ${decimalDisplay(d)}, what digit is in the ${ask} place?`,
    visual: 'placevalue',
    hint1: `Count places to the right of the decimal point: 1st = tenths, 2nd = hundredths, 3rd = thousandths.`,
    hint2: `Look under the "${ask}" column in the chart.`,
    explanation: `In ${decimalDisplay(d)}, the ${ask} digit is ${correctDigit}. Knowing each place is the first step to rounding!`,
    options: digitOptions(correctDigit),
    correctAnswer: correctDigit,
  };
}

const DISTRIBUTION = [
  ['round_numberline',     genQ1,  [5, 3, 2]],
  ['round_sentence_blank', genQ2,  [4, 4, 2]],
  ['place_value_picture',  genQ3,  [5, 3, 2]],
  ['word_problem',         genQ4,  [3, 4, 3]],
  ['rounding_rule_link',   genQ5,  [4, 3, 3]],
  ['true_false',           genQ6,  [5, 3, 2]],
  ['match_numberline',     genQ7,  [4, 4, 2]],
  ['find_original_number', genQ8,  [3, 4, 3]],
  ['harder_rounding',      genQ9,  [3, 4, 3]],
  ['find_place_digit',     genQ10, [3, 4, 3]],
];

export function generateSessionQuestions() {
  let all = [];
  let counter = 1;
  for (const [type, genFn, [e, m, h]] of DISTRIBUTION) {
    for (let i = 0; i < e; i++) all.push(genFn(`${type}_${counter++}`, 1));
    for (let i = 0; i < m; i++) all.push(genFn(`${type}_${counter++}`, 2));
    for (let i = 0; i < h; i++) all.push(genFn(`${type}_${counter++}`, 3));
  }
  all = shuffleArray(all);
  all.forEach((q, idx) => { q.world = Math.floor(idx / 10); });
  return all;
}

export const BADGE_TESTS = {
  first_round:      (s) => s.totalCorrect > 0,
  hot_streak:       (s) => s.bestStreak >= 5,
  line_star:        (s) => (s.simCompleted || []).filter(Boolean).length >= 3,
  rounding_master:  (s) => s.totalAnswered >= 10 && s.totalCorrect / s.totalAnswered >= 0.8,
  perfect_round:    (s) => (s.worldResults || []).some((stars) => stars === 3),
  boss_slayer:      (s) => (s.bossesDefeated || 0) > 0,
  full_journey:     (s) => Boolean(s.journeyComplete),
};

export function checkBadges(sessionState) {
  const existing = new Set(sessionState.badges || []);
  return BADGES.filter((b) => !existing.has(b.id) && (BADGE_TESTS[b.id] ? BADGE_TESTS[b.id](sessionState) : false));
}

export function scoreAnswer({ isCorrect, isFirstTry = true, streak = 0 }) {
  if (!isCorrect) return { xp: 0, newStreak: 0 };
  let xp = isFirstTry ? 10 : 5;
  const newStreak = streak + 1;
  if (newStreak >= 5 && newStreak % 5 === 0) xp += 5;
  return { xp, newStreak };
}

export function calcStars(correctCount, totalCount = 10) {
  const pct = totalCount > 0 ? correctCount / totalCount : 0;
  if (pct >= 0.9) return 3;
  if (pct >= 0.7) return 2;
  if (pct >= 0.5) return 1;
  return 0;
}

export function isWorldUnlocked() {
  return true;
}
