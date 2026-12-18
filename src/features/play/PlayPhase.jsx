// src/features/play/PlayPhase.jsx
// Matches reference zip's PlayPhase layout + fixes Boss Battle lives & Timed Challenge bugs.
import React, { useState, useEffect, useRef } from 'react';
import { FloatingSymbols } from '../../components/FloatingSymbols.jsx';
import { KingdomMap } from '../../components/gamification/KingdomMap.jsx';
import { BadgesModal } from '../../components/gamification/BadgesModal.jsx';
import { BossBattleModal } from '../../components/quiz/BossBattleModal.jsx';
import { FeedbackOverlay } from '../../components/FeedbackOverlay.jsx';
import QuestionCard from './QuestionCard.jsx';
import { WORLDS, PLAY_MODES, XP_REWARDS } from '../../config/worlds.config.js';
import { generateModeQuestions } from '../../core/questions/questionFactory.js';
import { calcStars } from '../../core/questions/questionBank.js';
import { playClickSound, playCorrectChime, playWrongTone, narrate } from '../../utils/audio.js';
import { bossBattleNarration, bossWinNarration } from '../../utils/narration.js';

export function PlayPhase({
  muted = false,
  xp = 0,
  streak = 0,
  badges = [],
  worldResults = Array(10).fill(null),
  onUpdateScore,
  onGoReflect,
}) {
  const [selectedMode, setSelectedMode] = useState('guided');
  const [activeWorld, setActiveWorld] = useState(null);
  const [pendingBossWorld, setPendingBossWorld] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [qIdx, setQIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [hintLevel, setHintLevel] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(60);
  const [correctInSession, setCorrectInSession] = useState(0);
  const [showBadgesModal, setShowBadgesModal] = useState(false);

  const timerRef = useRef(null);
  const correctRef = useRef(0);
  const totalStars = worldResults.reduce((a, b) => a + (b || 0), 0);
  const allWorldsCompleted = worldResults.every((r) => r != null && r > 0);

  // Timed Challenge: clean 60-second countdown across the round
  useEffect(() => {
    if (activeWorld === null || selectedMode !== 'timed' || feedback?.timedExpired) {
      clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          const q = questions[qIdx];
          setFeedback({
            status: 'wrong',
            timedExpired: true,
            title: "Time's Up! ⏱️",
            explanation: `You answered ${correctRef.current} out of ${questions.length} correctly! ${q ? q.explanation : ''}`,
            xpGained: 0,
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [activeWorld, selectedMode, feedback?.timedExpired, qIdx, questions]);

  const launchWorldSession = (worldIdx, modeId) => {
    const modeConfig = PLAY_MODES.find((m) => m.id === modeId) || PLAY_MODES[0];
    const qs = generateModeQuestions(worldIdx, modeConfig.questionCount, {
      excludeHard: modeId === 'guided',
    });

    setQuestions(qs);
    setQIdx(0);
    setSelectedOption(null);
    setFeedback(null);
    setHintLevel(0);
    setCorrectInSession(0);
    correctRef.current = 0;
    setTimeLeft(modeConfig.timeLimit || 60);
    setLives(3);
    setActiveWorld(worldIdx);
  };

  const handleWorldClick = (worldIdx) => {
    playClickSound();
    if (selectedMode === 'boss') {
      setPendingBossWorld(worldIdx);
    } else {
      launchWorldSession(worldIdx, selectedMode);
    }
  };

  const handleOptionSelect = (opt) => {
    if (selectedOption !== null || feedback !== null) return;
    playClickSound();
    setSelectedOption(opt);

    const q = questions[qIdx];
    const isCorrect = opt === q.correctAnswer;

    if (isCorrect) {
      playCorrectChime();
      const nextCorrect = correctInSession + 1;
      setCorrectInSession(nextCorrect);
      correctRef.current = nextCorrect;

      const streakBonus = streak + 1 >= 5 ? XP_REWARDS.STREAK_BONUS : XP_REWARDS.CORRECT;
      const modeBonus = selectedMode === 'timed' ? 5 : 0;
      const earnedXP = streakBonus + modeBonus;

      onUpdateScore({
        xpDelta: earnedXP,
        isCorrect: true,
      });

      setFeedback({
        status: 'correct',
        title: 'Spot On! 🎯',
        explanation: q.explanation,
        xpGained: earnedXP,
      });
    } else {
      playWrongTone();
      let nextLives = lives;
      if (selectedMode === 'boss') {
        nextLives = Math.max(0, lives - 1);
        setLives(nextLives);
      }

      onUpdateScore({
        xpDelta: 0,
        isCorrect: false,
      });

      setFeedback({
        status: 'wrong',
        title: selectedMode === 'boss' && nextLives <= 0 ? 'Out of Lives! 💔' : 'Clue Review 💡',
        explanation: q.explanation,
        xpGained: 0,
      });
    }
  };

  const finishSession = (finalCorrect) => {
    clearInterval(timerRef.current);
    const totalQ = questions.length || 1;
    const starsEarned = calcStars(finalCorrect, totalQ);
    const bossWon = selectedMode === 'boss' && lives > 0 && finalCorrect >= Math.ceil(totalQ * 0.5);

    if (!muted && bossWon) {
      narrate(bossWinNarration(), true);
    }

    onUpdateScore({
      xpDelta: bossWon ? XP_REWARDS.BOSS_WIN : 0,
      worldIdx: activeWorld,
      stars: starsEarned,
      bossWon,
    });

    setActiveWorld(null);
    setFeedback(null);
    setSelectedOption(null);
  };

  const handleNextQuestion = () => {
    playClickSound();
    const expired = feedback?.timedExpired;
    setFeedback(null);
    setSelectedOption(null);
    setHintLevel(0);

    if (expired || (selectedMode === 'boss' && lives <= 0)) {
      finishSession(correctInSession);
      return;
    }

    if (qIdx < questions.length - 1) {
      setQIdx((i) => i + 1);
    } else {
      finishSession(correctInSession);
    }
  };

  const handleUseHint = () => {
    playClickSound();
    setHintLevel((h) => Math.min(2, h + 1));
  };

  const currentQ = questions[qIdx];
  const activeWorldObj = activeWorld !== null ? WORLDS[activeWorld] : null;

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <FloatingSymbols />

      <div className="w-full max-w-6xl max-h-[calc(100dvh-var(--header-h,56px)-16px)] h-full glass-card flex flex-col items-center text-center fade-in-up z-20 my-auto py-3 sm:py-4 px-4 sm:px-6 overflow-hidden bg-[#160b38]/95 border-2 border-purple-400/40 rounded-3xl shadow-2xl">
        <div className="phase-band phase-band--play w-24 h-1.5 bg-emerald-400 rounded-full mb-2 shadow-[0_0_18px_rgba(52,211,153,0.85)] shrink-0" />

        {/* VIEW 1: WORLD MAP & MODE SELECTOR */}
        {activeWorld === null && (
          <div className="w-full flex flex-col items-center flex-1 min-h-0 overflow-hidden">
            <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-2.5 shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl sm:text-3xl">🎮</span>
                <div className="text-left">
                  <h2 className="font-display text-emerald-200 text-lg sm:text-2xl font-black leading-tight">
                    Practice Rounding Worlds
                  </h2>
                  <span className="text-xs font-extrabold text-emerald-300">
                    10 Worlds · 100 Grade 5 Rounding Questions
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowBadgesModal(true)}
                  className="bg-[#14082c]/90 border border-purple-400/40 rounded-full px-3 py-1 flex items-center gap-1.5 shadow-md cursor-pointer hover:border-amber-400 transition"
                >
                  <span className="text-sm">🎖️</span>
                  <span className="font-display font-black text-white text-xs sm:text-sm">
                    {badges.length} Badges
                  </span>
                </button>

                <div className="bg-[#14082c]/90 border border-emerald-400/40 rounded-full px-3 py-1 flex items-center gap-1.5 shadow-md">
                  <span className="text-amber-400 text-sm">⭐</span>
                  <span className="font-display font-black text-white text-xs sm:text-sm">
                    {totalStars} / 30
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onGoReflect}
                  className={`btn-gold text-xs font-black px-4 py-1.5 shadow-lg cursor-pointer ${
                    allWorldsCompleted ? 'animate-bounce' : ''
                  }`}
                >
                  Reflect 📝
                </button>
              </div>
            </div>

            {/* Mode Selector Tabs */}
            <div className="w-full max-w-3xl bg-[#120726]/80 border border-white/10 rounded-2xl p-1.5 mb-2.5 grid grid-cols-2 sm:grid-cols-4 gap-1.5 shrink-0">
              {PLAY_MODES.map((m) => {
                const isActive = selectedMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setSelectedMode(m.id);
                    }}
                    className={`py-1.5 px-2 rounded-xl font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      isActive
                        ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span>{m.icon}</span>
                    <span className="truncate">{m.name}</span>
                  </button>
                );
              })}
            </div>

            {/* 10 Worlds Grid */}
            <div className="w-full flex-1 min-h-0 overflow-y-auto">
              <KingdomMap worldResults={worldResults} onSelectWorld={handleWorldClick} />
            </div>
          </div>
        )}

        {/* VIEW 2: ACTIVE QUESTION SESSION */}
        {activeWorld !== null && currentQ && activeWorldObj && (
          <div className="w-full flex flex-col items-center flex-1 min-h-0 overflow-y-auto overflow-x-hidden justify-between gap-2">
            <div className="w-full max-w-4xl flex flex-wrap items-center justify-between border-b border-white/10 pb-2 shrink-0 gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    clearInterval(timerRef.current);
                    setActiveWorld(null);
                  }}
                  className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full transition cursor-pointer"
                >
                  ← Map
                </button>
                <div className="flex items-baseline gap-1.5 text-left">
                  <span className="font-display font-black text-sm sm:text-base text-white">
                    {activeWorldObj.emoji} {activeWorldObj.name}
                  </span>
                  <span className="text-[11px] font-bold text-slate-400 hidden sm:inline">
                    ({PLAY_MODES.find((m) => m.id === selectedMode)?.name})
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {selectedMode === 'boss' && (
                  <div className="flex items-center gap-1 bg-rose-950/70 border border-rose-400/40 px-2.5 py-0.5 rounded-full text-rose-300 text-xs font-bold">
                    <span>{'❤️'.repeat(lives)}{'🖤'.repeat(3 - lives)}</span>
                  </div>
                )}

                {selectedMode === 'timed' && (
                  <div
                    className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-black ${
                      timeLeft <= 10
                        ? 'bg-rose-950/80 border-rose-400 text-rose-300 animate-pulse'
                        : 'bg-white/10 border-white/20 text-amber-300'
                    }`}
                  >
                    <span>⏱️</span>
                    <span>{timeLeft}s</span>
                  </div>
                )}

                <div className="flex items-center gap-1 bg-[#14082c]/90 border border-amber-400/40 px-2.5 py-0.5 rounded-full text-xs font-black text-amber-300">
                  <span>🔥</span>
                  <span>{streak}</span>
                </div>

                <div className="bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-full text-xs font-black text-slate-200">
                  Q {qIdx + 1} / {questions.length}
                </div>

                <div className="hidden sm:flex items-center gap-1 bg-[#14082c]/90 border border-purple-400/40 px-2.5 py-0.5 rounded-full text-xs font-black text-purple-200">
                  <span>✨</span>
                  <span>{xp} XP</span>
                </div>
              </div>
            </div>

            <div className="w-full flex-1 min-h-0 flex flex-col items-center justify-center py-1">
              <QuestionCard
                question={currentQ}
                selectedOption={selectedOption}
                onSelectOption={handleOptionSelect}
                showHints={selectedMode === 'guided'}
                hintLevel={hintLevel}
                onUseHint={handleUseHint}
                disabled={selectedOption !== null}
                worldAccent={activeWorldObj.accent}
              />
            </div>
          </div>
        )}
      </div>

      {/* Boss Intro Modal */}
      {pendingBossWorld !== null && (
        <BossBattleModal
          isOpen
          boss={WORLDS[pendingBossWorld].boss}
          worldName={WORLDS[pendingBossWorld].name}
          lives={3}
          onClose={() => setPendingBossWorld(null)}
          onStart={() => {
            const target = pendingBossWorld;
            setPendingBossWorld(null);
            if (!muted) narrate(bossBattleNarration(), true);
            launchWorldSession(target, 'boss');
          }}
        />
      )}

      {/* Badges Modal */}
      {showBadgesModal && (
        <BadgesModal unlockedBadges={badges} onClose={() => setShowBadgesModal(false)} />
      )}

      {/* Feedback Overlay */}
      {feedback && (
        <FeedbackOverlay
          status={feedback.status}
          title={feedback.title}
          explanation={feedback.explanation}
          xpGained={feedback.xpGained}
          onNext={handleNextQuestion}
          nextLabel={
            feedback.timedExpired || (selectedMode === 'boss' && lives <= 0) || qIdx >= questions.length - 1
              ? 'Finish World ✓'
              : 'Next Question →'
          }
        />
      )}
    </div>
  );
}

export default PlayPhase;
