// src/features/simulate/simulations/PlaceValueSpotlight.jsx
// Topic-adapted equivalent of reference's ArrayBuilder.jsx
import React, { useState, useEffect } from 'react';
import Button from '../../../components/Button.jsx';
import PlaceValueChart from '../../../components/PlaceValueChart.jsx';
import { sounds } from '../../../utils/audio.js';
import {
  randInt, makeDecimal, decimalDisplay, roundDecimal, boundsForPlace,
  roundingOptions, PLACE_NAMES,
} from '../../../core/decimals/rounding.js';

const ROUNDS = 3;

function genRound() {
  const place = randInt(1, 2); // tenths or hundredths — needs the chart's "decider" digit
  const fracDigits = place + 1;
  const d = makeDecimal(fracDigits, 1, 80);
  const rounded = roundDecimal(d, place);
  const bounds = boundsForPlace(d, place);
  return {
    whole: d.whole, frac: d.frac, place,
    display: rounded.display, placeLabel: PLACE_NAMES[place],
    valueDisplay: decimalDisplay(d),
    options: roundingOptions(rounded.display, place, [bounds.lowerDisplay, bounds.upperDisplay]),
  };
}

export default function PlaceValueSpotlight({ onComplete }) {
  const [round, setRound]         = useState(0);
  const [setup, setSetup]         = useState(null);
  const [selected, setSelected]   = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [score, setScore]         = useState(0);

  const newRound = () => { setSetup(genRound()); setSelected(null); setConfirmed(false); };
  useEffect(() => { newRound(); }, []);
  if (!setup) return null;

  const isCorrect = selected === setup.display;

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

      <p className="sim-instruction">Round {setup.valueDisplay} to the nearest {setup.placeLabel}!</p>

      {/* ── Hint strip ── */}
      <div style={{ fontSize: '0.9rem', fontWeight: 800, textAlign: 'center', marginBottom: 8 }}>
        🔍 Find the deciding digit — 5 or more rounds up, less than 5 rounds down!
      </div>

      {/* ── Diagram ── */}
      <PlaceValueChart whole={setup.whole} frac={setup.frac} place={setup.place} />

      {/* ── Options ── */}
      <div className="options-grid">
        {setup.options.map((opt) => {
          let cls = 'option-btn';
          if (confirmed) {
            if (opt === setup.display) cls += ' correct';
            else if (opt === selected) cls += ' wrong';
            else cls += ' disabled';
          } else if (selected === opt) cls += ' selected';
          return (
            <button key={opt} className={cls} onClick={() => !confirmed && setSelected(opt)}>
              {opt}
            </button>
          );
        })}
      </div>

      {/* ── Action — close to options, mobile-friendly ── */}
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
              {isCorrect ? '🎉 Correct! You spotted the deciding digit!' : `❌ Answer: ${setup.display}`}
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
