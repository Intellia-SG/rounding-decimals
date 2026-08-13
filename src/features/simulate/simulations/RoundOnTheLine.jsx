// src/features/simulate/simulations/RoundOnTheLine.jsx
// Topic-adapted equivalent of reference's GroupCount.jsx
import React, { useState, useEffect } from 'react';
import Button from '../../../components/Button.jsx';
import NumberLineDiagram from '../../../components/NumberLineDiagram.jsx';
import { sounds } from '../../../utils/audio.js';
import {
  randInt, makeDecimal, decimalValue, decimalDisplay, roundDecimal,
  boundsForPlace, positionBetween, PLACE_NAMES,
} from '../../../core/decimals/rounding.js';

const ROUNDS = 3;

function genRound() {
  const place = randInt(0, 1); // keep this station approachable: nearest whole or nearest tenth
  const fracDigits = place === 0 ? 1 : 2;
  const d = makeDecimal(fracDigits, 1, 40);
  const rounded = roundDecimal(d, place);
  const bounds = boundsForPlace(d, place);
  const value = decimalValue(d);
  const position = positionBetween(value, bounds.lowerValue, bounds.upperValue);
  return {
    whole: d.whole, frac: d.frac, place, value,
    lowerDisplay: bounds.lowerDisplay, upperDisplay: bounds.upperDisplay,
    position, correctSide: rounded.roundUp ? 'upper' : 'lower',
    display: rounded.display, placeLabel: PLACE_NAMES[place],
    valueDisplay: decimalDisplay(d),
  };
}

export default function RoundOnTheLine({ onComplete }) {
  const [round, setRound]         = useState(0);
  const [setup, setSetup]         = useState(null);
  const [selected, setSelected]   = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [score, setScore]         = useState(0);

  const newRound = () => { setSetup(genRound()); setSelected(null); setConfirmed(false); };
  useEffect(() => { newRound(); }, []);
  if (!setup) return null;

  const isCorrect = selected === setup.correctSide;

  const tapSide = (side) => { if (!confirmed) { sounds.click(); setSelected(side); } };
  const handleConfirm = () => {
    if (!selected || confirmed) return;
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

      {/* ── Instruction ── */}
      <p className="sim-instruction">
        Round {setup.valueDisplay} to the nearest {setup.placeLabel}. Tap the end it's closest to!
      </p>

      {/* ── Number line ── */}
      <NumberLineDiagram
        lowerDisplay={setup.lowerDisplay}
        upperDisplay={setup.upperDisplay}
        valueDisplay={setup.valueDisplay}
        position={setup.position}
        correctSide={confirmed ? setup.correctSide : null}
        selectedSide={selected}
        confirmed={confirmed}
        animated
      />

      {/* ── Hint strip ── */}
      <div style={{ fontSize: '0.9rem', fontWeight: 800, textAlign: 'center', marginBottom: 8 }}>
        📏 Is the decimal closer to the left or right? Tap your answer!
      </div>

      {/* ── Tap targets ── */}
      <div className="numberline-tap-row">
        <button
          className={`nl-tap-btn${selected === 'lower' ? ' selected' : ''}${confirmed ? (setup.correctSide === 'lower' ? ' correct' : selected === 'lower' ? ' wrong' : ' disabled') : ''}`}
          onClick={() => tapSide('lower')} disabled={confirmed}>
          ⬅ {setup.lowerDisplay}
        </button>
        <button
          className={`nl-tap-btn${selected === 'upper' ? ' selected' : ''}${confirmed ? (setup.correctSide === 'upper' ? ' correct' : selected === 'upper' ? ' wrong' : ' disabled') : ''}`}
          onClick={() => tapSide('upper')} disabled={confirmed}>
          {setup.upperDisplay} ➡
        </button>
      </div>

      {/* ── Action — close to tap targets, mobile-friendly ── */}
      <div style={{ marginTop: 12, paddingTop: 0, flexShrink: 0 }}>
        {!confirmed ? (
          <Button variant="primary" size="sm" onClick={handleConfirm} disabled={!selected} style={{ width: '100%', minHeight: 48, fontSize: '1rem' }}>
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
              {isCorrect ? '🎉 Correct! You found the nearest friendly number!' : `❌ Answer: ${setup.display}`}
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
