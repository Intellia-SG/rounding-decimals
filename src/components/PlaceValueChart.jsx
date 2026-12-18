// src/components/PlaceValueChart.jsx
// Shows a decimal's digits in labelled place-value boxes.
// Properly splits multi-digit whole parts into Hundreds / Tens / Ones so
// numbers like 14.368 never cram "14" into the Ones box.
import React from 'react';

const WHOLE_LABELS_FROM_RIGHT = ['Ones', 'Tens', 'Hundreds'];
const FRAC_LABELS = ['Tenths', 'Hundredths', 'Thousandths'];

export default function PlaceValueChart({
  whole,
  frac = '',
  place = 1,
  compact = false,
  showDecider = true,
  showTarget = true,
  onDigitClick = null,
  clickedDecider = false,
}) {
  const wholeDigits = String(whole).split('');
  const fracDigits = String(frac).split('');
  const targetLabel = place === 0 ? 'whole number' : (FRAC_LABELS[place - 1] || 'place').toLowerCase();

  return (
    <div
      className={`place-value-chart${compact ? ' compact' : ''}`}
      role="img"
      aria-label={`Place value chart for ${whole}${frac ? `.${frac}` : ''}, rounding to the nearest ${targetLabel}`}
    >
      {wholeDigits.map((d, idx) => {
        const posFromRight = wholeDigits.length - 1 - idx; // 0 = Ones, 1 = Tens
        const isOnes = posFromRight === 0;
        const isTarget = showTarget && place === 0 && isOnes;
        const cls = ['pv-cell', isTarget && 'pv-target'].filter(Boolean).join(' ');
        const label = WHOLE_LABELS_FROM_RIGHT[posFromRight] || '';
        return (
          <div key={`w-${idx}`} className={cls}>
            <div className="pv-digit">{d}</div>
            <div className="pv-label">{label}</div>
            {isTarget && !compact && <div className="pv-target-arrow">★ target</div>}
          </div>
        );
      })}

      {fracDigits.length > 0 && <div className="pv-dot">.</div>}

      {fracDigits.map((d, i) => {
        const thisPlace = i + 1; // 1 = tenths, 2 = hundredths, 3 = thousandths
        const isTarget = showTarget && thisPlace === place;
        const isDecider = showDecider && thisPlace === place + 1;
        const isClickable = Boolean(onDigitClick);
        const cls = [
          'pv-cell',
          isTarget && 'pv-target',
          isDecider && (!onDigitClick || clickedDecider) && 'pv-decider',
          isClickable && 'pv-clickable',
        ]
          .filter(Boolean)
          .join(' ');

        return (
          <div key={`f-${i}`} className={cls}>
            {isClickable ? (
              <button
                type="button"
                onClick={() => onDigitClick(thisPlace, Number(d))}
                className="pv-digit pv-digit-btn"
                aria-label={`${FRAC_LABELS[i] ?? 'Decimal'} digit ${d}`}
              >
                {d}
              </button>
            ) : (
              <div className="pv-digit">{d}</div>
            )}
            <div className="pv-label">{FRAC_LABELS[i] ?? ''}</div>
            {isTarget && !compact && <div className="pv-target-arrow">★ target</div>}
            {isDecider && (!onDigitClick || clickedDecider) && !compact && (
              <div className="pv-decider-arrow">↑ decider</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
