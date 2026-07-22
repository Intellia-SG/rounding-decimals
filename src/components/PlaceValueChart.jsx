// src/components/PlaceValueChart.jsx
// Topic-adapted equivalent of reference's ArrayGrid.jsx
// Shows a decimal's digits in labelled place-value boxes, spotlighting the
// rounding target place (gold) and the "deciding" digit right after it
// (the one that determines round up vs. round down).

const FRAC_LABELS = ['Tenths', 'Hundredths', 'Thousandths'];

export default function PlaceValueChart({ whole, frac, place, compact = false, showDecider = true }) {
  const fracDigits = frac.split('');
  const targetLabel = place === 0 ? 'whole number' : FRAC_LABELS[place - 1].toLowerCase();

  return (
    <div
      className={`place-value-chart${compact ? ' compact' : ''}`}
      role="img"
      aria-label={`Place value chart for ${whole}.${frac}, rounding to the nearest ${targetLabel}`}
    >
      <div className={`pv-cell${place === 0 ? ' pv-target' : ''}`}>
        <div className="pv-digit">{whole}</div>
        <div className="pv-label">Ones</div>
      </div>
      <div className="pv-dot">.</div>
      {fracDigits.map((d, i) => {
        const thisPlace = i + 1; // 1 = tenths, 2 = hundredths, 3 = thousandths
        const isTarget  = thisPlace === place;
        const isDecider = showDecider && thisPlace === place + 1;
        const cls = ['pv-cell', isTarget && 'pv-target', isDecider && 'pv-decider'].filter(Boolean).join(' ');
        return (
          <div key={i} className={cls}>
            <div className="pv-digit">{d}</div>
            <div className="pv-label">{FRAC_LABELS[i] ?? ''}</div>
            {isDecider && !compact && <div className="pv-decider-arrow">↑ look here</div>}
          </div>
        );
      })}
    </div>
  );
}
