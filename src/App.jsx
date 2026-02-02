import React, { useState, useCallback, useRef, useEffect } from 'react';
import { FootballField, FIELD_WIDTH, FIELD_HEIGHT, YARD } from './components/FootballField';
import { PlayerToken } from './components/PlayerToken';
import { RoutePath } from './components/RoutePath';
import {
  UserPlus,
  Users,
  Pencil,
  Square,
  Trash2,
  MousePointer2,
  Check,
  Printer,
  LayoutPanelLeft,
} from 'lucide-react';
import { PLAY_TEMPLATES } from './data/playTemplates';

let nextPlayerId = 1;
let nextRouteId = 1;

// Formation positions for 11 offensive players (Shotgun-style).
// x: downfield (higher = toward opponent end zone), y: sideline to sideline.
// Offense at ~25 yard line, centered vertically.
const OFFENSE_LINE_OF_SCRIMMAGE = 28 * YARD;
const CENTER_Y = FIELD_HEIGHT / 2;
const Y_SPACING = 38;   // gap between OL
const DEPTH_BACK = 28;  // QB/RB depth behind line

// 11-man offense: QB(1), C(2), LG(3), RG(4), LT(5), RT(6), WR(7,8), TE/Slot(9,10), RB(11)
const OFFENSE_FORMATION = [
  { x: -DEPTH_BACK, y: 0 },           // 1 - QB (center, behind line)
  { x: 0, y: 0 },                    // 2 - C
  { x: 0, y: -Y_SPACING },           // 3 - LG
  { x: 0, y: Y_SPACING },            // 4 - RG
  { x: 0, y: -2 * Y_SPACING },       // 5 - LT
  { x: 0, y: 2 * Y_SPACING },        // 6 - RT
  { x: 0, y: -3.2 * Y_SPACING },     // 7 - WR left
  { x: 0, y: 3.2 * Y_SPACING },      // 8 - WR right
  { x: 0, y: -2.2 * Y_SPACING },     // 9 - TE/Slot left (inside WR)
  { x: 0, y: 2.2 * Y_SPACING },      // 10 - TE/Slot right
  { x: -DEPTH_BACK, y: 0.6 * Y_SPACING }, // 11 - RB (offset behind QB)
];

// Normalize formation to line of scrimmage and center Y
function getOffenseFormationPosition(index) {
  if (index < 0 || index >= OFFENSE_FORMATION.length) return null;
  const pos = OFFENSE_FORMATION[index];
  return {
    x: OFFENSE_LINE_OF_SCRIMMAGE + pos.x,
    y: CENTER_Y + pos.y,
  };
}

function getInitialPlayer(side, index) {
  const x = 35 * YARD + (index % 4) * 40;
  const y = FIELD_HEIGHT * (0.2 + 0.15 * Math.floor(index / 4)) + (index % 2) * 30;
  return {
    id: `p-${nextPlayerId++}`,
    x,
    y,
    number: nextPlayerId - 1,
    side,
  };
}

// Abbreviated position for all 11: QB, C, LG, RG, LT, RT, WR, WR, TE, TE, RB
const POSITION_ABBREV = ['QB', 'C', 'LG', 'RG', 'LT', 'RT', 'WR', 'WR', 'TE', 'TE', 'RB'];

// Defense formation (4-3): line at LOS, LBs and DBs with depth. x: downfield (defense across from offense).
const DEFENSE_LINE_OF_SCRIMMAGE = 30 * YARD;
const DEPTH_LB = 18;
const DEPTH_DB = 32;
const DEFENSE_FORMATION = [
  { x: 0, y: -2 * Y_SPACING },           // 0 - DE (left)
  { x: 0, y: -Y_SPACING },              // 1 - DT
  { x: 0, y: 0 },                       // 2 - NT
  { x: 0, y: 2 * Y_SPACING },           // 3 - DE (right)
  { x: DEPTH_LB, y: -1.5 * Y_SPACING }, // 4 - LB
  { x: DEPTH_LB, y: 0 },                // 5 - LB
  { x: DEPTH_LB, y: 1.5 * Y_SPACING },  // 6 - LB
  { x: DEPTH_DB, y: -3 * Y_SPACING },   // 7 - CB
  { x: DEPTH_DB, y: 3 * Y_SPACING },    // 8 - CB
  { x: DEPTH_DB, y: -2.2 * Y_SPACING }, // 9 - S
  { x: DEPTH_DB, y: 2.2 * Y_SPACING },  // 10 - S
];

// 11-man defense (4-3): DE, DT, NT, DE, LB, LB, LB, CB, CB, S, S
const DEFENSE_POSITION_ABBREV = ['DE', 'DT', 'NT', 'DE', 'LB', 'LB', 'LB', 'CB', 'CB', 'S', 'S'];

function getDefenseFormationPosition(index) {
  if (index < 0 || index >= DEFENSE_FORMATION.length) return null;
  const pos = DEFENSE_FORMATION[index];
  return {
    x: DEFENSE_LINE_OF_SCRIMMAGE + pos.x,
    y: CENTER_Y + pos.y,
  };
}

function getDefensePlayerInFormation(index) {
  const pos = getDefenseFormationPosition(index);
  if (!pos) return null;
  return {
    id: `p-${nextPlayerId++}`,
    x: pos.x,
    y: pos.y,
    number: index + 1,
    side: 'defense',
    role: DEFENSE_POSITION_ABBREV[index] ?? null,
  };
}

function getOffensePlayerInFormation(index) {
  const pos = getOffenseFormationPosition(index);
  if (!pos) return null;
  return {
    id: `p-${nextPlayerId++}`,
    x: pos.x,
    y: pos.y,
    number: index + 1, // 1 through 11
    side: 'offense',
    role: POSITION_ABBREV[index] ?? null,
  };
}

export default function App() {
  const [players, setPlayers] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [mode, setMode] = useState('select'); // 'select' | 'draw'
  const [selectedPlayerId, setSelectedPlayerId] = useState(null);
  const [selectedRouteId, setSelectedRouteId] = useState(null);
  const [drawingRouteForPlayerId, setDrawingRouteForPlayerId] = useState(null);
  const [drawingRoutePoints, setDrawingRoutePoints] = useState([]);
  const [nextRoutePlayType, setNextRoutePlayType] = useState('pass'); // 'pass' | 'run' | 'play-action'
  const [cursorPos, setCursorPos] = useState(null);
  const [draggingId, setDraggingId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const fieldRef = useRef(null);

  const screenToSvg = useCallback((clientX, clientY) => {
    const svg = fieldRef.current?.querySelector('svg');
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * FIELD_WIDTH;
    const y = ((clientY - rect.top) / rect.height) * FIELD_HEIGHT;
    return { x, y };
  }, []);

  const clampToField = useCallback((x, y) => ({
    x: Math.max(20, Math.min(FIELD_WIDTH - 20, x)),
    y: Math.max(20, Math.min(FIELD_HEIGHT - 20, y)),
  }), []);

  const handleFieldPointerMove = useCallback(
    (e) => {
      const pt = screenToSvg(e.clientX, e.clientY);
      if (pt) setCursorPos(pt);
    },
    [screenToSvg]
  );

  useEffect(() => {
    if (!draggingId) return;
    const onMove = (e) => {
      const pt = screenToSvg(e.clientX, e.clientY);
      if (!pt) return;
      const { x, y } = clampToField(pt.x - dragOffset.x, pt.y - dragOffset.y);
      setPlayers((prev) =>
        prev.map((p) => (p.id === draggingId ? { ...p, x, y } : p))
      );
    };
    const onUp = () => setDraggingId(null);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [draggingId, dragOffset, screenToSvg, clampToField]);

  const handlePlayerDragStart = useCallback((e, id) => {
    if (mode !== 'select') return;
    const pt = screenToSvg(e.clientX, e.clientY);
    const player = players.find((p) => p.id === id);
    if (!pt || !player) return;
    setDraggingId(id);
    setDragOffset({ x: pt.x - player.x, y: pt.y - player.y });
  }, [mode, players, screenToSvg]);

  const handleFieldClick = useCallback(
    (e) => {
      const playerEl = e.target.closest('[data-player]');
      const pt = screenToSvg(e.clientX, e.clientY);
      if (!pt) return;

      if (mode === 'draw') {
        if (drawingRouteForPlayerId) {
          if (!playerEl) setDrawingRoutePoints((prev) => [...prev, { x: pt.x, y: pt.y }]);
        } else if (playerEl) {
          const id = playerEl.getAttribute('data-player-id');
          const player = players.find((p) => p.id === id);
          if (player) {
            setDrawingRouteForPlayerId(id);
            setDrawingRoutePoints([{ x: player.x, y: player.y }]);
          }
        } else {
          const hit = players.find((p) => {
            const dx = p.x - pt.x;
            const dy = p.y - pt.y;
            return dx * dx + dy * dy <= 22 * 22;
          });
          if (hit) {
            setDrawingRouteForPlayerId(hit.id);
            setDrawingRoutePoints([{ x: hit.x, y: hit.y }]);
          }
        }
      } else {
        if (playerEl) {
          setSelectedRouteId(null);
        } else {
          setSelectedPlayerId(null);
          setSelectedRouteId(null);
        }
      }
    },
    [mode, drawingRouteForPlayerId, players, screenToSvg]
  );

  const finishDrawingRoute = useCallback(() => {
    if (!drawingRouteForPlayerId || drawingRoutePoints.length < 2) {
      setDrawingRouteForPlayerId(null);
      setDrawingRoutePoints([]);
      return;
    }
    setRoutes((prev) => [
      ...prev,
      {
        id: `r-${nextRouteId++}`,
        playerId: drawingRouteForPlayerId,
        points: [...drawingRoutePoints],
        playType: nextRoutePlayType,
      },
    ]);
    setDrawingRouteForPlayerId(null);
    setDrawingRoutePoints([]);
  }, [drawingRouteForPlayerId, drawingRoutePoints, nextRoutePlayType]);

  const cancelDrawingRoute = useCallback(() => {
    setDrawingRouteForPlayerId(null);
    setDrawingRoutePoints([]);
  }, []);

  const addPlayer = useCallback((side) => {
    setPlayers((prev) => [...prev, getInitialPlayer(side, prev.filter((p) => p.side === side).length)]);
  }, []);

  const addAll11 = useCallback((side) => {
    const COUNT = 11;
    setPlayers((prev) => {
      const otherSide = prev.filter((p) => p.side !== side);
      if (side === 'offense') {
        const newPlayers = [];
        for (let i = 0; i < COUNT; i++) {
          newPlayers.push(getOffensePlayerInFormation(i));
        }
        return [...otherSide, ...newPlayers];
      }
      if (side === 'defense') {
        const newPlayers = [];
        for (let i = 0; i < COUNT; i++) {
          newPlayers.push(getDefensePlayerInFormation(i));
        }
        return [...otherSide, ...newPlayers];
      }
      const sidePlayers = prev.filter((p) => p.side === side);
      const currentCount = sidePlayers.length;
      if (currentCount >= COUNT) return prev;
      const toAdd = COUNT - currentCount;
      const newPlayers = [];
      for (let i = 0; i < toAdd; i++) {
        newPlayers.push(getInitialPlayer(side, currentCount + i));
      }
      return [...prev, ...newPlayers];
    });
  }, []);

  const deleteRoute = useCallback((routeId) => {
    setRoutes((prev) => prev.filter((r) => r.id !== routeId));
    setSelectedRouteId(null);
  }, []);

  const clearAll = useCallback(() => {
    setPlayers([]);
    setRoutes([]);
    setSelectedPlayerId(null);
    setSelectedRouteId(null);
    setDrawingRouteForPlayerId(null);
    setDrawingRoutePoints([]);
  }, []);

  const loadPlayTemplate = useCallback((template) => {
    const defensePlayers = players.filter((p) => p.side === 'defense');
    const newOffense = [];
    for (let i = 0; i < 11; i++) {
      newOffense.push(getOffensePlayerInFormation(i));
    }
    const playerIdsByIndex = newOffense.map((p) => p.id);
    const newRoutes = template.routes.map((r) => ({
      id: `r-${nextRouteId++}`,
      playerId: playerIdsByIndex[r.formationIndex],
      points: r.points.map((pt) => ({ x: pt.x, y: pt.y })),
      playType: r.playType ?? 'pass',
    }));
    setPlayers([...defensePlayers, ...newOffense]);
    setRoutes(newRoutes);
    setSelectedPlayerId(null);
    setSelectedRouteId(null);
    setDrawingRouteForPlayerId(null);
    setDrawingRoutePoints([]);
  }, [players]);

  const isDrawing = !!drawingRouteForPlayerId;

  return (
    <div className="min-h-screen bg-field-dark text-field-line font-sans grain relative">
        <header className="border-b border-field-line/20 bg-field/80 backdrop-blur-sm px-4 py-3 flex items-center justify-between print:border-0 print:py-2 print:mb-0">
        <h1 className="font-display text-2xl tracking-widest text-field-line print:text-lg">
          NFL PLAY BUILDER
        </h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-field-line/20 text-field-line/70 hover:bg-field-line/10 transition-colors print:hidden"
          >
            <Printer className="w-4 h-4" />
            <span className="text-sm font-medium">Print</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('select')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors print:hidden ${
              mode === 'select'
                ? 'bg-field-line/20 border-field-line/40 text-field-line'
                : 'border-field-line/20 text-field-line/70 hover:bg-field-line/10'
            }`}
          >
            <MousePointer2 className="w-4 h-4" />
            <span className="text-sm font-medium">Select</span>
          </button>
          <button
            type="button"
            onClick={() => { setMode('draw'); cancelDrawingRoute(); }}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors print:hidden ${
              mode === 'draw'
                ? 'bg-field-line/20 border-field-line/40 text-field-line'
                : 'border-field-line/20 text-field-line/70 hover:bg-field-line/10'
            }`}
          >
            <Pencil className="w-4 h-4" />
            <span className="text-sm font-medium">Draw route</span>
          </button>
          <span className="print:hidden" aria-hidden />
        </div>
      </header>

      <div className="flex flex-col lg:flex-row h-[calc(100vh-56px)] print:h-auto print:min-h-0">
        <aside className="lg:w-52 border-b lg:border-b-0 lg:border-r border-field-line/20 bg-field/60 p-3 flex lg:flex-col gap-2 flex-row flex-wrap print:hidden overflow-y-auto">
          {/* Play templates */}
          <div className="w-full flex flex-col gap-2">
            <div className="flex items-center gap-2 text-field-line/90 font-display tracking-wider text-sm">
              <LayoutPanelLeft className="w-4 h-4 shrink-0" />
              <span>Play templates</span>
            </div>
            {PLAY_TEMPLATES.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => loadPlayTemplate(template)}
                className="flex flex-col gap-0.5 px-3 py-2.5 rounded-lg border border-amber-500/40 bg-amber-950/50 text-left hover:bg-amber-900/40 hover:border-amber-400/50 transition-colors group"
                title={template.description}
              >
                <span className="font-semibold text-amber-200 text-sm">{template.shortName}</span>
                <span className="text-xs text-field-line/70 line-clamp-2">{template.description}</span>
              </button>
            ))}
          </div>
          <div className="w-full border-t border-field-line/20 pt-2 mt-1 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => addPlayer('offense')}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-900/60 border border-blue-400/40 text-blue-100 hover:bg-blue-800/60 transition-colors text-sm font-medium"
            >
              <UserPlus className="w-4 h-4" />
              Add offense
            </button>
            <button
              type="button"
              onClick={() => addAll11('offense')}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-800/50 border border-blue-400/30 text-blue-200 hover:bg-blue-700/50 transition-colors text-sm font-medium"
            >
              <Users className="w-4 h-4" />
              Add all 11 offense
            </button>
            <button
              type="button"
              onClick={() => addPlayer('defense')}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-900/60 border border-red-400/40 text-red-100 hover:bg-red-800/60 transition-colors text-sm font-medium"
            >
              <UserPlus className="w-4 h-4" />
              Add defense
            </button>
            <button
              type="button"
              onClick={() => addAll11('defense')}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-800/50 border border-red-400/30 text-red-200 hover:bg-red-700/50 transition-colors text-sm font-medium"
            >
              <Users className="w-4 h-4" />
              Add all 11 defense
            </button>
          {/* Play type for next route (draw mode) */}
          {(mode === 'draw' || isDrawing) && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-field-line/70">Route type</span>
              <div className="flex gap-1">
                {[
                  { value: 'pass', label: 'Pass' },
                  { value: 'run', label: 'Run' },
                  { value: 'play-action', label: 'PA' },
                ].map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setNextRoutePlayType(value)}
                    className={`flex-1 px-2 py-1.5 rounded text-xs font-medium border transition-colors ${
                      nextRoutePlayType === value
                        ? 'bg-amber-600/80 border-amber-400/50 text-white'
                        : 'border-field-line/30 text-field-line/80 hover:bg-field-line/10'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {isDrawing && (
            <>
              <button
                type="button"
                onClick={finishDrawingRoute}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-600/80 border border-amber-400/50 text-white hover:bg-amber-500/80 transition-colors text-sm font-medium"
              >
                <Check className="w-4 h-4" />
                Finish route
              </button>
              <button
                type="button"
                onClick={cancelDrawingRoute}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-field-line/30 text-field-line/80 hover:bg-field-line/10 text-sm font-medium"
              >
                <Square className="w-4 h-4" />
                Cancel
              </button>
            </>
          )}
          {selectedRouteId && mode === 'select' && (
            <button
              type="button"
              onClick={() => deleteRoute(selectedRouteId)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-900/60 border border-red-400/40 text-red-100 hover:bg-red-800/60 transition-colors text-sm font-medium"
            >
              <Trash2 className="w-4 h-4" />
              Delete route
            </button>
          )}
          <button
            type="button"
            onClick={clearAll}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-field-line/20 text-field-line/60 hover:bg-red-900/30 hover:border-red-400/30 hover:text-red-200 transition-colors text-sm font-medium mt-auto"
          >
            <Trash2 className="w-4 h-4" />
            Clear all
          </button>
        </div>
        </aside>

        <main
          ref={fieldRef}
          className="flex-1 min-h-[400px] p-4 overflow-hidden flex items-center justify-center print:p-2 print:min-h-0 print:block"
          onPointerMove={handleFieldPointerMove}
          onPointerLeave={() => setCursorPos(null)}
        >
          <div className="w-full h-full max-w-5xl aspect-[120/53.3] rounded-xl overflow-hidden border-2 border-field-line/30 shadow-2xl bg-field-dark print:max-w-none print:w-full print:shadow-none">
            <FootballField
              onFieldClick={handleFieldClick}
              cursorPos={cursorPos}
              drawingRoutePoints={drawingRoutePoints}
              drawingPlayType={nextRoutePlayType}
            >
              {routes.map((route) => (
                <RoutePath
                  key={route.id}
                  routeId={route.id}
                  points={route.points}
                  playType={route.playType ?? 'pass'}
                  selected={selectedPlayerId === route.playerId || selectedRouteId === route.id}
                  onSelect={mode === 'select' ? setSelectedRouteId : undefined}
                />
              ))}
              {drawingRoutePoints.length >= 2 && (
                <RoutePath points={drawingRoutePoints} playType={nextRoutePlayType} selected />
              )}
              {players.map((p) => (
                <g key={p.id} data-player data-player-id={p.id}>
                  <PlayerToken
                    id={p.id}
                    x={p.x}
                    y={p.y}
                    number={p.number}
                    side={p.side}
                    role={p.role}
                    isSelected={selectedPlayerId === p.id}
                    onDragStart={handlePlayerDragStart}
                    onSelect={setSelectedPlayerId}
                    disabled={mode === 'draw'}
                  />
                </g>
              ))}
            </FootballField>
          </div>
        </main>
      </div>
    </div>
  );
}
