// Every tuning number and colour in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 600 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 64,
  height: 56,
  runSpeed: 300, // world scroll speed at full run
  moveSpeed: 220, // left/right nudge speed
  jumpSpeed: 640,
  gravity: 1900,
  dashSpeed: 520,
  dashTime: 0.28,
  dashCooldown: 1.6,
  invulnerable: 1.6,
};

export const LIVES = 3;

/** Distance in metres for each stage boundary; 900 m is freedom. */
export const STAGES = [
  { name: 'Farmyard', until: 300, knifeEvery: 1.15, fenceEvery: 2.6, cornEvery: 1.5 },
  { name: 'Barn', until: 600, knifeEvery: 0.9, fenceEvery: 2.1, cornEvery: 1.4 },
  { name: 'Kitchen', until: 900, knifeEvery: 0.62, fenceEvery: 1.7, cornEvery: 1.3 },
];
export const ESCAPE_DISTANCE = 900;

export const KNIFE = { width: 26, height: 64, fallSpeed: 340, fallPerStage: 70, points: 5 };
export const OVEN = { width: 150, height: 130, points: 15 };
export const FENCE = { width: 70, height: 64 };
export const HAY = { width: 96, height: 78 };
export const CORN = { size: 26, points: 10, goldenPoints: 50 };

export const PALETTE = {
  backdrop: '#2b1a12',
  skyFarm: '#f2a65a',
  skyBarn: '#b4552d',
  skyKitchen: '#7e2f23',
  sun: '#ffd97a',
  groundFarm: '#8a5a2b',
  groundBarn: '#6e4520',
  groundKitchen: '#5a3a28',
  grass: '#7da05c',
  barnRed: '#a83c2a',
  barnTrim: '#f5e6c8',
  turkeyBody: '#8a5230',
  turkeyTail: ['#c96a2e', '#e8a33c', '#d2691e'],
  turkeyHead: '#e8e0d0',
  wattle: '#e5534b',
  farmerShirt: '#3e6b8e',
  farmerHat: '#d9b36a',
  farmerSkin: '#e8b98a',
  knife: '#d7dce3',
  knifeHandle: '#5a3a22',
  oven: '#3c3f4a',
  ovenGlow: '#ff7a2a',
  corn: '#f2c94c',
  cornGolden: '#ffe066',
  hay: '#d9a441',
  panel: '#241610',
  panelEdge: '#e8a33c',
  text: '#fff3dd',
  muted: '#d9b98a',
  alarm: '#ff5340',
  good: '#8fd14f',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-dash.best';
