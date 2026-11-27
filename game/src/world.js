// world.js — the three stages of Gobble Dash and the shared world geometry helpers.
//
// Every stage is one 960x540 room the turkey must cross: start bottom-left, escape gate
// top-right. Walls are axis-aligned rectangles (fences, crates, counters) that block both the
// turkey and the farmer and break the farmer's line of sight. Corn is score, hay bales are
// hiding spots, and each stage adds a new danger: the farmer alone in the farmyard, a roaming
// carving knife in the barn, and the oven's heat plus two knives in the kitchen.

export const VIEW = { width: 960, height: 540 };

// One rectangle helper, used for walls, gates and every collision test in the game.
export function rect(x, y, w, h) {
  return { x, y, w, h };
}

// True when a circle (cx, cy, r) overlaps a rectangle — the one collision shape the game uses.
export function circleHitsRect(cx, cy, r, box) {
  const nx = Math.max(box.x, Math.min(cx, box.x + box.w));
  const ny = Math.max(box.y, Math.min(cy, box.y + box.h));
  const dx = cx - nx;
  const dy = cy - ny;
  return dx * dx + dy * dy < r * r;
}

// True when the straight line from (x1,y1) to (x2,y2) crosses any wall: the farmer's sight test.
export function lineBlocked(x1, y1, x2, y2, walls) {
  const steps = 24;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t;
    for (const wall of walls) {
      if (x > wall.x && x < wall.x + wall.w && y > wall.y && y < wall.y + wall.h) return true;
    }
  }
  return false;
}

// Push a circle out of every wall it overlaps and keep it inside the room; returns the new spot.
export function collide(x, y, r, walls) {
  x = Math.max(r + 6, Math.min(VIEW.width - r - 6, x));
  y = Math.max(r + 6, Math.min(VIEW.height - r - 6, y));
  for (const wall of walls) {
    if (!circleHitsRect(x, y, r, wall)) continue;
    const left = x - (wall.x - r);
    const right = wall.x + wall.w + r - x;
    const top = y - (wall.y - r);
    const bottom = wall.y + wall.h + r - y;
    const smallest = Math.min(left, right, top, bottom);
    if (smallest === left) x = wall.x - r;
    else if (smallest === right) x = wall.x + wall.w + r;
    else if (smallest === top) y = wall.y - r;
    else y = wall.y + wall.h + r;
  }
  return { x, y };
}

// Stage 1: the farmyard at dawn. Fences and crates, one farmer, plenty of corn.
const FARMYARD = {
  name: 'Stage 1 · The Farmyard',
  tagline: 'The coop door is open. Run, little turkey, run!',
  floor: '#c98a3d',
  floorDark: '#b97a33',
  wallFill: '#8a5a2b',
  wallTop: '#a9713a',
  turkeyStart: { x: 70, y: 470 },
  farmerStart: { x: 480, y: 120 },
  farmerPatrol: [
    { x: 480, y: 120 }, { x: 760, y: 180 }, { x: 700, y: 420 }, { x: 260, y: 380 }, { x: 200, y: 140 },
  ],
  farmerSpeed: 96,
  visionRange: 210,
  visionHalfAngle: 0.62,
  gate: rect(872, 78, 62, 62),
  walls: [
    rect(150, 300, 210, 22), rect(150, 300, 22, 130),
    rect(420, 90, 22, 170), rect(560, 330, 230, 22),
    rect(660, 90, 150, 22), rect(300, 470, 26, 44),
    rect(820, 300, 26, 90), rect(520, 210, 90, 26),
  ],
  corn: [
    { x: 110, y: 120 }, { x: 260, y: 230 }, { x: 470, y: 300 }, { x: 600, y: 140 },
    { x: 740, y: 470 }, { x: 850, y: 200 }, { x: 380, y: 460 }, { x: 90, y: 330 },
  ],
  hay: [rect(210, 90, 64, 48), rect(700, 240, 64, 48), rect(450, 430, 64, 48)],
  knives: [],
  ovens: [],
};

// Stage 2: inside the barn. Tighter lanes, a faster farmer, and the first carving knife.
const BARN = {
  name: 'Stage 2 · The Barn',
  tagline: 'Someone left the carving knife out. Mind the blade!',
  floor: '#9c6b3f',
  floorDark: '#8a5c34',
  wallFill: '#6e4520',
  wallTop: '#85592c',
  turkeyStart: { x: 70, y: 470 },
  farmerStart: { x: 700, y: 110 },
  farmerPatrol: [
    { x: 700, y: 110 }, { x: 300, y: 110 }, { x: 300, y: 300 }, { x: 640, y: 300 }, { x: 640, y: 450 }, { x: 180, y: 450 },
  ],
  farmerSpeed: 112,
  visionRange: 230,
  visionHalfAngle: 0.66,
  gate: rect(872, 78, 62, 62),
  walls: [
    rect(180, 180, 300, 22), rect(480, 180, 22, 160),
    rect(180, 380, 22, 110), rect(560, 380, 260, 22),
    rect(120, 60, 22, 90), rect(760, 180, 22, 150),
    rect(330, 260, 120, 26), rect(60, 300, 90, 22),
  ],
  corn: [
    { x: 120, y: 120 }, { x: 400, y: 120 }, { x: 860, y: 300 }, { x: 250, y: 300 },
    { x: 540, y: 450 }, { x: 830, y: 460 }, { x: 90, y: 430 }, { x: 620, y: 220 },
  ],
  hay: [rect(90, 210, 64, 48), rect(640, 90, 64, 48), rect(400, 440, 64, 48)],
  knives: [
    { path: [{ x: 250, y: 240 }, { x: 720, y: 240 }], speed: 130, spin: 5.2 },
  ],
  ovens: [],
};

// Stage 3: the kitchen. Counters for cover, the oven's heat, two knives, the fastest farmer.
const KITCHEN = {
  name: 'Stage 3 · The Kitchen',
  tagline: 'The oven is lit and the table is set. One last dash!',
  floor: '#b8a58c',
  floorDark: '#a89474',
  wallFill: '#7d7466',
  wallTop: '#968b78',
  turkeyStart: { x: 70, y: 470 },
  farmerStart: { x: 480, y: 260 },
  farmerPatrol: [
    { x: 480, y: 260 }, { x: 140, y: 140 }, { x: 820, y: 140 }, { x: 820, y: 440 }, { x: 200, y: 440 },
  ],
  farmerSpeed: 126,
  visionRange: 248,
  visionHalfAngle: 0.7,
  gate: rect(872, 78, 62, 62),
  walls: [
    rect(150, 240, 240, 26), rect(560, 240, 240, 26),
    rect(390, 60, 180, 26), rect(390, 440, 180, 26),
    rect(150, 60, 26, 120), rect(784, 330, 26, 120),
    rect(300, 330, 26, 90), rect(634, 110, 26, 90),
  ],
  corn: [
    { x: 110, y: 120 }, { x: 480, y: 150 }, { x: 850, y: 250 }, { x: 260, y: 300 },
    { x: 700, y: 300 }, { x: 480, y: 380 }, { x: 120, y: 420 }, { x: 850, y: 460 },
  ],
  hay: [rect(220, 120, 64, 48), rect(680, 380, 64, 48)],
  knives: [
    { path: [{ x: 180, y: 300 }, { x: 780, y: 300 }], speed: 150, spin: 6.0 },
    { path: [{ x: 480, y: 100 }, { x: 480, y: 430 }], speed: 140, spin: 6.4 },
  ],
  ovens: [rect(420, 200, 120, 84)],
};

// The three stages in escape order: farmyard, barn, kitchen.
export const STAGES = [FARMYARD, BARN, KITCHEN];

// Fresh mutable state for one stage: corn not yet eaten, knives at their path starts.
export function stageState(stage) {
  return {
    corn: stage.corn.map((c) => ({ x: c.x, y: c.y, eaten: false })),
    knives: stage.knives.map((k) => ({
      x: k.path[0].x, y: k.path[0].y, target: 1, path: k.path, speed: k.speed, spin: k.spin, angle: 0,
    })),
  };
}
