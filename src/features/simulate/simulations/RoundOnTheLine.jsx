// src/features/simulate/simulations/RoundOnTheLine.jsx
// Station A: Trackside Timekeeper — Fun Run Number Line (Aligned with Story Section A)
import React, { useState } from 'react';
import { playClickSound, playCorrectChime, playWrongTone, narrate } from '../../../utils/audio.js';

const TRACK_MISSIONS = [
  {
    id: 'leo',
    runner: 'Leo',
    emoji: '🏃',
    event: '100m Fun Run Dash',
    valueStr: '14.368',
    valueNum: 14.368,
    unit: 's',
    placeLabel: 'nearest tenth',
    lower: '14.3',
    lowerNum: 14.3,
    mid: '14.35',
    upper: '14.4',
    upperNum: 14.4,
    pos: 0.68,
    correctSide: 'upper',
    distLeft: '0.068 s',
    distRight: '0.032 s',
    tip: '14.368 is past the halfway flag (14.35), so it sits closer to 14.4 s!',
  },
  {
    id: 'maya',
    runner: 'Maya',
    emoji: '👟',
    event: 'School Long Jump',
    valueStr: '4.28',
    valueNum: 4.28,
    unit: 'm',
    placeLabel: 'nearest whole metre',
    lower: '4',
    lowerNum: 4,
    mid: '4.5',
    upper: '5',
    upperNum: 5,
    pos: 0.28,
    correctSide: 'lower',
    distLeft: '0.28 m',
    distRight: '0.72 m',
    tip: '4.28 m is well before the 4.5 m halfway flag — only 0.28 m from 4 m!',
  },
  {
    id: 'sam',
    runner: 'Sam',
    emoji: '⏱️',
    event: 'Tie-Breaker Sprint (Halfway Rule!)',
    valueStr: '11.50',
    valueNum: 11.5,
    unit: 's',
    placeLabel: 'nearest whole second',
    lower: '11',
    lowerNum: 11,
    mid: '11.5',
    upper: '12',
    upperNum: 12,
    pos: 0.5,
    correctSide: 'upper',
    distLeft: '0.50 s',
    distRight: '0.50 s',
    tip: '11.50 s is right on the halfway flag! By the 5-or-more rule, halfway always rounds UP to 12 s!',
  },
];

export default function RoundOnTheLine({ onComplete, audioEnabled = true }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [selectedSide, setSelectedSide] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [showRuler, setShowRuler] = useState(true);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const mission = TRACK_MISSIONS[roundIdx];
  const isCorrect = selectedSide === mission.correctSide;

  const x1 = 76;
  const x2 = 544;
  const midX = (x1 + x2) / 2;
  const markerX = x1 + (x2 - x1) * mission.pos;

  const handleSelectSide = (side) => {
    if (confirmed) return;
    playClickSound();
    setSelectedSide(side);
  };

  const handleCheck = () => {
    if (!selectedSide || confirmed) return;
    setConfirmed(true);
    setAnsweredCount((c) => c + 1);
    if (isCorrect) {
      playCorrectChime();
      setScore((s) => s + 1);
      if (audioEnabled) {
        narrate(`Spot on! ${mission.valueStr} ${mission.unit} rounds to ${mission.correctSide === 'upper' ? mission.upper : mission.lower} ${mission.unit}.`, true);
      }
    } else {
      playWrongTone();
      if (audioEnabled) {
        narrate(`Look closely at the halfway flag. ${mission.tip}`, true);
      }
    }
  };

  const handleNext = () => {
    playClickSound();
    if (roundIdx + 1 < TRACK_MISSIONS.length) {
      setRoundIdx((i) => i + 1);
      setSelectedSide(null);
      setConfirmed(false);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    playClickSound();
    setRoundIdx(0);
    setSelectedSide(null);
    setConfirmed(false);
    setScore(0);
    setAnsweredCount(0);
    setFinished(false);
  };

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white select-none overflow-y-auto overflow-x-hidden">
      {/* 1. Mission Header Banner */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 shadow-md shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-2">
            <span className="text-xl">{mission.emoji}</span>
            <span className="font-display font-black text-xs sm:text-sm text-cyan-300">
              {mission.runner} · {mission.event}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold text-slate-200 bg-white/10 px-2.5 py-0.5 rounded-full">
              Task {roundIdx + 1} of {TRACK_MISSIONS.length}
            </span>
            <span className="text-[11px] font-mono font-bold text-amber-300 bg-amber-400/15 px-2.5 py-0.5 rounded-full border border-amber-400/40">
              Score: {score} / {answeredCount}
            </span>
          </div>
        </div>
        <p className="text-xs sm:text-sm font-bold text-slate-100">
          Stopwatch shows <span className="text-amber-300 font-mono font-black">{mission.valueStr} {mission.unit}</span>. Round to the{' '}
          <span className="text-cyan-300 font-black">{mission.placeLabel}</span> by tapping the closer benchmark flag!
        </p>
      </div>

      {/* 2. Interactive Fun Run Track Scene SVG */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 shadow-md flex flex-col gap-1.5 shrink-0">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-display font-black text-amber-300 uppercase tracking-wider">
            Fun Run Track Ruler
          </span>
          <button
            type="button"
            onClick={() => {
              playClickSound();
              setShowRuler((v) => !v);
            }}
            className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-cyan-200 border border-cyan-400/30 cursor-pointer transition"
          >
            {showRuler ? '👁️ Hide 10-Tick Ruler' : '📏 Show 10-Tick Ruler'}
          </button>
        </div>

        <svg
          viewBox="0 0 620 172"
          className="w-full h-auto max-h-[168px] rounded-xl bg-[#0d0524] border border-white/10"
          role="img"
          aria-label={`Track number line from ${mission.lower} to ${mission.upper} with ${mission.valueStr}`}
        >
          <defs>
            <linearGradient id="trackSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1044" />
              <stop offset="100%" stopColor="#11082b" />
            </linearGradient>
            <linearGradient id="trackLane" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9f1239" />
              <stop offset="100%" stopColor="#881337" />
            </linearGradient>
          </defs>

          <rect width="620" height="108" fill="url(#trackSky)" />
          <rect x="0" y="108" width="620" height="64" fill="url(#trackLane)" />
          <line x1="0" y1="108" x2="620" y2="108" stroke="#fda4af" strokeWidth="2" opacity="0.5" />

          {/* Stadium Pennants */}
          <path d="M20 14 Q310 30 600 14" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
          {[90, 170, 250, 330, 410, 490, 560].map((px, pi) => (
            <polygon
              key={px}
              points={`${px - 8},19 ${px + 8},19 ${px},32`}
              fill={['#facc15', '#38bdf8', '#4ade80', '#fb7185'][pi % 4]}
              opacity="0.7"
            />
          ))}

          {/* Track Benchmark Line */}
          <line x1={x1} y1="126" x2={x2} y2="126" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />

          {/* Optional 10-tick ruler */}
          {showRuler &&
            [0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.9].map((t) => {
              const tx = x1 + (x2 - x1) * t;
              return (
                <line
                  key={t}
                  x1={tx}
                  y1="118"
                  x2={tx}
                  y2="134"
                  stroke="rgba(255,255,255,0.55)"
                  strokeWidth="2"
                />
              );
            })}

          {/* Halfway Flag */}
          <line x1={midX} y1="78" x2={midX} y2="136" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="4 3" />
          <rect x={midX - 42} y="56" width="84" height="22" rx="8" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="1.5" />
          <text x={midX} y="71" textAnchor="middle" fill="#bae6fd" fontSize="11" fontWeight="900" fontFamily="Nunito, sans-serif">
            Half: {mission.mid}
          </text>

          {/* Post-confirm distance comparison arrows */}
          {confirmed && (
            <>
              <line x1={x1 + 32} y1="148" x2={markerX - 6} y2="148" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 2" />
              <text x={(x1 + markerX) / 2} y="163" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="800">
                ← {mission.distLeft}
              </text>
              <line x1={markerX + 6} y1="148" x2={x2 - 32} y2="148" stroke="#4ade80" strokeWidth="2" strokeDasharray="3 2" />
              <text x={(markerX + x2) / 2} y="163" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800">
                {mission.distRight} →
              </text>
            </>
          )}

          {/* Runner Value Pin */}
          <line x1={markerX} y1="42" x2={markerX} y2="122" stroke="#facc15" strokeWidth="2.5" />
          <rect
            x={Math.min(520, Math.max(18, markerX - 46))}
            y="14"
            width="92"
            height="28"
            rx="10"
            fill="#facc15"
            stroke="#fef08a"
            strokeWidth="2"
          />
          <text
            x={Math.min(566, Math.max(64, markerX))}
            y="33"
            textAnchor="middle"
            fill="#0f172a"
            fontSize="14"
            fontWeight="900"
            fontFamily="monospace"
          >
            {mission.valueStr} {mission.unit}
          </text>
          <circle cx={markerX} cy="126" r="8" fill="#facc15" stroke="#ffffff" strokeWidth="2.5" />

          {/* Clickable Left Benchmark Flag */}
          <g onClick={() => handleSelectSide('lower')} style={{ cursor: confirmed ? 'default' : 'pointer' }}>
            <line x1={x1} y1="74" x2={x1} y2="126" stroke="#ffffff" strokeWidth="3" />
            <rect
              x={x1 - 44}
              y="108"
              width="88"
              height="34"
              rx="17"
              fill={
                confirmed
                  ? mission.correctSide === 'lower'
                    ? '#00e676'
                    : selectedSide === 'lower'
                    ? '#ff5252'
                    : '#1e3a8a'
                  : selectedSide === 'lower'
                  ? '#facc15'
                  : '#1d4ed8'
              }
              stroke="#ffffff"
              strokeWidth="2.5"
            />
            <text
              x={x1}
              y="130"
              textAnchor="middle"
              fill={selectedSide === 'lower' || (confirmed && mission.correctSide === 'lower') ? '#0f172a' : '#ffffff'}
              fontSize="15"
              fontWeight="900"
              fontFamily="Fredoka, Nunito, sans-serif"
            >
              {mission.lower} {mission.unit}
            </text>
          </g>

          {/* Clickable Right Benchmark Flag */}
          <g onClick={() => handleSelectSide('upper')} style={{ cursor: confirmed ? 'default' : 'pointer' }}>
            <line x1={x2} y1="74" x2={x2} y2="126" stroke="#ffffff" strokeWidth="3" />
            <rect
              x={x2 - 44}
              y="108"
              width="88"
              height="34"
              rx="17"
              fill={
                confirmed
                  ? mission.correctSide === 'upper'
                    ? '#00e676'
                    : selectedSide === 'upper'
                    ? '#ff5252'
                    : '#1e3a8a'
                  : selectedSide === 'upper'
                  ? '#facc15'
                  : '#1d4ed8'
              }
              stroke="#ffffff"
              strokeWidth="2.5"
            />
            <text
              x={x2}
              y="130"
              textAnchor="middle"
              fill={selectedSide === 'upper' || (confirmed && mission.correctSide === 'upper') ? '#0f172a' : '#ffffff'}
              fontSize="15"
              fontWeight="900"
              fontFamily="Fredoka, Nunito, sans-serif"
            >
              {mission.upper} {mission.unit}
            </text>
          </g>
        </svg>
      </div>

      {/* 3. Tactile Benchmark Choice Buttons & Feedback */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 shadow-md shrink-0 flex flex-col gap-2">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={confirmed}
            onClick={() => handleSelectSide('lower')}
            className={`p-2.5 rounded-xl border-2 font-display font-black text-sm flex items-center justify-between transition cursor-pointer ${
              confirmed
                ? mission.correctSide === 'lower'
                  ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200'
                  : selectedSide === 'lower'
                  ? 'bg-rose-950/90 border-rose-400 text-rose-200'
                  : 'bg-white/5 border-white/10 text-slate-400 opacity-60'
                : selectedSide === 'lower'
                ? 'bg-amber-400/20 border-amber-400 text-amber-200 ring-2 ring-amber-400/40'
                : 'bg-white/5 hover:bg-white/10 border-white/20 text-white'
            }`}
          >
            <span>⬅ Round Down</span>
            <span className="font-mono text-base">{mission.lower} {mission.unit}</span>
          </button>

          <button
            type="button"
            disabled={confirmed}
            onClick={() => handleSelectSide('upper')}
            className={`p-2.5 rounded-xl border-2 font-display font-black text-sm flex items-center justify-between transition cursor-pointer ${
              confirmed
                ? mission.correctSide === 'upper'
                  ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200'
                  : selectedSide === 'upper'
                  ? 'bg-rose-950/90 border-rose-400 text-rose-200'
                  : 'bg-white/5 border-white/10 text-slate-400 opacity-60'
                : selectedSide === 'upper'
                ? 'bg-amber-400/20 border-amber-400 text-amber-200 ring-2 ring-amber-400/40'
                : 'bg-white/5 hover:bg-white/10 border-white/20 text-white'
            }`}
          >
            <span>Round Up ➡</span>
            <span className="font-mono text-base">{mission.upper} {mission.unit}</span>
          </button>
        </div>

        {!confirmed ? (
          <button
            type="button"
            disabled={!selectedSide}
            onClick={handleCheck}
            className="btn-gold w-full py-2 text-sm font-black rounded-full"
          >
            Post to Track Board ✓
          </button>
        ) : !finished ? (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 bg-[#0b041c] border border-white/15 rounded-xl px-3 py-2">
            <span className={`text-xs font-extrabold text-left ${isCorrect ? 'text-emerald-300' : 'text-amber-300'}`}>
              {isCorrect ? `✓ ${mission.tip}` : `💡 ${mission.tip}`}
            </span>
            <button
              type="button"
              onClick={handleNext}
              className="btn-gold text-xs py-1.5 px-5 rounded-full shrink-0"
            >
              {roundIdx + 1 >= TRACK_MISSIONS.length ? 'See Station Summary ⭐' : 'Next Runner →'}
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-950/90 border-2 border-emerald-400/60 rounded-xl px-3 py-2 fade-in-up">
            <span className="text-xs sm:text-sm font-black text-emerald-300">
              ✓ Station A Complete! ({score}/{TRACK_MISSIONS.length} accurate) — Closer benchmark wins!
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRestart}
                className="btn-secondary text-xs py-1 px-3 rounded-full"
              >
                Replay
              </button>
              <button
                type="button"
                onClick={() => onComplete?.(score)}
                className="btn-gold text-xs py-1.5 px-4 rounded-full"
              >
                Complete Station A ✓
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
