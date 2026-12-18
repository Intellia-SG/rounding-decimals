// src/features/simulate/simulations/RoundItOut.jsx
// Station C: Official Results & Receipt Desk — Round & Audit (Aligned with Story Section C)
import React, { useState } from 'react';
import NumberPad from '../../../components/NumberPad.jsx';
import PlaceValueChart from '../../../components/PlaceValueChart.jsx';
import { isValidDecimalInput } from '../../../core/decimals/rounding.js';
import { playClickSound, playCorrectChime, playWrongTone, narrate } from '../../../utils/audio.js';

const DESK_ENTRIES = [
  {
    id: 'sprint',
    label: "🏃 Leo's Fun Run Sprint",
    raw: '14.368',
    whole: 14,
    frac: '368',
    unit: 's',
    prefix: '',
    place: 2,
    placeLabel: 'nearest hundredth',
    expectedDisplay: '14.37',
    expectedNum: 14.37,
    diff: '0.002 s',
    note: 'Thousandths digit is 8 (≥ 5), so 14.368 rounds up to 14.37 s!',
  },
  {
    id: 'tank',
    label: '💧 Hydration Tank (Tricky 9!)',
    raw: '2.974',
    whole: 2,
    frac: '974',
    unit: 'L',
    prefix: '',
    place: 1,
    placeLabel: 'nearest tenth',
    expectedDisplay: '3.0',
    expectedNum: 3.0,
    diff: '0.026 L',
    note: 'Hundredths is 7 (≥ 5), pushing 9 tenths to 10 tenths — carrying 1 whole to make 3.0 L!',
  },
  {
    id: 'receipt',
    label: '🧾 Bake Sale Receipt Total',
    raw: '7.849',
    whole: 7,
    frac: '849',
    unit: '',
    prefix: '$',
    place: 2,
    placeLabel: 'nearest hundredth (cent)',
    expectedDisplay: '7.85',
    expectedNum: 7.85,
    diff: '$0.001',
    note: 'Thousandths digit is 9 (≥ 5), so $7.849 rounds up to $7.85!',
  },
];

export default function RoundItOut({ onComplete, audioEnabled = true }) {
  const [entryIdx, setEntryIdx] = useState(0);
  const [value, setValue] = useState('');
  const [showGuide, setShowGuide] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [resultsMap, setResultsMap] = useState({});
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const entry = DESK_ENTRIES[entryIdx];
  const validInput = isValidDecimalInput(value);
  const isCorrect = validInput && Math.abs(Number(value) - entry.expectedNum) < 1e-9;

  const handleSubmit = () => {
    if (!validInput || confirmed) return;
    setConfirmed(true);
    setAnsweredCount((c) => c + 1);
    setResultsMap((prev) => ({
      ...prev,
      [entry.id]: `${entry.prefix}${entry.expectedDisplay}${entry.unit ? ` ${entry.unit}` : ''}`,
    }));

    if (isCorrect) {
      playCorrectChime();
      setScore((s) => s + 1);
      if (audioEnabled) {
        narrate(`Audited and verified! ${entry.note}`, true);
      }
    } else {
      playWrongTone();
      if (audioEnabled) {
        narrate(`Not quite! ${entry.note}`, true);
      }
    }
  };

  const handleNext = () => {
    playClickSound();
    if (entryIdx + 1 < DESK_ENTRIES.length) {
      setEntryIdx((i) => i + 1);
      setValue('');
      setConfirmed(false);
      setShowGuide(false);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    playClickSound();
    setEntryIdx(0);
    setValue('');
    setShowGuide(false);
    setConfirmed(false);
    setResultsMap({});
    setScore(0);
    setAnsweredCount(0);
    setFinished(false);
  };

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white select-none overflow-y-auto overflow-x-hidden">
      {/* 1. Desk Header */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2 shadow-md shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-2">
            <span className="text-lg">📋</span>
            <span className="font-display font-black text-xs sm:text-sm text-cyan-300">
              Official Results &amp; Receipt Audit ({entryIdx + 1} of {DESK_ENTRIES.length})
            </span>
          </div>
          <span className="text-[11px] font-mono font-bold text-amber-300 bg-amber-400/15 px-2.5 py-0.5 rounded-full border border-amber-400/40">
            Score: {score} / {answeredCount}
          </span>
        </div>
        <p className="text-xs font-bold text-slate-200">
          Round <span className="text-amber-300 font-mono font-black">{entry.prefix}{entry.raw} {entry.unit}</span> to the{' '}
          <span className="text-cyan-300 font-black">{entry.placeLabel}</span>. Type with the pad or your keyboard!
        </p>
      </div>

      {/* 2. Two-Column Desk Workbench */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 flex-1 min-h-0">
        {/* Left: Live Official Clipboard & Guide */}
        <div className="md:col-span-6 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 shadow-md flex flex-col justify-between gap-2">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-display font-black text-amber-300 uppercase">
                Official Clipboard
              </span>
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setShowGuide((g) => !g);
                }}
                className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-cyan-200 border border-cyan-400/30 cursor-pointer"
              >
                {showGuide ? 'Hide Place Guide' : '💡 Place Guide'}
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              {DESK_ENTRIES.map((e, i) => {
                const isActive = i === entryIdx;
                const doneVal = resultsMap[e.id];
                return (
                  <div
                    key={e.id}
                    className={`rounded-xl px-2.5 py-1.5 border flex items-center justify-between text-xs ${
                      doneVal
                        ? 'bg-emerald-950/50 border-emerald-400/50 text-emerald-200'
                        : isActive
                        ? 'bg-purple-900/50 border-amber-400 text-white'
                        : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-bold truncate">{e.label}</p>
                      <p className="text-[10px] font-mono text-slate-300">
                        Raw: {e.prefix}{e.raw} {e.unit} ({e.placeLabel})
                      </p>
                    </div>
                    <span className="font-mono font-black text-xs shrink-0 ml-2">
                      {doneVal ? `✓ ${doneVal}` : isActive ? '⏳ Editing' : 'Pending'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {showGuide && (
            <div className="bg-[#0b041c] border border-cyan-400/30 rounded-xl p-2">
              <PlaceValueChart whole={entry.whole} frac={entry.frac} place={entry.place} compact />
            </div>
          )}

          {confirmed && (
            <div
              className={`rounded-xl p-2 border text-xs font-bold ${
                isCorrect
                  ? 'bg-emerald-950/80 border-emerald-400/60 text-emerald-200'
                  : 'bg-rose-950/80 border-rose-400/60 text-rose-200'
              }`}
            >
              <p className="font-black mb-0.5">
                {isCorrect ? '✓ Verified!' : `✗ Official Answer: ${entry.prefix}${entry.expectedDisplay} ${entry.unit}`}
              </p>
              <p className="text-[11px] leading-snug">{entry.note}</p>
              <p className="text-[10px] font-mono text-cyan-300 mt-1">
                Truth Audit: difference is only {entry.diff}!
              </p>
            </div>
          )}
        </div>

        {/* Right: Number Pad & Equation */}
        <div className="md:col-span-6 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 shadow-md flex flex-col items-center justify-center gap-2">
          <div className="flex items-center justify-center gap-2 font-display font-black text-lg sm:text-xl">
            <span className="text-white font-mono">{entry.prefix}{entry.raw}</span>
            <span className="text-cyan-300">≈</span>
            <span className="px-3 py-0.5 rounded-xl bg-[#0b041c] border-2 border-dashed border-amber-400/60 text-amber-300 font-mono min-w-[68px] text-center">
              {entry.prefix}{value || '?'}
            </span>
          </div>

          {!confirmed ? (
            <NumberPad value={value} onChange={setValue} onSubmit={handleSubmit} />
          ) : !finished ? (
            <div className="w-full flex flex-col items-center gap-2 py-2">
              <div className="text-3xl">{isCorrect ? '🏆' : '🦉'}</div>
              <p className="text-xs text-slate-200 text-center font-bold">
                {entryIdx + 1 >= DESK_ENTRIES.length
                  ? 'All 3 Official Board entries audited!'
                  : 'Ready for the next entry on the clipboard?'}
              </p>
              <button type="button" onClick={handleNext} className="btn-gold w-full py-2 text-sm rounded-full">
                {entryIdx + 1 >= DESK_ENTRIES.length ? 'View Audit Summary ⭐' : 'Next Entry →'}
              </button>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center gap-2 bg-emerald-950/90 border-2 border-emerald-400/60 rounded-2xl p-3 text-center fade-in-up">
              <span className="text-2xl">🎖️</span>
              <span className="text-xs sm:text-sm font-black text-emerald-300">
                Station C Complete! ({score}/{DESK_ENTRIES.length} audited)
              </span>
              <div className="flex items-center gap-2 w-full justify-center">
                <button type="button" onClick={handleRestart} className="btn-secondary text-xs py-1.5 px-4 rounded-full">
                  Replay
                </button>
                <button type="button" onClick={() => onComplete?.(score)} className="btn-gold text-xs py-1.5 px-5 rounded-full">
                  Complete Station C ✓
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
