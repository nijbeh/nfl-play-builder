/**
 * Play templates: offensive formation + route definitions.
 * Formation indices: 0=QB, 1=C, 2=LG, 3=RG, 4=LT, 5=RT, 6=WR left, 7=WR right, 8=Slot left, 9=Slot right, 10=RB.
 * Route points use the same coordinate system as FootballField (FIELD_WIDTH=1200, FIELD_HEIGHT=533, YARD=10).
 */

export const PLAY_TEMPLATES = [
  {
    id: 'mesh',
    name: 'Mesh',
    shortName: 'Mesh',
    description: 'Air Raid staple. Two shallow crossers "mesh" in the middle to create picks vs man coverage.',
    routes: [
      // Outside WR Left (6) - Post/Corner: clears out deep safety
      {
        formationIndex: 6,
        playType: 'pass',
        points: [
          { x: 280, y: 145 },
          { x: 320, y: 125 },
          { x: 400, y: 85 },
        ],
      },
      // Slot Left (8) - Shallow cross at 5–6 yards
      {
        formationIndex: 8,
        playType: 'pass',
        points: [
          { x: 280, y: 183 },
          { x: 335, y: 183 },
          { x: 335, y: 350 },
        ],
      },
      // Slot Right (9) - Shallow cross, meshes with slot left
      {
        formationIndex: 9,
        playType: 'pass',
        points: [
          { x: 280, y: 350 },
          { x: 335, y: 350 },
          { x: 335, y: 183 },
        ],
      },
      // Outside WR Right (7) - Dig/Post: occupies LBs
      {
        formationIndex: 7,
        playType: 'pass',
        points: [
          { x: 280, y: 388 },
          { x: 350, y: 388 },
          { x: 380, y: 266 },
        ],
      },
      // RB (10) - Swing/Flat: safety valve
      {
        formationIndex: 10,
        playType: 'pass',
        points: [
          { x: 252, y: 289 },
          { x: 270, y: 320 },
          { x: 300, y: 400 },
        ],
      },
    ],
  },
  {
    id: 'four-verticals',
    name: 'Four Verticals',
    shortName: '4-Verts',
    description: 'Vertical stretch. More players deep than safeties can cover; seams attack the middle.',
    routes: [
      // Outside WR Left (6) - Go/Streak
      {
        formationIndex: 6,
        playType: 'pass',
        points: [
          { x: 280, y: 145 },
          { x: 480, y: 145 },
        ],
      },
      // Slot Left (8) - Seam
      {
        formationIndex: 8,
        playType: 'pass',
        points: [
          { x: 280, y: 183 },
          { x: 480, y: 183 },
        ],
      },
      // Slot Right (9) - Bender/Seam: can bend to middle
      {
        formationIndex: 9,
        playType: 'pass',
        points: [
          { x: 280, y: 350 },
          { x: 400, y: 350 },
          { x: 480, y: 266 },
        ],
      },
      // Outside WR Right (7) - Go/Streak
      {
        formationIndex: 7,
        playType: 'pass',
        points: [
          { x: 280, y: 388 },
          { x: 480, y: 388 },
        ],
      },
      // RB (10) - Check release: block then leak underneath
      {
        formationIndex: 10,
        playType: 'pass',
        points: [
          { x: 252, y: 289 },
          { x: 285, y: 289 },
          { x: 330, y: 266 },
        ],
      },
    ],
  },
  {
    id: 'dragon',
    name: 'Dragon (Slant-Flat)',
    shortName: 'Dragon',
    description: 'West Coast staple. Horizontal stretch for a quick 3-step drop completion.',
    routes: [
      // Outside WR Left (6) - Slant: 3 steps, 45° cut inside
      {
        formationIndex: 6,
        playType: 'pass',
        points: [
          { x: 280, y: 145 },
          { x: 310, y: 145 },
          { x: 340, y: 195 },
        ],
      },
      // Slot Left / Inside WR (8) - Flat: 2–3 yards up, break to sideline
      {
        formationIndex: 8,
        playType: 'pass',
        points: [
          { x: 280, y: 183 },
          { x: 300, y: 183 },
          { x: 300, y: 95 },
        ],
      },
      // Backside WR Right (7) - Hitch at 6 yards
      {
        formationIndex: 7,
        playType: 'pass',
        points: [
          { x: 280, y: 388 },
          { x: 340, y: 388 },
        ],
      },
    ],
  },
];
