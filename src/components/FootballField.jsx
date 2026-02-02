import React from 'react';

const FIELD_WIDTH = 1200;   // 120 yards in units (10 per yard)
const FIELD_HEIGHT = 533;  // 53.3 yards
const YARD = FIELD_WIDTH / 120;

export function FootballField({ children, onFieldClick, cursorPos, drawingRoutePoints, drawingPlayType = 'pass' }) {
  const yardLines = [];
  for (let y = 10; y <= 110; y += 10) {
    const x = y * YARD;
    const isGoalLine = y === 10 || y === 110;
    const isMid = y === 60;
    yardLines.push(
      <line
        key={y}
        x1={x}
        y1={0}
        x2={x}
        y2={FIELD_HEIGHT}
        stroke="var(--line)"
        strokeWidth={isGoalLine ? 3 : isMid ? 2.5 : 1.5}
        opacity={isGoalLine ? 1 : isMid ? 0.95 : 0.7}
      />
    );
  }

  const hashMarks = [];
  const hashY = [FIELD_HEIGHT * 0.333, FIELD_HEIGHT * 0.667];
  for (let y = 20; y <= 100; y += 10) {
    if (y === 50) continue;
    const x = y * YARD;
    hashY.forEach((hy, i) => {
      hashMarks.push(
        <line key={`h-${y}-${i}`} x1={x} y1={hy} x2={x} y2={hy + 6} stroke="var(--line)" strokeWidth={1.2} opacity={0.6} />
      );
    });
  }

  const yardNumbers = [];
  for (let y = 20; y <= 100; y += 10) {
    if (y === 50) continue;
    const x = y * YARD;
    const num = y <= 50 ? y - 10 : 120 - y - 10;
    yardNumbers.push(
      <text key={`n-${y}`} x={x} y={FIELD_HEIGHT / 2 - 8} textAnchor="middle" fill="var(--line)" fontSize="14" fontWeight="600" fontFamily="Bebas Neue, sans-serif">
        {num}
      </text>
    );
  }

  return (
    <svg
      viewBox={`0 0 ${FIELD_WIDTH} ${FIELD_HEIGHT}`}
      className="w-full h-full select-none"
      style={{ touchAction: 'none' }}
      onClick={onFieldClick}
    >
      <defs>
        <linearGradient id="fieldGrass" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3a6520" />
          <stop offset="50%" stopColor="#2d5016" />
          <stop offset="100%" stopColor="#1e3510" />
        </linearGradient>
        <marker id="routeArrow-pass" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="var(--route-pass-stroke)" />
        </marker>
        <marker id="routeArrow-run" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="var(--route-run-stroke)" />
        </marker>
        <marker id="routeArrow-play-action" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="var(--route-play-action-stroke)" />
        </marker>
      </defs>
      <rect width={FIELD_WIDTH} height={FIELD_HEIGHT} fill="url(#fieldGrass)" />
      <rect x={0} y={0} width={10 * YARD} height={FIELD_HEIGHT} fill="var(--field-dark)" opacity={0.6} />
      <rect x={110 * YARD} y={0} width={10 * YARD} height={FIELD_HEIGHT} fill="var(--field-dark)" opacity={0.6} />
      {yardLines}
      {hashMarks}
      {yardNumbers}
      {children}
      {drawingRoutePoints && cursorPos && drawingRoutePoints.length > 0 && (
        <line
          x1={drawingRoutePoints[drawingRoutePoints.length - 1].x}
          y1={drawingRoutePoints[drawingRoutePoints.length - 1].y}
          x2={cursorPos.x}
          y2={cursorPos.y}
          stroke={`var(--route-${drawingPlayType})`}
          strokeWidth="3"
          strokeDasharray="6 4"
          opacity={0.9}
          pointerEvents="none"
        />
      )}
    </svg>
  );
}

export { FIELD_WIDTH, FIELD_HEIGHT, YARD };
