// src/features/simulate/simulations/PlaceValueSpotlight.jsx
// Station B: School Fair Stall — Select Items from Stall Image & Spotlight Deciding Digit (Aligned with Story Section B)
import React, { useState } from 'react';
import PlaceValueChart from '../../../components/PlaceValueChart.jsx';
import { playClickSound, playCorrectChime, playWrongTone, narrate } from '../../../utils/audio.js';

const STALL_ITEMS = [
  {
    id: 'apples',
    name: 'Apple Basket',
    emoji: '🍎',
    rawLabel: '3.462 kg',
    whole: 3,
    frac: '462',
    unit: 'kg',
    targetPlace: 1, // tenths
    targetPlaceName: 'nearest tenth',
    deciderPlace: 2, // hundredths
    deciderDigit: 6,
    roundUp: true,
    correctTag: '3.5 kg',
    options: ['3.4 kg', '3.5 kg', '3.46 kg', '3.0 kg'],
    hint: 'Tenths is 4, and the deciding digit next to it is 6 (5 or more → round UP to 3.5 kg!).',
  },
  {
    id: 'lemonade',
    name: 'Lemonade Pitcher',
    emoji: '🍋',
    rawLabel: '2.748 L',
    whole: 2,
    frac: '748',
    unit: 'L',
    targetPlace: 2, // hundredths
    targetPlaceName: 'nearest hundredth',
    deciderPlace: 3, // thousandths
    deciderDigit: 8,
    roundUp: true,
    correctTag: '2.75 L',
    options: ['2.74 L', '2.75 L', '2.7 L', '2.80 L'],
    hint: 'Hundredths is 4, and the thousandths deciding digit is 8 (5 or more → round UP to 2.75 L!).',
  },
  {
    id: 'book',
    name: 'Storybook',
    emoji: '📚',
    rawLabel: '$12.49',
    whole: 12,
    frac: '49',
    unit: '',
    prefix: '$',
    targetPlace: 0, // whole number
    targetPlaceName: 'nearest whole dollar',
    deciderPlace: 1, // tenths
    deciderDigit: 4,
    roundUp: false,
    correctTag: '$12',
    options: ['$12', '$13', '$12.50', '$12.4'],
    hint: 'Ones is 2, and the tenths deciding digit right after the dot is 4 (less than 5 → round DOWN to $12!).',
  },
  {
    id: 'ribbon',
    name: 'Craft Ribbon',
    emoji: '🎀',
    rawLabel: '8.65 cm',
    whole: 8,
    frac: '65',
    unit: 'cm',
    targetPlace: 1,
    targetPlaceName: 'nearest tenth',
    deciderPlace: 2,
    deciderDigit: 5,
    roundUp: true,
    correctTag: '8.7 cm',
    options: ['8.6 cm', '8.7 cm', '8.0 cm', '9.0 cm'],
    hint: 'The hundredths digit is 5 (5 or more → round UP to 8.7 cm!).',
  },
];

const ORDER_IDS = ['apples', 'lemonade', 'book'];

export default function PlaceValueSpotlight({ onComplete, audioEnabled = true }) {
  const [orderIdx, setOrderIdx] = useState(0);
  const [itemPicked, setItemPicked] = useState(false);
  const [wrongItemMsg, setWrongItemMsg] = useState('');
  const [deciderFound, setDeciderFound] = useState(false);
  const [deciderHint, setDeciderHint] = useState('');
  const [selectedTag, setSelectedTag] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [stampedIds, setStampedIds] = useState({});
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const targetId = ORDER_IDS[orderIdx];
  const item = STALL_ITEMS.find((x) => x.id === targetId);
  const isCorrect = selectedTag === item.correctTag;

  const handleStallClick = (clickedId) => {
    if (confirmed || itemPicked) return;
    playClickSound();
    if (clickedId === targetId) {
      setItemPicked(true);
      setWrongItemMsg('');
      if (audioEnabled) {
        narrate(`Great! You selected the ${item.name}. Now tap its deciding digit in the Place Value Chart!`, true);
      }
    } else {
      const clicked = STALL_ITEMS.find((x) => x.id === clickedId);
      setWrongItemMsg(`That's the ${clicked.name} (${clicked.rawLabel}). Tap the ${item.name} (${item.rawLabel})!`);
    }
  };

  const handleDigitClick = (placeNum, digitVal) => {
    if (!itemPicked || deciderFound || confirmed) return;
    playClickSound();
    if (placeNum === item.deciderPlace) {
      setDeciderFound(true);
      setDeciderHint(
        `Spot on! The deciding digit is ${digitVal} (${digitVal >= 5 ? '5 or more → Round UP!' : 'less than 5 → Round DOWN!'})`
      );
    } else {
      setDeciderHint('Look one column to the RIGHT of the gold target place to find the deciding digit!');
    }
  };

  const handleCheck = () => {
    if (!selectedTag || confirmed) return;
    setConfirmed(true);
    setAnsweredCount((c) => c + 1);
    if (isCorrect) {
      playCorrectChime();
      setScore((s) => s + 1);
      setStampedIds((prev) => ({ ...prev, [item.id]: item.correctTag }));
      if (audioEnabled) {
        narrate(`Label stamped! ${item.rawLabel} rounds to ${item.correctTag}.`, true);
      }
    } else {
      playWrongTone();
      setStampedIds((prev) => ({ ...prev, [item.id]: item.correctTag }));
      if (audioEnabled) {
        narrate(`Check the deciding digit! ${item.hint}`, true);
      }
    }
  };

  const handleNext = () => {
    playClickSound();
    if (orderIdx + 1 < ORDER_IDS.length) {
      setOrderIdx((i) => i + 1);
      setItemPicked(false);
      setWrongItemMsg('');
      setDeciderFound(false);
      setDeciderHint('');
      setSelectedTag(null);
      setConfirmed(false);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    playClickSound();
    setOrderIdx(0);
    setItemPicked(false);
    setWrongItemMsg('');
    setDeciderFound(false);
    setDeciderHint('');
    setSelectedTag(null);
    setConfirmed(false);
    setStampedIds({});
    setScore(0);
    setAnsweredCount(0);
    setFinished(false);
  };

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white select-none overflow-y-auto overflow-x-hidden">
      {/* 1. Customer Order Banner */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2 shadow-md shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-2">
            <span className="text-lg">🛒</span>
            <span className="font-display font-black text-xs sm:text-sm text-cyan-300">
              Customer Order #{orderIdx + 1}: {item.name}
            </span>
          </div>
          <span className="text-[11px] font-mono font-bold text-amber-300 bg-amber-400/15 px-2.5 py-0.5 rounded-full border border-amber-400/40">
            Score: {score} / {answeredCount}
          </span>
        </div>
        <p className="text-xs font-bold text-slate-100">
          {!itemPicked ? (
            <>
              Step 1: Click the <span className="text-amber-300 font-black">{item.emoji} {item.name} ({item.rawLabel})</span> on the School Fair Stall image below!
            </>
          ) : !deciderFound ? (
            <>
              Step 2: Tap the <span className="text-cyan-300 font-black">deciding digit</span> next to the gold target place for{' '}
              <span className="text-amber-300 font-black">{item.targetPlaceName}</span>!
            </>
          ) : (
            <>
              Step 3: Pick the rounded label for <span className="text-amber-300 font-mono font-black">{item.rawLabel}</span> ({item.targetPlaceName})!
            </>
          )}
        </p>
      </div>

      {/* 2. Interactive Split Workbench: Left = Illustrated Fair Stall Image Picker, Right = Place Value Spotlight */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2 flex-1 min-h-0">
        {/* Left: Interactive School Fair Stall SVG Scene (Select item from image!) */}
        <div className="md:col-span-6 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2 shadow-md flex flex-col justify-between min-h-0">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-display font-black text-amber-300 uppercase">
              School Fair Stall (Tap Item)
            </span>
            {wrongItemMsg && (
              <span className="text-[10px] font-bold text-rose-300 truncate ml-2">{wrongItemMsg}</span>
            )}
          </div>

          <svg
            viewBox="0 0 420 260"
            className="w-full h-auto max-h-[215px] rounded-xl bg-[#11072c] border border-white/15"
            role="img"
            aria-label="Interactive School Fair Stall with Apple Basket, Lemonade Pitcher, Storybook, and Craft Ribbon"
          >
            {/* Striped Awning */}
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <rect
                key={i}
                x={i * 60}
                y="0"
                width="60"
                height="26"
                fill={i % 2 === 0 ? '#e11d48' : '#facc15'}
                opacity="0.85"
              />
            ))}
            {/* Wooden Shelf Divider */}
            <rect x="8" y="132" width="404" height="8" rx="4" fill="#9a5b2c" />
            <rect x="8" y="246" width="404" height="10" rx="4" fill="#7c4722" />

            {/* Quadrant 1: Apples (Top Left) */}
            <g
              onClick={() => handleStallClick('apples')}
              style={{ cursor: itemPicked ? 'default' : 'pointer' }}
            >
              <rect
                x="14"
                y="34"
                width="188"
                height="92"
                rx="14"
                fill={itemPicked && targetId === 'apples' ? '#311a6e' : '#1b0f42'}
                stroke={
                  stampedIds.apples
                    ? '#4ade80'
                    : itemPicked && targetId === 'apples'
                    ? '#facc15'
                    : 'rgba(255,255,255,0.18)'
                }
                strokeWidth={itemPicked && targetId === 'apples' ? '3' : '1.5'}
              />
              {/* Scale & Apples illustration */}
              <rect x="52" y="96" width="76" height="18" rx="5" fill="#cbd5e1" />
              <rect x="62" y="100" width="56" height="10" rx="3" fill="#0f172a" />
              <text x="90" y="108" textAnchor="middle" fill="#4ade80" fontSize="8" fontFamily="monospace" fontWeight="900">
                3.462kg
              </text>
              <path d="M58 76 L122 76 L114 95 L66 95 Z" fill="#d97706" />
              <circle cx="75" cy="72" r="11" fill="#ef4444" />
              <circle cx="91" cy="69" r="12" fill="#dc2626" />
              <circle cx="106" cy="72" r="11" fill="#ef4444" />
              <text x="155" y="64" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900">Apples</text>
              <text x="155" y="82" textAnchor="middle" fill="#fde047" fontSize="13" fontFamily="monospace" fontWeight="900">
                3.462 kg
              </text>
              {stampedIds.apples && (
                <rect x="122" y="90" width="70" height="22" rx="8" fill="#064e3b" stroke="#4ade80" strokeWidth="1.5" />
              )}
              {stampedIds.apples && (
                <text x="157" y="105" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="900">
                  ✓ {stampedIds.apples}
                </text>
              )}
            </g>

            {/* Quadrant 2: Lemonade (Top Right) */}
            <g
              onClick={() => handleStallClick('lemonade')}
              style={{ cursor: itemPicked ? 'default' : 'pointer' }}
            >
              <rect
                x="218"
                y="34"
                width="188"
                height="92"
                rx="14"
                fill={itemPicked && targetId === 'lemonade' ? '#311a6e' : '#1b0f42'}
                stroke={
                  stampedIds.lemonade
                    ? '#4ade80'
                    : itemPicked && targetId === 'lemonade'
                    ? '#facc15'
                    : 'rgba(255,255,255,0.18)'
                }
                strokeWidth={itemPicked && targetId === 'lemonade' ? '3' : '1.5'}
              />
              {/* Pitcher illustration */}
              <path d="M242 54 L288 54 L294 112 L236 112 Z" fill="#e0f2fe" fillOpacity="0.35" stroke="#bae6fd" strokeWidth="2" />
              <path d="M240 72 L290 72 L293 110 L237 110 Z" fill="#facc15" />
              <path d="M289 62 Q305 62 305 84 Q305 100 291 100" fill="none" stroke="#bae6fd" strokeWidth="3.5" />
              <text x="352" y="64" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900">Lemonade</text>
              <text x="352" y="82" textAnchor="middle" fill="#7dd3fc" fontSize="13" fontFamily="monospace" fontWeight="900">
                2.748 L
              </text>
              {stampedIds.lemonade && (
                <rect x="318" y="90" width="76" height="22" rx="8" fill="#064e3b" stroke="#4ade80" strokeWidth="1.5" />
              )}
              {stampedIds.lemonade && (
                <text x="356" y="105" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="900">
                  ✓ {stampedIds.lemonade}
                </text>
              )}
            </g>

            {/* Quadrant 3: Storybook (Bottom Left) */}
            <g
              onClick={() => handleStallClick('book')}
              style={{ cursor: itemPicked ? 'default' : 'pointer' }}
            >
              <rect
                x="14"
                y="148"
                width="188"
                height="92"
                rx="14"
                fill={itemPicked && targetId === 'book' ? '#311a6e' : '#1b0f42'}
                stroke={
                  stampedIds.book
                    ? '#4ade80'
                    : itemPicked && targetId === 'book'
                    ? '#facc15'
                    : 'rgba(255,255,255,0.18)'
                }
                strokeWidth={itemPicked && targetId === 'book' ? '3' : '1.5'}
              />
              {/* Storybook illustration */}
              <rect x="32" y="170" width="68" height="48" rx="7" fill="#6366f1" stroke="#c7d2fe" strokeWidth="2" />
              <rect x="39" y="176" width="54" height="36" rx="4" fill="#4f46e5" />
              <text x="66" y="198" textAnchor="middle" fill="#fef08a" fontSize="10" fontWeight="900">BOOK</text>
              <text x="150" y="178" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900">Storybook</text>
              <text x="150" y="196" textAnchor="middle" fill="#fde047" fontSize="14" fontFamily="monospace" fontWeight="900">
                $12.49
              </text>
              {stampedIds.book && (
                <rect x="118" y="204" width="68" height="22" rx="8" fill="#064e3b" stroke="#4ade80" strokeWidth="1.5" />
              )}
              {stampedIds.book && (
                <text x="152" y="219" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="900">
                  ✓ {stampedIds.book}
                </text>
              )}
            </g>

            {/* Quadrant 4: Craft Ribbon (Bottom Right) */}
            <g
              onClick={() => handleStallClick('ribbon')}
              style={{ cursor: itemPicked ? 'default' : 'pointer' }}
            >
              <rect
                x="218"
                y="148"
                width="188"
                height="92"
                rx="14"
                fill="#1b0f42"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth="1.5"
              />
              {/* Ribbon & Ruler */}
              <circle cx="262" cy="186" r="18" fill="#06b6d4" stroke="#a5f3fc" strokeWidth="3" />
              <circle cx="262" cy="186" r="7" fill="#1e1044" />
              <rect x="234" y="212" width="64" height="14" rx="3" fill="#facc15" />
              <text x="352" y="178" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900">Ribbon</text>
              <text x="352" y="196" textAnchor="middle" fill="#a5f3fc" fontSize="13" fontFamily="monospace" fontWeight="900">
                8.65 cm
              </text>
            </g>
          </svg>
        </div>

        {/* Right: Place Value Spotlight & Tag Choice */}
        <div className="md:col-span-6 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 shadow-md flex flex-col justify-between gap-1.5 min-h-0">
          {!itemPicked ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-4 bg-[#0b041c] rounded-xl border border-dashed border-purple-400/40">
              <span className="text-4xl mb-2">{item.emoji}</span>
              <p className="font-display font-black text-sm text-amber-300 mb-1">
                Tap the {item.name} on the Stall!
              </p>
              <p className="text-xs text-slate-300">
                Select the item from the stall image on the left to zoom into its place values.
              </p>
            </div>
          ) : (
            <>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-display font-black text-amber-300 uppercase">
                    Place Value Spotlight ({item.targetPlaceName})
                  </span>
                  {deciderFound && (
                    <span className="text-[10px] font-black text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-400/40">
                      ✓ Decider Found
                    </span>
                  )}
                </div>

                <PlaceValueChart
                  whole={item.whole}
                  frac={item.frac}
                  place={item.targetPlace}
                  compact
                  showTarget
                  showDecider
                  onDigitClick={handleDigitClick}
                  clickedDecider={deciderFound}
                />

                <p className={`text-[11px] font-bold text-center mt-1 ${deciderFound ? 'text-cyan-300' : 'text-amber-200'}`}>
                  {deciderHint || '👆 Tap the digit right next to the gold target box!'}
                </p>
              </div>

              {/* Rounded Tag Selector */}
              <div className="grid grid-cols-2 gap-1.5 mt-1">
                {item.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={!deciderFound || confirmed}
                    onClick={() => {
                      playClickSound();
                      setSelectedTag(opt);
                    }}
                    className={`py-2 px-2 rounded-xl border-2 font-display font-black text-sm transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      confirmed
                        ? opt === item.correctTag
                          ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200'
                          : selectedTag === opt
                          ? 'bg-rose-950/90 border-rose-400 text-rose-200'
                          : 'bg-white/5 border-white/10 text-slate-400'
                        : selectedTag === opt
                        ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                        : 'bg-white/5 hover:bg-white/10 border-white/20 text-white'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* 3. Action / Completion Bar */}
      <div className="shrink-0">
        {!confirmed ? (
          <button
            type="button"
            disabled={!itemPicked || !deciderFound || !selectedTag}
            onClick={handleCheck}
            className="btn-gold w-full py-2 text-sm font-black rounded-full"
          >
            Stamp Stall Label ✓
          </button>
        ) : !finished ? (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 bg-[#0b041c] border border-white/15 rounded-xl px-3 py-2">
            <span className={`text-xs font-extrabold ${isCorrect ? 'text-emerald-300' : 'text-amber-300'}`}>
              {isCorrect ? `✓ ${item.hint}` : `💡 ${item.hint}`}
            </span>
            <button type="button" onClick={handleNext} className="btn-gold text-xs py-1.5 px-5 rounded-full shrink-0">
              {orderIdx + 1 >= ORDER_IDS.length ? 'Finish Stall Orders ⭐' : 'Next Order →'}
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-950/90 border-2 border-emerald-400/60 rounded-xl px-3 py-2 fade-in-up">
            <span className="text-xs sm:text-sm font-black text-emerald-300">
              ✓ Station B Complete! ({score}/{ORDER_IDS.length} labels stamped) — Deciding digit rule mastered!
            </span>
            <div className="flex items-center gap-2">
              <button type="button" onClick={handleRestart} className="btn-secondary text-xs py-1 px-3 rounded-full">
                Replay
              </button>
              <button type="button" onClick={() => onComplete?.(score)} className="btn-gold text-xs py-1.5 px-4 rounded-full">
                Complete Station B ✓
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
