// src/features/reflect/ReflectPhase.jsx
// Matches reference zip's ReflectPhase + CelebrationScreen for Grade 5 Rounding Decimals.
import React, { useState, useEffect } from 'react';
import { FloatingSymbols } from '../../components/FloatingSymbols.jsx';
import { WORLDS } from '../../config/worlds.config.js';
import { launchConfetti } from '../../utils/confetti.js';
import { narrate, stopNarration, playClickSound, playCorrectChime, playWrongTone } from '../../utils/audio.js';

const RECAP_QUESTIONS = [
  {
    id: 'recap-a',
    prompt: 'On a number line, 11.50 sits exactly halfway between 11 and 12. What is 11.50 rounded to the nearest whole number?',
    options: [
      { text: '12 — When halfway (5 or .50), we round UP!', correct: true },
      { text: '11 — Because 11 is on the left side.', correct: false },
      { text: '11.5 — Whole numbers keep one decimal digit.', correct: false },
      { text: '10 — Round down to the nearest ten.', correct: false },
    ],
    explanation: 'By the standard rounding rule, 5 or more always rounds UP — so halfway (11.50) rounds up to 12!',
  },
  {
    id: 'recap-b',
    prompt: 'You want to round 3.462 kg of apples to the nearest tenth. Which digit is the deciding digit?',
    options: [
      { text: '6 (in the hundredths place) → rounds 3.462 up to 3.5 kg', correct: true },
      { text: '3 (in the ones place) → rounds down to 3.0 kg', correct: false },
      { text: '4 (in the tenths place) → rounds down to 3.4 kg', correct: false },
      { text: '2 (in the thousandths place) → rounds down to 3.4 kg', correct: false },
    ],
    explanation: 'Look one place to the RIGHT of the target place (tenths). That hundredths digit is 6 (≥ 5), so 3.462 rounds up to 3.5!',
  },
  {
    id: 'recap-c',
    prompt: 'The Fair hydration tank reads 2.974 L. What do you get when rounding 2.974 to the nearest tenth?',
    options: [
      { text: '3.0 L — The 7 pushes 9 tenths to 10 tenths, carrying 1 into the ones place!', correct: true },
      { text: '2.9 L — Because 9 cannot go any higher.', correct: false },
      { text: '2.10 L — Put 10 in the tenths place.', correct: false },
      { text: '2.97 L — Keep two decimal places for tenths.', correct: false },
    ],
    explanation: 'Rounding up a 9 carries 1 into the next place to the left! 2.9 + 0.1 = 3.0 L.',
  },
];

export function ReflectPhase({
  xp = 0,
  stars = 0,
  bestStreak = 0,
  worldResults = Array(10).fill(null),
  muted = false,
  onComplete,
}) {
  const [recapIdx, setRecapIdx] = useState(0);
  const [recapAnswers, setRecapAnswers] = useState({});
  const [recapCompleted, setRecapCompleted] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  const [recapFeedback, setRecapFeedback] = useState(null);

  const minLength = 10;
  const currentRecapQ = RECAP_QUESTIONS[recapIdx];
  const charCount = reflectionText.trim().length;

  useEffect(() => {
    if (!muted) {
      narrate('Reflect Phase! Consolidate your rounding decimals knowledge with Ollie the Owl.', true);
    }
    return () => stopNarration();
  }, [muted]);

  const handleRecapSelect = (opt) => {
    if (recapFeedback) return;
    playClickSound();
    setRecapAnswers((prev) => ({ ...prev, [currentRecapQ.id]: opt.text }));
    if (opt.correct) {
      playCorrectChime();
      setRecapFeedback({ status: 'correct', text: currentRecapQ.explanation });
    } else {
      playWrongTone();
      setRecapFeedback({ status: 'wrong', text: `Check the rule: ${currentRecapQ.explanation}` });
    }
  };

  const handleNextRecap = () => {
    playClickSound();
    setRecapFeedback(null);
    if (recapIdx < RECAP_QUESTIONS.length - 1) {
      setRecapIdx((i) => i + 1);
    } else {
      setRecapCompleted(true);
    }
  };

  const handleSubmit = () => {
    playClickSound();
    launchConfetti({ particleCount: 130, spread: 85 });
    onComplete?.();
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <FloatingSymbols />

      <div className="w-full max-w-4xl max-h-[calc(100dvh-var(--header-h,56px)-16px)] reflect-card bg-[#160b38]/95 border-2 border-purple-400/40 rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-md flex flex-col items-center fade-in-up z-20 my-auto overflow-y-auto">
        <div className="phase-band phase-band--reflect w-24 h-1.5 bg-indigo-400 rounded-full mb-2 shadow-[0_0_18px_rgba(129,140,248,0.85)] shrink-0" />

        <h2 className="font-display font-black text-xl sm:text-3xl text-white mb-3 flex items-center gap-2.5 shrink-0">
          <span className="text-2xl sm:text-4xl">🏆</span>
          <span>Rounding Debrief &amp; Scorecard</span>
        </h2>

        {/* PART 1: 3-QUESTION CONCEPTUAL RECAP */}
        {!recapCompleted && currentRecapQ && (
          <div className="w-full bg-[#1e1044]/95 border-2 border-purple-400/40 rounded-2xl p-4 sm:p-5 flex flex-col items-center gap-3.5 mb-2 shrink-0 fade-in-up">
            <div className="w-full flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-bold text-amber-300 uppercase tracking-wider">
                📝 Recap Quiz (Question {recapIdx + 1} of {RECAP_QUESTIONS.length})
              </span>
              <span className="text-xs text-slate-300 font-bold">
                Aligned with Sections A, B &amp; C
              </span>
            </div>

            <p className="font-display font-black text-base sm:text-xl text-white text-center leading-snug">
              {currentRecapQ.prompt}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
              {currentRecapQ.options.map((opt, oi) => {
                const isSelected = recapAnswers[currentRecapQ.id] === opt.text;
                const showResult = recapFeedback !== null;

                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={showResult}
                    onClick={() => handleRecapSelect(opt)}
                    className={`p-3 rounded-xl border-2 font-display text-xs sm:text-sm text-left transition cursor-pointer flex items-center justify-between ${
                      showResult
                        ? opt.correct
                          ? 'border-emerald-400 bg-emerald-950/80 text-white'
                          : isSelected
                          ? 'border-rose-400 bg-rose-950/80 text-white'
                          : 'border-white/10 bg-white/5 text-slate-400 opacity-60'
                        : 'border-white/15 bg-white/5 text-slate-200 hover:border-cyan-400'
                    }`}
                  >
                    <span className="flex-1 font-bold">{opt.text}</span>
                    <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs font-mono ml-2 shrink-0">
                      {String.fromCharCode(65 + oi)}
                    </span>
                  </button>
                );
              })}
            </div>

            {recapFeedback && (
              <div className="w-full flex flex-col sm:flex-row items-center justify-between mt-1 gap-2 bg-black/30 rounded-xl p-3 border border-white/10">
                <span
                  className={`text-xs sm:text-sm font-extrabold text-left ${
                    recapFeedback.status === 'correct' ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {recapFeedback.text}
                </span>
                <button
                  type="button"
                  onClick={handleNextRecap}
                  className="btn-gold text-xs sm:text-sm font-black py-2 px-5 rounded-full shrink-0 cursor-pointer"
                >
                  {recapIdx < RECAP_QUESTIONS.length - 1 ? 'Next Question →' : 'View Final Scorecard ✓'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* PART 2: SCORECARD & REFLECTION */}
        {recapCompleted && (
          <div className="w-full flex flex-col items-center fade-in-up">
            <div className="grid grid-cols-3 gap-3 w-full mb-3.5 shrink-0">
              <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-3 flex flex-col items-center text-center shadow-lg">
                <span className="text-2xl mb-0.5">✨</span>
                <span className="font-display font-black text-2xl sm:text-3xl text-amber-400">{xp}</span>
                <span className="text-xs font-black text-slate-200">Total XP</span>
              </div>

              <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-3 flex flex-col items-center text-center shadow-lg">
                <span className="text-2xl mb-0.5">⭐</span>
                <span className="font-display font-black text-2xl sm:text-3xl text-amber-400">{stars} / 30</span>
                <span className="text-xs font-black text-slate-200">Stars</span>
              </div>

              <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-3 flex flex-col items-center text-center shadow-lg">
                <span className="text-2xl mb-0.5">🔥</span>
                <span className="font-display font-black text-2xl sm:text-3xl text-amber-400">{bestStreak}</span>
                <span className="text-xs font-black text-slate-200">Best Streak</span>
              </div>
            </div>

            <div className="w-full flex flex-col items-center mb-3 shrink-0">
              <span className="text-xs font-black text-amber-400 tracking-wider uppercase mb-1.5">
                PRACTICE WORLD RESULTS
              </span>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 w-full">
                {WORLDS.map((w, idx) => {
                  const res = worldResults[idx];
                  return (
                    <div
                      key={w.id}
                      className="bg-[#1a0e42]/80 border border-purple-400/30 rounded-xl p-1.5 flex flex-col items-center justify-between text-center min-h-[48px]"
                    >
                      <span className="text-[11px] font-black text-slate-300">W{idx + 1}</span>
                      <span className="text-xs font-black text-amber-400 mt-0.5">
                        {res != null && res > 0 ? `${res}★` : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="w-full flex items-start gap-3 mb-4 shrink-0">
              <div className="w-12 h-12 rounded-full bg-[#1e0e4a] border-2 border-amber-400 flex items-center justify-center text-2xl shadow-lg shrink-0 mt-1">
                🦉
              </div>
              <div className="flex-1 flex flex-col text-left">
                <h3 className="font-display font-black text-sm sm:text-base text-white mb-1.5 leading-tight">
                  Tell Ollie the Owl: How do you decide whether to round a decimal up or down?
                </h3>
                <div className="w-full bg-[#0e0626] border-2 border-purple-400/40 rounded-2xl p-3 flex flex-col shadow-inner">
                  <textarea
                    rows="2"
                    value={reflectionText}
                    onChange={(e) => setReflectionText(e.target.value)}
                    placeholder="I look at the digit right after the target place..."
                    className="w-full bg-transparent text-sm sm:text-base font-bold text-white placeholder-slate-400 outline-none resize-none font-sans"
                  />
                  <div className="text-xs font-black text-slate-300 text-right mt-1">
                    {charCount} / {minLength} min characters
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={charCount < minLength}
              onClick={handleSubmit}
              className="btn-gold font-display font-black text-sm sm:text-base px-8 py-2.5 rounded-full shadow-[0_0_25px_rgba(250,204,21,0.65)] hover:scale-105 transition cursor-pointer shrink-0"
            >
              Complete Rounding Quest! 🎖️
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function CelebrationScreen({ xp, stars, bestStreak, onRestart }) {
  useEffect(() => {
    launchConfetti({ particleCount: 150, spread: 95 });
  }, []);

  return (
    <div className="w-screen h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden select-none z-20 bg-[#0c0424]">
      <FloatingSymbols />

      <div className="w-full max-w-md glass-card flex flex-col items-center text-center fade-in-up z-30 my-auto py-6 px-6 border-2 border-amber-400/50 rounded-3xl bg-[#160a36]/95 shadow-2xl">
        <span className="text-6xl mb-2 animate-bounce">🏆🦉</span>

        <div className="bg-[#1c0d38] border border-amber-400/40 text-amber-300 text-xs font-bold px-4 py-1 rounded-full mb-2">
          Grade 5 Math: Rounding Decimals Mastered!
        </div>

        <h1 className="font-display font-black text-2xl sm:text-3xl text-white mb-2">
          Rounding Champion!
        </h1>

        <p className="text-slate-300 text-xs sm:text-sm mb-4 leading-relaxed font-extrabold">
          Amazing work! You mastered number-line benchmarks, the 5-or-more deciding digit rule, and carry-over 9s across the Fun Run and School Fair!
        </p>

        <div className="grid grid-cols-3 gap-2.5 w-full mb-5">
          <div className="bg-[#1e1342] border border-purple-400/30 rounded-2xl p-2.5 text-center">
            <span className="text-[10px] text-slate-400 font-bold block">XP</span>
            <span className="font-display font-black text-xl text-amber-300">{xp}</span>
          </div>
          <div className="bg-[#1e1342] border border-purple-400/30 rounded-2xl p-2.5 text-center">
            <span className="text-[10px] text-slate-400 font-bold block">STARS</span>
            <span className="font-display font-black text-xl text-amber-300">{stars}/30</span>
          </div>
          <div className="bg-[#1e1342] border border-purple-400/30 rounded-2xl p-2.5 text-center">
            <span className="text-[10px] text-slate-400 font-bold block">STREAK</span>
            <span className="font-display font-black text-xl text-amber-300">{bestStreak}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onRestart}
          className="btn-gold font-display font-black text-base py-3 px-8 rounded-full shadow-xl hover:scale-105 transition cursor-pointer"
        >
          Play Again 🚀
        </button>
      </div>
    </div>
  );
}

export default ReflectPhase;
