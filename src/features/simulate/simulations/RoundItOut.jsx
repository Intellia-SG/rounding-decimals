// src/features/simulate/simulations/RoundItOut.jsx
// Topic-adapted equivalent of reference's NumberSentence.jsx
import React, { useState, useEffect } from 'react';
import Button from '../../../components/Button.jsx';
import NumberPad from '../../../components/NumberPad.jsx';
import { sounds } from '../../../utils/audio.js';
import { randInt, makeDecimal, decimalDisplay, roundDecimal, PLACE_NAMES } from '../../../core/decimals/rounding.js';

const ROUNDS = 3;

function genRound() {
  const place = randInt(0, 2);
  const fracDigits = place + randInt(1, 2); // always at least one digit past the target place
  const d = makeDecimal(fracDigits, 1, 60);
  const rounded = roundDecimal(d, place);
  return {
    whole: d.whole, frac: d.frac, place,
    valueDisplay: decimalDisplay(d), placeLabel: PLACE_NAMES[place],
    answer: rounded.value, answerDisplay: rounded.display,
  };
}

export default function RoundItOut({ onComplete }) {
  const [round, setRound]         = useState(0);
  const [setup, setSetup]         = useState(null);
  const [value, setValue]         = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [score, setScore]         = useState(0);

  const newRound = () => { setSetup(genRound()); setValue(''); setConfirmed(false); };
  useEffect(() => { newRound(); }, []);
  if (!setup) return null;

  const isCorrect = Number(value) === setup.answer;

  const handleSubmit = () => {
    if (!value || confirmed) return;
    setConfirmed(true);
    isCorrect ? (sounds.correct(), setScore((s) => s + 1)) : sounds.wrong();
  };
  const handleNext = () => {
    const next = round + 1;
    if (next >= ROUNDS) { onComplete?.(score); return; }
    setRound(next); newRound();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', flex: 1, minHeight: 0 }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6,
        fontSize: '0.78rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
        <span>Round {round + 1} / {ROUNDS}</span>
        <span>Score: {score}/{round}</span>
      </div>

      <p className="sim-instruction">Round to the nearest {setup.placeLabel}!</p>

      {/* ── Equation ── */}
      <div className="number-sentence">
        <span className="ns-num">{setup.valueDisplay}</span>
        <span className="ns-op">≈</span>
        <span className="ns-blank">{value || '?'}</span>
      </div>

      {/* ── Live feedback label ── */}
      {(() => {
        let feedbackColor = 'transparent';
        let feedbackText = '';
        if (value) {
          const num = Number(value);
          if (!isNaN(num) && num === setup.answer) {
            feedbackColor = 'var(--gold)';
            feedbackText = '✨ Perfect match!';
          } else {
            feedbackColor = '#ff5252';
            feedbackText = '🤔 Keep trying!';
          }
        }
        return (
          <div style={{ fontSize: '0.95rem', fontWeight: 800, textAlign: 'center', transition: 'color 0.2s', color: feedbackColor, minHeight: '1.4em', margin: '4px 0 8px' }}>
            {feedbackText}
          </div>
        );
      })()}

      {/* ── Number pad (hidden after confirm) ── */}
      {!confirmed && <NumberPad value={value} onChange={setValue} onSubmit={handleSubmit} />}

      {/* ── Action — always at bottom ── */}
      <div style={{ marginTop: 'auto', paddingTop: 8, flexShrink: 0 }}>
        {!confirmed ? (
          <Button variant="primary" size="sm" onClick={handleSubmit} disabled={!value} style={{ width: '100%' }}>
            Check Answer ✓
          </Button>
        ) : (
          <>
            <div style={{
              padding: '8px 14px', borderRadius: 'var(--radius-md)', marginBottom: 8,
              background: isCorrect ? 'rgba(0,230,118,0.12)' : 'rgba(255,82,82,0.12)',
              border: `1px solid ${isCorrect ? 'rgba(0,230,118,0.4)' : 'rgba(255,82,82,0.4)'}`,
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.88rem', textAlign: 'center',
            }}>
              {isCorrect ? '🎉 Correct! You rounded it perfectly!' : `❌ Answer: ${setup.answerDisplay}`}
            </div>
            <Button variant="primary" size="sm" onClick={handleNext} style={{ width: '100%' }}>
              {round + 1 >= ROUNDS ? 'Finish ⭐' : 'Next Round →'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
