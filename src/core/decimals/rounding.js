// src/core/decimals/rounding.js
//
// Shared decimal-rounding engine. All rounding is done on STRING digits
// (never on raw floats) so results are always exact — no 0.1 + 0.2 style
// floating-point surprises, and no confusion for a Grade 5 learner.
//
// place: 0 = nearest whole number, 1 = nearest tenth, 2 = nearest hundredth

export const PLACE_NAMES = { 0: 'whole number', 1: 'tenth', 2: 'hundredth' };
export const PLACE_DP    = { 0: 0, 1: 1, 2: 2 }; // decimal places kept in the rounded result

export function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Build a random decimal as { whole, frac } — frac is a STRING of digits
 * (e.g. "482"), so leading/trailing zeros are never lost.
 */
export function makeDecimal(fracDigitsCount, wholeMin = 1, wholeMax = 99) {
  const whole = randInt(wholeMin, wholeMax);
  let frac = Array.from({ length: fracDigitsCount }, () => randInt(0, 9)).join('');
  return { whole, frac };
}

export function decimalValue({ whole, frac }) {
  return Number(frac ? `${whole}.${frac}` : `${whole}`);
}

export function decimalDisplay({ whole, frac }) {
  return frac ? `${whole}.${frac}` : `${whole}`;
}

// Add 1 to the last digit of `kept`, carrying into `whole` as needed.
function incrementAt(whole, kept) {
  if (!kept.length) return { whole: whole + 1, frac: '' };
  const digits = kept.split('').map(Number);
  let carry = 1;
  for (let i = digits.length - 1; i >= 0 && carry; i--) {
    digits[i] += carry;
    if (digits[i] === 10) { digits[i] = 0; carry = 1; } else { carry = 0; }
  }
  return { whole: whole + carry, frac: digits.join('') };
}

function formatResult({ whole, frac }, place) {
  return place === 0 ? `${whole}` : `${whole}.${frac.padEnd(place, '0')}`;
}

/**
 * Round { whole, frac } to `place` (0/1/2). Returns the exact result plus
 * the "deciding digit" (the digit right after the target place) so the
 * UI/explanations can show *why* it rounded the way it did.
 */
export function roundDecimal({ whole, frac }, place) {
  const padded = frac.padEnd(place + 1, '0');
  const kept = padded.slice(0, place);
  const decidingDigit = Number(padded.charAt(place));
  const roundUp = decidingDigit >= 5;
  const result = roundUp ? incrementAt(whole, kept) : { whole, frac: kept };
  const display = formatResult(result, place);
  return { value: Number(display), display, decidingDigit, roundUp };
}

/**
 * The two "friendly" neighbours of a decimal at a given place — i.e. the
 * number rounded down (lower) and rounded up (upper). Used to draw number
 * lines and to build realistic wrong-answer options.
 */
export function boundsForPlace({ whole, frac }, place) {
  const padded = frac.padEnd(place + 1, '0');
  const kept = padded.slice(0, place);
  const lower = { whole, frac: kept };
  const upper = incrementAt(whole, kept);
  const lowerDisplay = formatResult(lower, place);
  const upperDisplay = formatResult(upper, place);
  return {
    lowerDisplay,
    upperDisplay,
    lowerValue: Number(lowerDisplay),
    upperValue: Number(upperDisplay),
  };
}

/** Fraction 0..1 of how far `value` sits between lowerValue and upperValue. */
export function positionBetween(value, lowerValue, upperValue) {
  if (upperValue === lowerValue) return 0.5;
  return Math.min(1, Math.max(0, (value - lowerValue) / (upperValue - lowerValue)));
}

/**
 * Generate up to 4 plausible multiple-choice options (always includes the
 * correct display string). Seeds with the common student mistakes — the
 * un-rounded lower/upper neighbours — then fills with nearby numeric
 * tweaks at the same decimal precision.
 */
export function roundingOptions(correctDisplay, place, seeds = []) {
  const dp = PLACE_DP[place];
  const fmt = (v) => (dp === 0 ? `${Math.round(v)}` : v.toFixed(dp));
  const step = dp === 0 ? 1 : Number((1 / Math.pow(10, dp)).toFixed(dp));

  const opts = new Set([correctDisplay]);
  seeds.forEach((s) => opts.add(s));

  const correctVal = Number(correctDisplay);
  const offsets = shuffleArray([step, -step, step * 2, -step * 2, step * 3, -step * 3]);
  for (const off of offsets) {
    if (opts.size >= 4) break;
    const c = Number((correctVal + off).toFixed(dp));
    if (c >= 0) opts.add(fmt(c));
  }
  let guard = 0;
  while (opts.size < 4 && guard < 20) {
    guard++;
    const c = Number((correctVal + (Math.random() > 0.5 ? 1 : -1) * step * randInt(4, 9)).toFixed(dp));
    if (c >= 0) opts.add(fmt(c));
  }

  // Trim to exactly 4, always keeping the correct answer.
  const rest = [...opts].filter((o) => o !== correctDisplay);
  const final = shuffleArray(rest).slice(0, 3);
  final.push(correctDisplay);
  return shuffleArray(final);
}

/** Plain numeric distractors (used for place-value digit questions 0-9). */
export function digitOptions(correctDigit) {
  const opts = new Set([correctDigit]);
  while (opts.size < 4) opts.add(randInt(0, 9));
  return shuffleArray([...opts]);
}
