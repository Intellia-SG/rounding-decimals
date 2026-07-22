// src/features/play/QuestionCard.jsx
import React from 'react';
import HintBubble from '../../components/HintBubble.jsx';
import NumberLineDiagram from '../../components/NumberLineDiagram.jsx';
import PlaceValueChart from '../../components/PlaceValueChart.jsx';

function NumberLineMatchOption({ opt, correctKey, selected, confirmed, onClick }) {
  let cls = '';
  if (confirmed) {
    if (opt.key === correctKey) cls = 'correct';
    else if (opt.key === selected) cls = 'wrong';
    else cls = 'disabled';
  } else if (selected === opt.key) cls = 'selected';
  return (
    <button className={`array-match-btn${cls ? ' ' + cls : ''}`} onClick={onClick}>
      <NumberLineDiagram
        lowerDisplay={opt.lowerDisplay}
        upperDisplay={opt.upperDisplay}
        valueDisplay={opt.valueDisplay}
        position={opt.position}
      />
    </button>
  );
}

/**
 * Renders a single question card with topic badge, visual aid,
 * question text, option grid, optional hint, and mascot row.
 */
export default function QuestionCard({
  question,
  selected,
  confirmed,
  onSelect,
  showHint,
  worldAccent,
}) {
  const {
    type, questionText, visual, options, correctAnswer, explanation,
    whole, frac, place, lowerDisplay, upperDisplay, position, value,
    matchOptions, showDecider,
  } = question;

  const topicLabel = type.replace(/_/g, ' ');

  return (
    <div className="question-card glass-card">
      {/* Topic badge */}
      <div className="topic-badge" style={{ borderColor: `${worldAccent}66`, color: worldAccent }}>
        {topicLabel}
      </div>

      {/* Question text */}
      <p className="question-text">{questionText}</p>

      {/* Visual aid */}
      {visual === 'numberline' && (
        <div className="question-visual">
          <NumberLineDiagram
            lowerDisplay={lowerDisplay}
            upperDisplay={upperDisplay}
            valueDisplay={`${whole}.${frac}`}
            position={position}
            animated
          />
        </div>
      )}
      {visual === 'placevalue' && (
        <div className="question-visual">
          <PlaceValueChart whole={whole} frac={frac} place={place} showDecider={showDecider !== false} />
        </div>
      )}

      {/* Hint */}
      {showHint && !confirmed && (
        <HintBubble>{question.hint1}</HintBubble>
      )}

      {/* Options */}
      {type === 'match_numberline' ? (
        <div className="array-match-options">
          {matchOptions.map((opt) => (
            <NumberLineMatchOption
              key={opt.key}
              opt={opt}
              correctKey={correctAnswer}
              selected={selected}
              confirmed={confirmed}
              onClick={() => !confirmed && onSelect(opt.key)}
            />
          ))}
        </div>
      ) : (
        <div className="options-grid">
          {options.map((opt) => {
            let cls = 'option-btn';
            if (confirmed) {
              if (opt === correctAnswer) cls += ' correct';
              else if (opt === selected) cls += ' wrong';
              else cls += ' disabled';
            } else if (selected === opt) {
              cls += ' selected';
            }
            return (
              <button key={opt} className={cls} onClick={() => onSelect(opt)} disabled={confirmed}>
                {opt}
              </button>
            );
          })}
        </div>
      )}

      {/* Explanation shown after confirmation */}
      {confirmed && explanation && (
        <div style={{
          marginTop: 14,
          padding: '10px 14px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.9rem',
          color: 'rgba(255,255,255,0.8)',
        }}>
          💡 {explanation}
        </div>
      )}

      {/* Mascot */}
      <div className="mascot-container" style={{ marginTop: 16 }}>
        <span className="mascot" aria-hidden="true">🦉</span>
        <div className="speech-bubble">
          {confirmed
            ? selected === correctAnswer
              ? "Brilliant! You got it! 🎉"
              : "Keep trying! You'll get it! 💪"
            : "Think: is that digit 5 or more…?"}
        </div>
      </div>
    </div>
  );
}
