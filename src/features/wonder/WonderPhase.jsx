// src/features/wonder/WonderPhase.jsx
import React, { useEffect, useState } from 'react';
import { FloatingSymbols } from '../../components/FloatingSymbols.jsx';
import NumberLineDiagram from '../../components/NumberLineDiagram.jsx';
import { narrate, stopNarration, playClickSound } from '../../utils/audio.js';

const WONDER_EXAMPLES = [
  {
    id: 'run',
    label: '🏃 Fun Run',
    exact: '14.368 s',
    rounded: '14.4 s',
    placeText: 'Nearest Tenth',
    lower: '14.3',
    upper: '14.4',
    pos: 0.68,
    question: 'Leo ran the race in 14.368 seconds. How can we write it simpler for the scoreboard?',
  },
  {
    id: 'weather',
    label: '🌡️ Weather',
    exact: '22.7°C',
    rounded: '23°C',
    placeText: 'Nearest Whole °C',
    lower: '22',
    upper: '23',
    pos: 0.7,
    question: 'The thermometer reads 22.7°C, but the TV weather report says "about 23°C". Why?',
  },
  {
    id: 'book',
    label: '📚 Book Fair',
    exact: '$12.49',
    rounded: '$12',
    placeText: 'Nearest Dollar',
    lower: '12',
    upper: '13',
    pos: 0.49,
    question: 'A storybook costs $12.49. Rounded to the nearest whole dollar, why is it $12 instead of $13?',
  },
];

export function WonderPhase({ muted, onNext }) {
  const [idx, setIdx] = useState(0);
  const [reaction, setReaction] = useState(null);
  const item = WONDER_EXAMPLES[idx];

  useEffect(() => {
    if (!muted) {
      narrate(
        "Hmm, I wonder! Leo ran the race in 14.368 seconds. How could we write that time in a simpler way?",
        true
      );
    }
    return () => stopNarration();
  }, [muted]);

  const selectExample = (i) => {
    playClickSound();
    setIdx(i);
    setReaction(null);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <FloatingSymbols />

      <div className="w-full max-w-3xl glass-card flex flex-col items-center text-center fade-in-up z-20 my-auto py-3 sm:py-4 px-4 sm:px-6 border-2 border-purple-400/40 rounded-3xl shadow-2xl bg-[#160b38]/95 max-h-[calc(100dvh-var(--header-h,56px)-12px)] overflow-y-auto overflow-x-hidden justify-between gap-2">
        {/* Glowing Phase Band */}
        <div className="phase-band phase-band--wonder w-24 h-1.5 bg-purple-400 rounded-full shadow-[0_0_16px_rgba(192,132,252,0.8)] shrink-0" />

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xl sm:text-2xl">🔍</span>
          <span className="text-purple-300 font-display font-extrabold text-xs sm:text-sm tracking-wider uppercase">
            Phase 1: Wonder &amp; Curiosity
          </span>
        </div>

        {/* Example Switcher Pills */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 shrink-0">
          {WONDER_EXAMPLES.map((ex, i) => (
            <button
              key={ex.id}
              onClick={() => selectExample(i)}
              className={`px-3 py-1 rounded-full text-xs font-display font-extrabold border transition cursor-pointer ${
                i === idx
                  ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
                  : 'bg-white/5 text-slate-300 border-white/15 hover:bg-white/10'
              }`}
            >
              {ex.label}
            </button>
          ))}
        </div>

        <h2 className="font-display font-black text-lg sm:text-2xl text-purple-100 max-w-2xl leading-snug shrink-0">
          {item.question}
        </h2>

        {/* Feature Visual Box */}
        <div className="w-full bg-[#1e143c]/90 border border-purple-400/30 rounded-2xl p-2.5 sm:p-3 flex flex-col items-center shadow-xl shrink-0">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 mb-1">
            <span className="bg-white/10 border border-white/20 rounded-xl px-3 py-1 text-xs sm:text-sm font-mono font-black text-white">
              Exact: <span className="text-amber-300">{item.exact}</span>
            </span>
            <span className="text-cyan-300 font-black">≈</span>
            <span className="bg-emerald-950/80 border border-emerald-400/50 rounded-xl px-3 py-1 text-xs sm:text-sm font-mono font-black text-emerald-300">
              Rounded: {item.rounded} ({item.placeText})
            </span>
          </div>

          <div className="w-full max-w-xs flex items-center justify-center">
            <NumberLineDiagram
              lowerDisplay={item.lower}
              upperDisplay={item.upper}
              valueDisplay={item.exact.replace(/[$°C s]/g, '')}
              position={item.pos}
              animated
              compact
            />
          </div>

          {/* Curiosity Reaction Buttons */}
          <div className="flex items-center justify-center gap-2 mt-1">
            {[
              { emoji: '🤔', text: 'I Wonder!' },
              { emoji: '💡', text: 'I See It!' },
              { emoji: '😮', text: 'Cool!' },
            ].map((r, ri) => (
              <button
                key={r.text}
                onClick={() => {
                  playClickSound();
                  setReaction(ri);
                }}
                className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer flex items-center gap-1 ${
                  reaction === ri
                    ? 'bg-purple-600/60 border-amber-400 text-amber-200 scale-105'
                    : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                }`}
              >
                <span>{r.emoji}</span>
                <span>{r.text}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Mascot Thinking Bubble */}
        <div className="flex items-center gap-2.5 bg-[#14082c]/90 border border-purple-500/40 rounded-2xl px-3.5 py-1.5 shrink-0 max-w-xl shadow-md">
          <div className="w-8 h-8 rounded-xl bg-purple-500/30 text-purple-200 flex items-center justify-center font-bold text-base shrink-0">
            🦉
          </div>
          <p className="text-slate-100 text-xs sm:text-sm font-bold text-left leading-snug">
            "Rounding keeps a number close to the truth while making it easy to read and compare!"
          </p>
        </div>

        <button
          onClick={onNext}
          className="btn-gold text-xs sm:text-sm md:text-base font-black px-8 py-2.5 rounded-full flex items-center gap-2 cursor-pointer shadow-lg hover:scale-105 transition shrink-0"
        >
          <span>Explore the 3 Story Parts (A, B, C)</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}

export default WonderPhase;
