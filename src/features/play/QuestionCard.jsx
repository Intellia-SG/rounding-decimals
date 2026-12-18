// src/features/play/QuestionCard.jsx
import React from 'react';
import HintBubble from '../../components/HintBubble.jsx';
import NumberLineDiagram from '../../components/NumberLineDiagram.jsx';
import PlaceValueChart from '../../components/PlaceValueChart.jsx';
import { decimalDisplay } from '../../core/decimals/rounding.js';

function NumberLineMatchOption({ opt, correctKey, selected, confirmed, onClick }) {
  let cls = '';
  if (confirmed) {
    if (opt.key === correctKey) cls = 'correct';
    else if (opt.key === selected) cls = 'wrong';
    else cls = 'disabled';
  } else if (selected === opt.key) {
    cls = 'selected';
  }
  return (
    <button type="button" className={`array-match-btn${cls ? ' ' + cls : ''}`} onClick={onClick} disabled={confirmed}>
      <NumberLineDiagram
        lowerDisplay={opt.lowerDisplay}
        upperDisplay={opt.upperDisplay}
        valueDisplay={opt.valueDisplay}
        position={opt.position}
        compact
      />
    </button>
  );
}

export default function QuestionCard({
  question,
  selectedOption,
  onSelectOption,
  showHints = false,
  hintLevel = 0,
  onUseHint,
  disabled = false,
  worldAccent = '#facc15',
}) {
  const {
    type, questionText, visual, options, correctAnswer,
    whole, frac, place, lowerDisplay, upperDisplay, position,
    matchOptions, showDecider, showTarget, itemEmoji,
  } = question;

  const topicLabel = type.replace(/_/g, ' ');
  const confirmed = selectedOption !== null;
  const valDisplay = decimalDisplay({ whole, frac });

  return (
    <div className="w-full max-w-3xl bg-[#1a0d3d]/95 border-2 border-purple-400/35 rounded-3xl p-4 sm:p-5 shadow-xl flex flex-col gap-3 text-left">
      {/* Top Badges Row */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span
          className="text-xs font-display font-black uppercase tracking-wider px-3 py-1 rounded-full border"
          style={{ borderColor: `${worldAccent}66`, color: worldAccent, backgroundColor: `${worldAccent}18` }}
        >
          {itemEmoji ? `${itemEmoji} ` : ''}{topicLabel}
        </span>

        {showHints && !confirmed && (
          <button
            type="button"
            onClick={onUseHint}
            disabled={hintLevel >= 2}
            className="text-xs font-display font-black px-3 py-1 rounded-full bg-purple-900/80 hover:bg-purple-800 border border-purple-400/40 text-amber-200 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition"
          >
            💡 {hintLevel === 0 ? 'Show Hint 1' : hintLevel === 1 ? 'Show Hint 2' : 'Hints Shown'}
          </button>
        )}
      </div>

      {/* Question Text */}
      <p className="font-display font-black text-base sm:text-xl text-white leading-snug">
        {questionText}
      </p>

      {/* Visual Aid */}
      {visual === 'numberline' && (
        <div className="flex justify-center bg-[#120728]/80 border border-white/10 rounded-2xl p-2">
          <NumberLineDiagram
            lowerDisplay={lowerDisplay}
            upperDisplay={upperDisplay}
            valueDisplay={valDisplay}
            position={position}
            animated
          />
        </div>
      )}

      {visual === 'placevalue' && (
        <div className="flex justify-center bg-[#120728]/80 border border-white/10 rounded-2xl p-2.5">
          <PlaceValueChart
            whole={whole}
            frac={frac}
            place={place}
            showTarget={showTarget !== false}
            showDecider={showDecider !== false}
          />
        </div>
      )}

      {/* Progressive Hints (Guided Mode) */}
      {showHints && hintLevel >= 1 && !confirmed && (
        <HintBubble>{question.hint1}</HintBubble>
      )}
      {showHints && hintLevel >= 2 && !confirmed && (
        <HintBubble>{question.hint2}</HintBubble>
      )}

      {/* Answer Options */}
      {type === 'match_numberline' ? (
        <div className="array-match-options">
          {matchOptions.map((opt) => (
            <NumberLineMatchOption
              key={opt.key}
              opt={opt}
              correctKey={correctAnswer}
              selected={selectedOption}
              confirmed={confirmed}
              onClick={() => !disabled && onSelectOption(opt.key)}
            />
          ))}
        </div>
      ) : (
        <div className="options-grid">
          {options.map((opt) => {
            let cls = 'option-btn';
            if (confirmed) {
              if (opt === correctAnswer) cls += ' correct';
              else if (opt === selectedOption) cls += ' wrong';
              else cls += ' disabled';
            }
            return (
              <button
                key={opt}
                type="button"
                className={cls}
                onClick={() => !disabled && onSelectOption(opt)}
                disabled={disabled || confirmed}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
