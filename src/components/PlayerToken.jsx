import React, { useRef, useCallback } from 'react';

const RADIUS = 22;

export function PlayerToken({ id, x, y, number, side, isSelected, onDragStart, onSelect, disabled, role }) {
  const ref = useRef(null);

  const fill = side === 'offense' ? 'var(--player-offense)' : 'var(--player-defense)';
  const displayText = role ?? number ?? id;

  const handlePointerDown = useCallback(
    (e) => {
      e.stopPropagation();
      if (disabled) return;
      onSelect?.(id);
      onDragStart?.(e, id);
    },
    [id, disabled, onSelect, onDragStart]
  );

  return (
    <g
      ref={ref}
      transform={`translate(${x}, ${y})`}
      onPointerDown={handlePointerDown}
      style={{ cursor: disabled ? 'default' : 'grab', touchAction: 'none' }}
    >
      <circle
        r={RADIUS}
        fill={fill}
        stroke="var(--player-stroke)"
        strokeWidth={isSelected ? 4 : 2}
        className="transition-[stroke-width]"
      />
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fill="white"
        fontSize={role ? 14 : 16}
        fontWeight="700"
        fontFamily="Bebas Neue, sans-serif"
        className="select-none"
      >
        {displayText}
      </text>
    </g>
  );
}

export { RADIUS as PLAYER_RADIUS };
