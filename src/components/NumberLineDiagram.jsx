// src/components/NumberLineDiagram.jsx
// Crisp SVG number line showing a decimal between its two friendly rounding
// neighbours (lowerDisplay / upperDisplay) with auto-sized pill endpoints so
// 4-5 character decimals never overflow or clip.
import React from 'react';

export default function NumberLineDiagram({
  lowerDisplay,
  upperDisplay,
  valueDisplay,
  position = 0.5,
  correctSide = null,
  selectedSide = null,
  confirmed = false,
  animated = false,
  compact = false,
}) {
  const width = 320;
  const height = 165;
  const x1 = 48;
  const x2 = 272;
  const y = 108;
  const clamped = Math.min(1, Math.max(0, position));
  const markerX = x1 + (x2 - x1) * clamped;
  const midX = (x1 + x2) / 2;

  const chipW = Math.max(76, String(valueDisplay ?? '').length * 12 + 24);
  const chipX = Math.min(width - chipW - 8, Math.max(8, markerX - chipW / 2));

  const pillW = Math.max(66, Math.max(String(lowerDisplay).length, String(upperDisplay).length) * 11 + 22);
  const pillH = 38;

  const fill = (side) => {
    if (confirmed) {
      if (side === correctSide) return '#00e676';
      if (side === selectedSide && side !== correctSide) return '#ff5252';
      return '#3b82f6';
    }
    return side === selectedSide ? '#ffe033' : '#3b82f6';
  };

  const stroke = (side) => {
    if (confirmed) {
      if (side === correctSide) return '#00b25a';
      if (side === selectedSide && side !== correctSide) return '#c62828';
      return '#1d4ed8';
    }
    return side === selectedSide ? '#ca8a04' : '#1d4ed8';
  };

  const textFill = (side) => {
    if (confirmed && side === correctSide) return '#062e16';
    if (!confirmed && side === selectedSide) return '#1e1b4b';
    return '#ffffff';
  };

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={`number-line-diagram${animated ? ' animated' : ''}`}
      style={{ maxWidth: compact ? 220 : 320, width: '100%', height: 'auto' }}
      role="img"
      aria-label={`Number line from ${lowerDisplay} to ${upperDisplay}${valueDisplay ? `, marking ${valueDisplay}` : ''}`}
    >
      {/* Value chip + stem pointing down at its position on the line */}
      {valueDisplay != null && (
        <>
          <line x1={markerX} y1={46} x2={markerX} y2={y - 8} stroke="#facc15" strokeWidth="2.5" strokeDasharray="4 3" />
          <rect x={chipX} y="18" width={chipW} height="28" rx="10" fill="#facc15" stroke="#fef08a" strokeWidth="1.5" />
          <text x={chipX + chipW / 2} y="37" textAnchor="middle" fill="#180c3c" fontFamily="Fredoka, Nunito, sans-serif" fontWeight="800" fontSize="15">
            {valueDisplay}
          </text>
        </>
      )}

      {/* Main axis + intermediate tenth ticks */}
      <line x1={x1} y1={y} x2={x2} y2={y} stroke="#a78bfa" strokeWidth="3.5" strokeLinecap="round" />
      {[0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.9].map((t) => {
        const tx = x1 + (x2 - x1) * t;
        return <line key={t} x1={tx} y1={y - 4} x2={tx} y2={y + 4} stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />;
      })}
      {/* Midpoint tick */}
      <line x1={midX} y1={y - 10} x2={midX} y2={y + 10} stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="3 2" />
      <text x={midX} y={y + 24} textAnchor="middle" fill="#7dd3fc" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="10">
        HALFWAY
      </text>

      {/* Value marker dot */}
      <circle cx={markerX} cy={y} r="7.5" fill="#facc15" stroke="#ffffff" strokeWidth="2.2" />

      {/* Lower endpoint pill */}
      <rect x={x1 - pillW / 2} y={y - pillH / 2} width={pillW} height={pillH} rx="19" fill={fill('lower')} stroke={stroke('lower')} strokeWidth="3" />
      <text x={x1} y={y + 6} textAnchor="middle" fill={textFill('lower')} fontFamily="Fredoka, Nunito, sans-serif" fontWeight="800" fontSize="17">
        {lowerDisplay}
      </text>

      {/* Upper endpoint pill */}
      <rect x={x2 - pillW / 2} y={y - pillH / 2} width={pillW} height={pillH} rx="19" fill={fill('upper')} stroke={stroke('upper')} strokeWidth="3" />
      <text x={x2} y={y + 6} textAnchor="middle" fill={textFill('upper')} fontFamily="Fredoka, Nunito, sans-serif" fontWeight="800" fontSize="17">
        {upperDisplay}
      </text>
    </svg>
  );
}
