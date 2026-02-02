import React from 'react';

function pointsToPath(points) {
  if (!points || points.length < 2) return '';
  const [first, ...rest] = points;
  let d = `M ${first.x} ${first.y}`;
  rest.forEach((p) => {
    d += ` L ${p.x} ${p.y}`;
  });
  return d;
}

const PLAY_TYPE_VAR = { pass: 'pass', run: 'run', 'play-action': 'play-action' };

export function RoutePath({ points, selected, routeId, onSelect, playType = 'pass' }) {
  if (!points || points.length < 2) return null;
  const pathD = pointsToPath(points);
  const isClickable = routeId != null && typeof onSelect === 'function';
  const type = PLAY_TYPE_VAR[playType] ?? 'pass';
  const strokeVar = `var(--route-${type})`;
  const markerId = `url(#routeArrow-${type})`;
  return (
    <g>
      {isClickable && (
        <path
          d={pathD}
          fill="none"
          stroke="transparent"
          strokeWidth={16}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ cursor: 'pointer' }}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(routeId);
          }}
          aria-label="Select route"
        />
      )}
      <path
        d={pathD}
        fill="none"
        stroke={strokeVar}
        strokeWidth={selected ? 4 : 3}
        strokeLinecap="round"
        strokeLinejoin="round"
        markerEnd={markerId}
        opacity={0.95}
        pointerEvents="none"
      />
    </g>
  );
}
