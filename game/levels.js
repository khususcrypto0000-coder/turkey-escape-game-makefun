// levels.js — the three stages of Wattle's escape, farmyard -> barn -> kitchen.
// Each stage defines its look, its length, and what spawns in it.
export const STAGES = [
  {
    name: '1 · THE FARMYARD',
    subtitle: 'Dawn. The farmer is coming — run for the barn!',
    sky: ['#ffd98a', '#ff9e5e'],
    ground: '#b5772f',
    grass: '#7fae3f',
    length: 600,
    speed: 3.4,
    spawnGap: [520, 900],
    kinds: ['fence', 'hay', 'corn', 'puddle', 'feather'],
    farmerSpeed: 2.6,
    knifeRate: 0,
  },
  {
    name: '2 · THE BARN',
    subtitle: 'Hide in the hay! The farmer is searching every stall.',
    sky: ['#e8a35c', '#a34d1e'],
    ground: '#8a5a28',
    grass: '#6d8f2e',
    length: 600,
    speed: 4.1,
    spawnGap: [440, 780],
    kinds: ['crate', 'hay', 'corn', 'goldcorn', 'fence', 'feather'],
    farmerSpeed: 3.1,
    knifeRate: 0,
  },
  {
    name: '3 · THE KITCHEN',
    subtitle: 'The oven glows and the carving knife is out. RUN!',
    sky: ['#c96a3b', '#5e1f10'],
    ground: '#6e3b1e',
    grass: '#4d5c22',
    length: 600,
    speed: 4.9,
    spawnGap: [380, 680],
    kinds: ['oven', 'knife', 'crate', 'corn', 'goldcorn', 'puddle', 'feather'],
    farmerSpeed: 3.7,
    knifeRate: 0.55,
  },
];

export const TOTAL_DISTANCE = STAGES.reduce((sum, s) => sum + s.length, 0); // 1800 m

// Pick the stage for a given distance in metres.
export function stageFor(distance) {
  let acc = 0;
  for (let i = 0; i < STAGES.length; i++) {
    acc += STAGES[i].length;
    if (distance < acc) return { stage: STAGES[i], index: i, into: distance - (acc - STAGES[i].length) };
  }
  return { stage: STAGES[STAGES.length - 1], index: STAGES.length - 1, into: STAGES[STAGES.length - 1].length };
}

// Obstacle / pickup templates: size, whether jumping clears it, score value.
export const OBSTACLE_DEFS = {
  fence:   { w: 26, h: 52, jump: true,  color: '#8a5a28', label: 'FENCE' },
  crate:   { w: 46, h: 46, jump: true,  color: '#a06a2c', label: 'CRATE' },
  hay:     { w: 64, h: 44, jump: false, color: '#e8b93c', label: 'HAYSTACK — press H to hide' },
  puddle:  { w: 70, h: 12, jump: true,  color: '#5a8fc7', label: 'PUDDLE' },
  oven:    { w: 78, h: 84, jump: false, color: '#3a3a3a', label: 'OVEN — stay away!' },
  knife:   { w: 16, h: 44, jump: true,  color: '#d8dee6', label: 'CARVING KNIFE' },
  corn:    { w: 26, h: 30, jump: false, color: '#ffd23e', label: 'CORN +50' },
  goldcorn:{ w: 30, h: 34, jump: false, color: '#ffb700', label: 'GOLDEN CORN +150' },
  feather: { w: 26, h: 22, jump: false, color: '#fff3e0', label: 'FEATHER +1 LIFE' },
};

export function randomSpawnKind(stage, rand) {
  const kinds = stage.kinds;
  return kinds[Math.floor(rand() * kinds.length)];
}

export function spawnGapFor(stage, rand) {
  const [lo, hi] = stage.spawnGap;
  return lo + rand() * (hi - lo);
}
