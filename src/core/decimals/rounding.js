// src/core/decimals/rounding.js
//
// Shared decimal-rounding engine. All rounding is done on STRING digits
// (never on raw floats) so results are always exact — no 0.1 + 0.2 style
// floating-point surprises, and no confusion for a Grade 5 learner.
//
// place: 0 = nearest whole number, 1 = nearest tenth, 2 = nearest hundredth

export const PLACE_NAMES = { 0: 'whole number', 1: 'tenth', 2: 'hundredth' };
export const PLACE_DP = { 0: 0, 1: 1, 2: 2 };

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

export function makeDecimal(fracDigitsCount, wholeMin = 1, wholeMax = 99) {
  const whole = randInt(wholeMin, wholeMax);
  const frac = Array.from({ length: fracDigitsCount }, () => randInt(0, 9)).join('');
  return { whole, frac };
}

export function decimalValue({ whole, frac }) {
  return Number(frac ? `${whole}.${frac}` : `${whole}`);
}

export function decimalDisplay({ whole, frac }) {
  return frac ? `${whole}.${frac}` : `${whole}`;
}

export function parseDecimalParts(str) {
  const clean = String(str).trim();
  const [wStr = '0', fStr = ''] = clean.split('.');
  return { whole: Number(wStr) || 0, frac: fStr };
}

function incrementAt(whole, kept) {
  if (!kept.length) return { whole: whole + 1, frac: '' };
  const digits = kept.split('').map(Number);
  let carry = 1;
  for (let i = digits.length - 1; i >= 0 && carry; i--) {
    digits[i] += carry;
    if (digits[i] === 10) {
      digits[i] = 0;
      carry = 1;
    } else {
      carry = 0;
    }
  }
  return { whole: whole + carry, frac: digits.join('') };
}

function formatResult({ whole, frac }, place) {
  return place === 0 ? `${whole}` : `${whole}.${frac.padEnd(place, '0')}`;
}

export function roundDecimal({ whole, frac }, place) {
  const padded = (frac || '').padEnd(place + 1, '0');
  const kept = padded.slice(0, place);
  const decidingDigit = Number(padded.charAt(place));
  const roundUp = decidingDigit >= 5;
  const result = roundUp ? incrementAt(whole, kept) : { whole, frac: kept };
  const display = formatResult(result, place);
  return { value: Number(display), display, decidingDigit, roundUp };
}

export function boundsForPlace({ whole, frac }, place) {
  const padded = (frac || '').padEnd(place + 1, '0');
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

export function positionBetween(value, lowerValue, upperValue) {
  if (upperValue === lowerValue) return 0.5;
  return Math.min(1, Math.max(0, (value - lowerValue) / (upperValue - lowerValue)));
}

export function isValidDecimalInput(str) {
  if (!str) return false;
  return /^\d+(\.\d+)?$/.test(String(str).trim());
}

export function roundingOptions(correctDisplay, place, seeds = []) {
  const dp = PLACE_DP[place];
  const fmt = (v) => (dp === 0 ? `${Math.round(v)}` : v.toFixed(dp));
  const step = dp === 0 ? 1 : Number((1 / Math.pow(10, dp)).toFixed(dp));

  const opts = new Set([correctDisplay]);
  const seenValues = new Set([Number(correctDisplay)]);

  for (const s of seeds) {
    if (s == null) continue;
    const num = Number(s);
    if (!seenValues.has(num)) {
      opts.add(s);
      seenValues.add(num);
    }
  }

  const correctVal = Number(correctDisplay);
  const offsets = shuffleArray([step, -step, step * 2, -step * 2, step * 3, -step * 3]);
  for (const off of offsets) {
    if (opts.size >= 4) break;
    const c = Number((correctVal + off).toFixed(dp));
    if (c >= 0 && !seenValues.has(c)) {
      opts.add(fmt(c));
      seenValues.add(c);
    }
  }

  let guard = 0;
  while (opts.size < 4 && guard < 30) {
    guard++;
    const c = Number((correctVal + (Math.random() > 0.5 ? 1 : -1) * step * randInt(4, 12)).toFixed(dp));
    if (c >= 0 && !seenValues.has(c)) {
      opts.add(fmt(c));
      seenValues.add(c);
    }
  }

  const rest = [...opts].filter((o) => o !== correctDisplay);
  const final = shuffleArray(rest).slice(0, 3);
  final.push(correctDisplay);
  return shuffleArray(final);
}

export function digitOptions(correctDigit) {
  const opts = new Set([String(correctDigit)]);
  while (opts.size < 4) opts.add(String(randInt(0, 9)));
  return shuffleArray([...opts]);
}
