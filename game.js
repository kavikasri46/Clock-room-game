// Clock Room — Phase 1: 2D Horror Game
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const startScreen = document.getElementById('startScreen');
const endScreen = document.getElementById('endScreen');
const hud = document.getElementById('hud');
const playBtn = document.getElementById('playBtn');
const restartBtn = document.getElementById('restartBtn');
const mainMenuBtn = document.getElementById('mainMenuBtn');
const keysCountEl = document.getElementById('keysCount');
const scoreValueEl = document.getElementById('scoreValue');
const timerValueEl = document.getElementById('timerValue');
const batteryFillEl = document.getElementById('batteryFill');
const levelBadgeEl = document.getElementById('levelBadge');
const objectiveTextEl = document.getElementById('objectiveText');
const clockClueEl = document.getElementById('clockClue');
const endTitleEl = document.getElementById('endTitle');
const endSubtitleEl = document.getElementById('endSubtitle');
const clockModal = document.getElementById('clockModal');
const interactiveClock = document.getElementById('interactiveClock');
const clockTicksEl = document.getElementById('clockTicks');
const hourHandEl = document.getElementById('hourHand');
const minuteHandEl = document.getElementById('minuteHand');
const clockReadoutEl = document.getElementById('clockReadout');
const hourPrevBtn = document.getElementById('hourPrev');
const hourNextBtn = document.getElementById('hourNext');
const minPrevBtn = document.getElementById('minPrev');
const minNextBtn = document.getElementById('minNext');

// --- Web Audio API Procedural Horror Soundscape ---
class HorrorAudio {
  constructor() {
    this.ctx = null;
    this.droneOsc = null;
    this.tickTimer = 0;
    this.heartbeatTimer = 0;
    this.footstepTimer = 0;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.startDrone();
  }

  startDrone() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 42;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 110;

    gain.gain.value = 0.06;
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    this.droneOsc = osc;

    // Subtle eerie background music pad (detuned low fifth)
    const pad1 = this.ctx.createOscillator();
    const pad2 = this.ctx.createOscillator();
    const padGain = this.ctx.createGain();
    pad1.type = 'sine';
    pad2.type = 'sine';
    pad1.frequency.value = 55;
    pad2.frequency.value = 82.41;
    padGain.gain.value = 0.035;
    pad1.connect(padGain);
    pad2.connect(padGain);
    padGain.connect(this.ctx.destination);
    pad1.start();
    pad2.start();
  }

  playTick(isTock = false) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isTock ? 520 : 680, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.045);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playHeartbeat(intensity = 0.5) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(65, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.14);

    gain.gain.setValueAtTime(0.18 * intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playFootstep(intensity = 0.5) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.08);

    gain.gain.setValueAtTime(0.14 * intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playPickup() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.1, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.26);
    });
  }

  playClick() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(900, now);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  playSting() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.6);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.66);
  }
}

const audio = new HorrorAudio();

// --- Game State ---
let gameState = 'START'; // START | PLAYING | GAMEOVER | VICTORY
let lastTime = 0;
let tickParity = false;
let timeLeft = 180; // 3:00 countdown timer (Phase 15)
let score = 0; // Scoring system across all 4 levels (Phase 21)
let levelBannerText = '';
let levelBannerTimer = 0;

const WORLD_W = 1400;
const WORLD_H = 1000;

const keysPressed = {};
const mouse = { x: 0, y: 0, worldX: 0, worldY: 0 };

const player = {
  x: 160,
  y: 160,
  vx: 0,
  vy: 0,
  radius: 14,
  speed: 190,
  accel: 14,
  angle: 0,
  flashlightOn: true,
  battery: 100,
  keysCollected: 0,
};

const enemy = {
  x: 1180,
  y: 820,
  radius: 17,
  baseSpeed: 102,
  chaseSpeed: 142,
  angle: Math.PI,
  patrolIndex: 0,
  patrolPoints: [
    { x: 1180, y: 820 },
    { x: 1180, y: 180 },
    { x: 700, y: 500 },
    { x: 220, y: 820 },
    { x: 700, y: 820 },
  ],
};

// Map walls (x, y, w, h)
const walls = [
  // Outer boundary
  { x: 0, y: 0, w: WORLD_W, h: 28 },
  { x: 0, y: WORLD_H - 28, w: WORLD_W, h: 28 },
  { x: 0, y: 0, w: 28, h: WORLD_H },
  { x: WORLD_W - 28, y: 0, w: 28, h: WORLD_H },

  // Interior Clock Room chambers & pillars
  { x: 280, y: 28, w: 28, h: 280 },
  { x: 280, y: 440, w: 28, h: 320 },
  { x: 560, y: 180, w: 28, h: 300 },
  { x: 560, y: 620, w: 28, h: 220 },
  { x: 560, y: 180, w: 280, h: 28 },
  { x: 840, y: 180, w: 28, h: 240 },
  { x: 840, y: 560, w: 28, h: 260 },
  { x: 1080, y: 28, w: 28, h: 260 },
  { x: 1080, y: 420, w: 28, h: 360 },
  { x: 280, y: 760, w: 280, h: 28 },
  { x: 868, y: 760, w: 212, h: 28 },
];

// Abandoned Furniture (acts as obstacles + visual detail)
const furniture = [
  { type: 'table', x: 120, y: 360, w: 96, h: 56 },
  { type: 'chair', x: 148, y: 426, w: 32, h: 32 },
  { type: 'bookshelf', x: 316, y: 42, w: 120, h: 34 },
  { type: 'desk', x: 640, y: 240, w: 110, h: 54 },
  { type: 'chair', x: 678, y: 304, w: 34, h: 34 },
  { type: 'bookshelf', x: 876, y: 196, w: 36, h: 130 },
  { type: 'table', x: 660, y: 680, w: 100, h: 60 },
  { type: 'armchair', x: 390, y: 830, w: 52, h: 52 },
  { type: 'table', x: 1150, y: 240, w: 88, h: 52 },
  { type: 'bookshelf', x: 1140, y: 640, w: 130, h: 36 },
];

// Worn rugs on the floorboards
const rugs = [
  { x: 95, y: 335, w: 150, h: 140, color: '#261214' },
  { x: 620, y: 220, w: 150, h: 130, color: '#1b1e26' },
  { x: 360, y: 810, w: 120, h: 95, color: '#261912' },
];

// Old Grandfather Clocks (with animated hands)
const clocks = [
  { x: 70, y: 70, size: 22 },
  { x: 695, y: 220, size: 20 },
  { x: 1250, y: 75, size: 22 },
  { x: 420, y: 935, size: 20 },
  { x: 1260, y: 930, size: 22 },
  { x: 340, y: 540, size: 18 },
];

// Level 2: Second Horror Room (Crypt / Stone Chamber)
const level2Furniture = [
  { type: 'table', x: 180, y: 260, w: 120, h: 64 },
  { type: 'bookshelf', x: 420, y: 60, w: 150, h: 36 },
  { type: 'armchair', x: 460, y: 380, w: 56, h: 56 },
  { type: 'desk', x: 740, y: 420, w: 130, h: 60 },
  { type: 'chair', x: 785, y: 492, w: 36, h: 36 },
  { type: 'bookshelf', x: 960, y: 260, w: 40, h: 160 },
  { type: 'table', x: 360, y: 700, w: 140, h: 64 },
  { type: 'armchair', x: 1120, y: 760, w: 56, h: 56 },
];

const level2Rugs = [
  { x: 155, y: 235, w: 170, h: 120, color: '#141a24' },
  { x: 710, y: 395, w: 190, h: 145, color: '#1b1422' },
];

// Two independent interactive clocks in the second horror room (Phase 7 & 8)
const level2Clocks = [
  {
    name: 'First Clock',
    x: 140,
    y: 120,
    size: 24,
    hour: 12,
    minute: 0,
    targetHour: 6,
    targetMinute: 0,
    clue: 'First clock 6:00.',
    solved: false,
  },
  {
    name: 'Second Clock',
    x: 1220,
    y: 140,
    size: 24,
    hour: 12,
    minute: 0,
    targetHour: 9,
    targetMinute: 0,
    clue: 'Second clock: 9:00.',
    solved: false,
  },
];

// Level 3: Dark Haunted Clock Tower (Phase 11)
const level3Furniture = [
  { type: 'bookshelf', x: 180, y: 60, w: 160, h: 36 },
  { type: 'table', x: 160, y: 340, w: 110, h: 60 },
  { type: 'armchair', x: 420, y: 260, w: 56, h: 56 },
  { type: 'desk', x: 660, y: 440, w: 140, h: 64 },
  { type: 'chair', x: 710, y: 516, w: 36, h: 36 },
  { type: 'bookshelf', x: 940, y: 120, w: 40, h: 170 },
  { type: 'table', x: 960, y: 660, w: 120, h: 60 },
  { type: 'armchair', x: 360, y: 820, w: 56, h: 56 },
];

const level3Rugs = [
  { x: 135, y: 315, w: 160, h: 110, color: '#221118' },
  { x: 635, y: 415, w: 190, h: 145, color: '#1c1224' },
];

// Three independent interactive clocks in the Haunted Clock Tower (Phase 11, 12 & 13)
const level3Clocks = [
  {
    name: 'First Clock',
    x: 110,
    y: 110,
    size: 24,
    hour: 12,
    minute: 0,
    targetHour: 2,
    targetMinute: 0,
    clue: 'First clock 2:00.',
    solved: false,
  },
  {
    name: 'Second Clock',
    x: 700,
    y: 120,
    size: 26,
    hour: 12,
    minute: 0,
    targetHour: 4,
    targetMinute: 0,
    clue: 'Second clock 4:00.',
    solved: false,
  },
  {
    name: 'Third Clock',
    x: 1230,
    y: 860,
    size: 24,
    hour: 12,
    minute: 0,
    targetHour: 8,
    targetMinute: 0,
    clue: 'Third clock 8:00.',
    solved: false,
  },
];

// Spooky candle sconces for atmospheric lighting in Level 3
const towerSconces = [
  { x: 280, y: 160 },
  { x: 560, y: 320 },
  { x: 840, y: 280 },
  { x: 1080, y: 520 },
  { x: 420, y: 760 },
];

// Level 4: Final Haunted Clock Chamber (Phase 16)
const level4Furniture = [
  { type: 'bookshelf', x: 200, y: 80, w: 150, h: 36 },
  { type: 'table', x: 220, y: 420, w: 120, h: 64 },
  { type: 'armchair', x: 460, y: 320, w: 56, h: 56 },
  { type: 'desk', x: 680, y: 480, w: 140, h: 64 },
  { type: 'bookshelf', x: 960, y: 180, w: 40, h: 170 },
  { type: 'table', x: 980, y: 700, w: 120, h: 60 },
];

const level4Rugs = [
  { x: 195, y: 395, w: 170, h: 115, color: '#2b090d' },
  { x: 655, y: 455, w: 190, h: 145, color: '#240812' },
];

// Four independent interactive clocks in the Final Haunted Clock Chamber (Phase 16, 17 & 18)
const level4Clocks = [
  { name: 'First Clock', x: 110, y: 110, size: 24, hour: 12, minute: 0, targetHour: 3, targetMinute: 0, clue: 'First clock 3:00.', solved: false },
  { name: 'Second Clock', x: 1230, y: 110, size: 24, hour: 12, minute: 0, targetHour: 6, targetMinute: 0, clue: 'Second clock 6:00.', solved: false },
  { name: 'Third Clock', x: 110, y: 880, size: 24, hour: 12, minute: 0, targetHour: 9, targetMinute: 0, clue: 'Third clock 9:00.', solved: false },
  { name: 'Fourth Clock', x: 1230, y: 880, size: 24, hour: 12, minute: 0, targetHour: 12, targetMinute: 0, clue: 'Fourth clock 12:00.', solved: false },
];

// Moving Obstacles & Hazards (Phase 9 & 19: Clockwork Gears / Pendulum Blades)
const movingObstacles = [
  { x: 420, y: 380, radius: 18, vx: 125, vy: 0, minX: 340, maxX: 520, minY: 380, maxY: 380 },
  { x: 700, y: 500, radius: 20, vx: 0, vy: 135, minX: 700, maxX: 700, minY: 320, maxY: 640 },
  { x: 960, y: 460, radius: 18, vx: 140, vy: 0, minX: 890, maxX: 1040, minY: 460, maxY: 460 },
  { x: 460, y: 860, radius: 18, vx: 120, vy: 0, minX: 340, maxX: 540, minY: 860, maxY: 860 },
  { x: 200, y: 600, radius: 19, vx: 0, vy: 145, minX: 200, maxX: 200, minY: 460, maxY: 740 },
  { x: 1180, y: 340, radius: 19, vx: 135, vy: 0, minX: 1120, maxX: 1300, minY: 340, maxY: 340 },
];

let activeClock = null;

// Floating dust motes for horror atmosphere
const dustMotes = Array.from({ length: 65 }, () => ({
  x: Math.random() * WORLD_W,
  y: Math.random() * WORLD_H,
  r: 0.8 + Math.random() * 1.8,
  vx: (Math.random() - 0.5) * 10,
  vy: -4 - Math.random() * 8,
  alpha: 0.15 + Math.random() * 0.35,
}));

// 3 Winding Keys to collect
let collectibles = [];
const exitDoor = { x: 1340, y: 460, w: 32, h: 88, unlocked: false };

// Interactive Master Clock (Phase 4 & 5)
let currentLevel = 1;
const masterClock = {
  x: 1180,
  y: 495,
  size: 26,
  hour: 12,
  minute: 0,
  targetHour: 3,
  targetMinute: 0,
  solved: false,
  modalOpen: false,
  dragging: null, // 'hour' | 'minute' | null
};

function resetGame() {
  player.x = 140;
  player.y = 140;
  player.vx = 0;
  player.vy = 0;
  player.angle = 0;
  player.flashlightOn = true;
  player.battery = 100;
  player.keysCollected = 0;

  enemy.x = 1180;
  enemy.y = 820;
  enemy.patrolIndex = 0;

  collectibles = [
    { x: 150, y: 870, collected: false, bob: 0 },
    { x: 700, y: 340, collected: false, bob: 1.5 },
    { x: 1240, y: 140, collected: false, bob: 3.1 },
  ];

  exitDoor.unlocked = false;
  currentLevel = 1;
  timeLeft = 180;
  score = 0;
  levelBannerText = 'LEVEL 1 — THE CLOCK ROOM';
  levelBannerTimer = 2.5;
  enemy.baseSpeed = 102;
  enemy.chaseSpeed = 142;
  masterClock.hour = 12;
  masterClock.minute = 0;
  masterClock.targetHour = 3;
  masterClock.targetMinute = 0;
  masterClock.solved = false;
  masterClock.modalOpen = false;
  masterClock.dragging = null;
  level2Clocks.forEach((c) => {
    c.hour = 12;
    c.minute = 0;
    c.solved = false;
  });
  level3Clocks.forEach((c) => {
    c.hour = 12;
    c.minute = 0;
    c.solved = false;
  });
  level4Clocks.forEach((c) => {
    c.hour = 12;
    c.minute = 0;
    c.solved = false;
  });
  activeClock = masterClock;
  clockModal.classList.add('hidden');
  clockModal.classList.remove('active');
  if (clockClueEl) clockClueEl.innerHTML = 'Clue: <strong>Set the clock to 3:00.</strong>';
  renderInteractiveClock();
  updateHUD();
}

function updateHUD() {
  keysCountEl.textContent = `${player.keysCollected} / 3`;
  if (scoreValueEl) scoreValueEl.textContent = score;
  if (timerValueEl) {
    const mins = Math.floor(Math.max(0, timeLeft) / 60);
    const secs = Math.floor(Math.max(0, timeLeft) % 60);
    timerValueEl.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    timerValueEl.style.color = timeLeft <= 30 ? '#ff4444' : '#d8c7a8';
  }
  batteryFillEl.style.width = `${Math.max(0, player.battery)}%`;
  if (levelBadgeEl) levelBadgeEl.textContent = `LEVEL ${currentLevel}`;
  if (exitDoor.unlocked) {
    objectiveTextEl.textContent = 'Exit Unlocked! Reach the East Exit Door!';
  } else if (currentLevel === 1) {
    objectiveTextEl.textContent = 'Clue: Set the clock to 3:00. (Press E near clock)';
  } else if (currentLevel === 2) {
    const solvedCount = level2Clocks.filter((c) => c.solved).length;
    objectiveTextEl.textContent = `First clock 6:00. | Second clock: 9:00. (${solvedCount}/2 solved — Press E)`;
  } else if (currentLevel === 3) {
    const solvedCount = level3Clocks.filter((c) => c.solved).length;
    objectiveTextEl.textContent = `First clock 2:00. | Second clock 4:00. | Third clock 8:00. (${solvedCount}/3 solved)`;
  } else {
    const solvedCount = level4Clocks.filter((c) => c.solved).length;
    objectiveTextEl.textContent = `1st: 3:00 | 2nd: 6:00 | 3rd: 9:00 | 4th: 12:00 (${solvedCount}/4 solved)`;
  }
}

// --- Interactive Master Clock Logic (Phase 4) ---
function initClockTicks() {
  if (!clockTicksEl) return;
  clockTicksEl.innerHTML = '';
  for (let i = 0; i < 12; i++) {
    const angle = ((i * 30 - 90) * Math.PI) / 180;
    const x1 = 120 + Math.cos(angle) * 84;
    const y1 = 120 + Math.sin(angle) * 84;
    const x2 = 120 + Math.cos(angle) * 94;
    const y2 = 120 + Math.sin(angle) * 94;
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', x1);
    line.setAttribute('y1', y1);
    line.setAttribute('x2', x2);
    line.setAttribute('y2', y2);
    line.setAttribute('stroke', i % 3 === 0 ? '#d4a857' : '#6b6359');
    line.setAttribute('stroke-width', i % 3 === 0 ? '3' : '1.5');
    clockTicksEl.appendChild(line);
  }
}
initClockTicks();

function renderInteractiveClock() {
  const target = activeClock || masterClock;
  const hourAngle = (((target.hour % 12) + target.minute / 60) * 30 - 90) * (Math.PI / 180);
  const minAngle = (target.minute * 6 - 90) * (Math.PI / 180);

  hourHandEl.setAttribute('x2', 120 + Math.cos(hourAngle) * 56);
  hourHandEl.setAttribute('y2', 120 + Math.sin(hourAngle) * 56);

  minuteHandEl.setAttribute('x2', 120 + Math.cos(minAngle) * 82);
  minuteHandEl.setAttribute('y2', 120 + Math.sin(minAngle) * 82);

  const hh = String(target.hour).padStart(2, '0');
  const mm = String(target.minute).padStart(2, '0');
  clockReadoutEl.textContent = `${hh}:${mm}`;
}

function checkMasterClockSolved() {
  const target = activeClock || masterClock;
  if (!target.solved && target.hour === target.targetHour && target.minute === target.targetMinute) {
    audio.playPickup();
    target.solved = true;

    // Award points for correct answer + speed bonus (Phase 21)
    const speedBonus = Math.floor(Math.max(0, timeLeft) * 2);
    score += 100 * currentLevel + speedBonus;

    if (currentLevel === 1) {
      // Unlock Level 2
      currentLevel = 2;
      levelBannerText = 'LEVEL 2 — THE CRYPT';
      levelBannerTimer = 2.5;
      enemy.baseSpeed = 115;
      enemy.chaseSpeed = 155;
      if (clockClueEl) {
        clockClueEl.innerHTML = '<span style="color:#7be094">Correct! Level 2 Unlocked.</span>';
      }
      updateHUD();
      setTimeout(() => {
        toggleClockModal(false);
      }, 750);
    } else if (currentLevel === 2) {
      const allSolved = level2Clocks.every((c) => c.solved);
      if (allSolved) {
        currentLevel = 3;
        levelBannerText = 'LEVEL 3 — HAUNTED CLOCK TOWER';
        levelBannerTimer = 2.5;
        exitDoor.unlocked = false;
        enemy.baseSpeed = 128;
        enemy.chaseSpeed = 168;
        if (clockClueEl) {
          clockClueEl.innerHTML = '<span style="color:#7be094">Both clocks solved! Level 3 Unlocked!</span>';
        }
      } else if (clockClueEl) {
        clockClueEl.innerHTML = '<span style="color:#7be094">Correct! Solve the remaining clock.</span>';
      }
      updateHUD();
      setTimeout(() => {
        toggleClockModal(false);
      }, 750);
    } else if (currentLevel === 3) {
      const allSolved = level3Clocks.every((c) => c.solved);
      if (allSolved) {
        currentLevel = 4;
        levelBannerText = 'LEVEL 4 — FINAL CLOCK CHAMBER';
        levelBannerTimer = 2.5;
        exitDoor.unlocked = false;
        enemy.baseSpeed = 138;
        enemy.chaseSpeed = 178;
        if (clockClueEl) {
          clockClueEl.innerHTML = '<span style="color:#7be094">All 3 Tower Clocks solved! Final Chamber Unlocked!</span>';
        }
      } else if (clockClueEl) {
        clockClueEl.innerHTML = '<span style="color:#7be094">Correct! Solve the remaining Tower Clocks.</span>';
      }
      updateHUD();
      setTimeout(() => {
        toggleClockModal(false);
      }, 750);
    } else {
      const allSolved = level4Clocks.every((c) => c.solved);
      if (allSolved) {
        exitDoor.unlocked = true;
        if (clockClueEl) {
          clockClueEl.innerHTML = '<span style="color:#7be094">All 4 Final Clocks solved! Exit Unlocked!</span>';
        }
      } else if (clockClueEl) {
        clockClueEl.innerHTML = '<span style="color:#7be094">Correct! Solve the remaining Final Clocks.</span>';
      }
      updateHUD();
      setTimeout(() => {
        toggleClockModal(false);
      }, 750);
    }
  }
}

function toggleClockModal(open, clockObj = null) {
  masterClock.modalOpen = open;
  if (open) {
    activeClock = clockObj || masterClock;
    if (clockClueEl) {
      const clueText = activeClock.clue || 'Set the clock to 3:00.';
      clockClueEl.innerHTML = `Clue: <strong>${clueText}</strong>`;
    }
    clockModal.classList.remove('hidden');
    clockModal.classList.add('active');
    renderInteractiveClock();
  } else {
    masterClock.dragging = null;
    clockModal.classList.remove('active');
    clockModal.classList.add('hidden');
  }
}

hourPrevBtn.addEventListener('click', () => {
  const target = activeClock || masterClock;
  if (target.solved) return;
  target.hour = target.hour === 1 ? 12 : target.hour - 1;
  audio.playClick();
  renderInteractiveClock();
  checkMasterClockSolved();
});

hourNextBtn.addEventListener('click', () => {
  const target = activeClock || masterClock;
  if (target.solved) return;
  target.hour = target.hour === 12 ? 1 : target.hour + 1;
  audio.playClick();
  renderInteractiveClock();
  checkMasterClockSolved();
});

minPrevBtn.addEventListener('click', () => {
  const target = activeClock || masterClock;
  if (target.solved) return;
  target.minute = (target.minute - 5 + 60) % 60;
  audio.playClick();
  renderInteractiveClock();
  checkMasterClockSolved();
});

minNextBtn.addEventListener('click', () => {
  const target = activeClock || masterClock;
  if (target.solved) return;
  target.minute = (target.minute + 5) % 60;
  audio.playClick();
  renderInteractiveClock();
  checkMasterClockSolved();
});

hourHandEl.addEventListener('mousedown', (e) => {
  const target = activeClock || masterClock;
  if (target.solved) return;
  e.stopPropagation();
  masterClock.dragging = 'hour';
});

minuteHandEl.addEventListener('mousedown', (e) => {
  const target = activeClock || masterClock;
  if (target.solved) return;
  e.stopPropagation();
  masterClock.dragging = 'minute';
});

window.addEventListener('mouseup', () => {
  masterClock.dragging = null;
});

interactiveClock.addEventListener('mousemove', (e) => {
  const target = activeClock || masterClock;
  if (!masterClock.dragging || target.solved) return;
  const rect = interactiveClock.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let deg = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90;
  if (deg < 0) deg += 360;

  if (masterClock.dragging === 'hour') {
    const newHour = Math.round(deg / 30) % 12 || 12;
    if (newHour !== target.hour) {
      target.hour = newHour;
      audio.playClick();
    }
  } else if (masterClock.dragging === 'minute') {
    const newMin = (Math.round(deg / 30) * 5) % 60;
    if (newMin !== target.minute) {
      target.minute = newMin;
      audio.playClick();
    }
  }
  renderInteractiveClock();
  checkMasterClockSolved();
});

// --- Resize ---
function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// --- Input ---
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keysPressed[k] = true;
  if (gameState === 'PLAYING') {
    if (k === 'f' && !masterClock.modalOpen && player.battery > 0) {
      player.flashlightOn = !player.flashlightOn;
      audio.playClick();
    } else if (k === 'e') {
      if (masterClock.modalOpen) {
        toggleClockModal(false);
      } else if (currentLevel === 1) {
        if (Math.hypot(player.x - masterClock.x, player.y - masterClock.y) < 70) {
          toggleClockModal(true, masterClock);
        }
      } else {
        const list = currentLevel === 4 ? level4Clocks : currentLevel === 3 ? level3Clocks : level2Clocks;
        const nearbyClock = list.find(
          (c) => !c.solved && Math.hypot(player.x - c.x, player.y - c.y) < 70
        );
        if (nearbyClock) {
          toggleClockModal(true, nearbyClock);
        }
      }
    } else if (k === 'escape' && masterClock.modalOpen) {
      toggleClockModal(false);
    }
  }
});

window.addEventListener('keyup', (e) => {
  keysPressed[e.key.toLowerCase()] = false;
});

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
});

playBtn.addEventListener('click', () => {
  audio.init();
  resetGame();
  gameState = 'PLAYING';
  startScreen.classList.remove('active');
  startScreen.classList.add('hidden');
  hud.classList.remove('hidden');
});

restartBtn.addEventListener('click', () => {
  audio.init();
  resetGame();
  gameState = 'PLAYING';
  endScreen.classList.remove('active');
  endScreen.classList.add('hidden');
  hud.classList.remove('hidden');
});

mainMenuBtn.addEventListener('click', () => {
  resetGame();
  gameState = 'START';
  endScreen.classList.remove('active');
  endScreen.classList.add('hidden');
  hud.classList.add('hidden');
  startScreen.classList.remove('hidden');
  startScreen.classList.add('active');
});

// --- Collision Helpers ---
function circleRectCollide(cx, cy, cr, rx, ry, rw, rh) {
  const closestX = Math.max(rx, Math.min(cx, rx + rw));
  const closestY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < cr * cr;
}

function moveWithCollisions(entity, dx, dy) {
  const activeFurniture =
    currentLevel === 4
      ? level4Furniture
      : currentLevel === 3
        ? level3Furniture
        : currentLevel === 2
          ? level2Furniture
          : furniture;
  const obstacles = [...walls, ...activeFurniture];
  entity.x += dx;
  for (const w of obstacles) {
    if (circleRectCollide(entity.x, entity.y, entity.radius, w.x, w.y, w.w, w.h)) {
      entity.x -= dx;
      break;
    }
  }
  entity.y += dy;
  for (const w of obstacles) {
    if (circleRectCollide(entity.x, entity.y, entity.radius, w.x, w.y, w.w, w.h)) {
      entity.y -= dy;
      break;
    }
  }
}

// --- Update ---
function update(dt) {
  if (gameState !== 'PLAYING') return;

  // Countdown timer (Phase 15)
  if (levelBannerTimer > 0) levelBannerTimer = Math.max(0, levelBannerTimer - dt);
  timeLeft -= dt;
  if (timeLeft <= 0) {
    timeLeft = 0;
    updateHUD();
    triggerEnd(false, 'Time ran out. The final chime sealed your fate.');
    return;
  }

  if (masterClock.modalOpen) {
    updateHUD();
    return;
  }

  // Dust motes drift
  for (const m of dustMotes) {
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    if (m.y < 0) m.y = WORLD_H;
    if (m.x < 0) m.x = WORLD_W;
    if (m.x > WORLD_W) m.x = 0;
  }

  // Clock tick sound every 1s
  audio.tickTimer += dt;
  if (audio.tickTimer >= 1.0) {
    audio.tickTimer = 0;
    tickParity = !tickParity;
    audio.playTick(tickParity);
  }

  // Smooth player movement (WASD / Arrow keys)
  let mx = 0;
  let my = 0;
  if (keysPressed['w'] || keysPressed['arrowup']) my -= 1;
  if (keysPressed['s'] || keysPressed['arrowdown']) my += 1;
  if (keysPressed['a'] || keysPressed['arrowleft']) mx -= 1;
  if (keysPressed['d'] || keysPressed['arrowright']) mx += 1;

  if (mx !== 0 || my !== 0) {
    const len = Math.hypot(mx, my);
    mx /= len;
    my /= len;
  }

  const targetVx = mx * player.speed;
  const targetVy = my * player.speed;
  const blend = Math.min(1, player.accel * dt);
  player.vx += (targetVx - player.vx) * blend;
  player.vy += (targetVy - player.vy) * blend;

  if (Math.abs(player.vx) > 0.5 || Math.abs(player.vy) > 0.5) {
    moveWithCollisions(player, player.vx * dt, player.vy * dt);
  }

  // Keep player strictly inside room boundaries
  const wallPad = 28 + player.radius;
  player.x = Math.max(wallPad, Math.min(WORLD_W - wallPad, player.x));
  player.y = Math.max(wallPad, Math.min(WORLD_H - wallPad, player.y));

  // Moving Obstacles update & collision detection (Phase 9)
  for (const obs of movingObstacles) {
    obs.x += obs.vx * dt;
    obs.y += obs.vy * dt;
    if (obs.x < obs.minX || obs.x > obs.maxX) {
      obs.vx *= -1;
      obs.x = Math.max(obs.minX, Math.min(obs.maxX, obs.x));
    }
    if (obs.y < obs.minY || obs.y > obs.maxY) {
      obs.vy *= -1;
      obs.y = Math.max(obs.minY, Math.min(obs.maxY, obs.y));
    }

    const dx = player.x - obs.x;
    const dy = player.y - obs.y;
    const dist = Math.hypot(dx, dy);
    const minDist = player.radius + obs.radius;
    if (dist < minDist && dist > 0) {
      const overlap = minDist - dist;
      const nx = dx / dist;
      const ny = dy / dist;
      player.x += nx * overlap;
      player.y += ny * overlap;
      player.vx = nx * 160;
      player.vy = ny * 160;
    }
  }

  // Camera offset
  const camX = Math.max(0, Math.min(WORLD_W - canvas.width, player.x - canvas.width / 2));
  const camY = Math.max(0, Math.min(WORLD_H - canvas.height, player.y - canvas.height / 2));
  mouse.worldX = mouse.x + camX;
  mouse.worldY = mouse.y + camY;
  player.angle = Math.atan2(mouse.worldY - player.y, mouse.worldX - player.x);

  // Flashlight battery
  if (player.flashlightOn) {
    player.battery = Math.max(0, player.battery - 3.2 * dt);
    if (player.battery === 0) player.flashlightOn = false;
  } else {
    player.battery = Math.min(100, player.battery + 6.5 * dt);
  }

  // Collectibles
  for (const key of collectibles) {
    key.bob += dt * 3;
    if (!key.collected && Math.hypot(player.x - key.x, player.y - key.y) < player.radius + 16) {
      key.collected = true;
      player.keysCollected += 1;
      audio.playPickup();
      if (player.keysCollected >= 3 && currentLevel === 2 && level2Clocks.every((c) => c.solved)) {
        exitDoor.unlocked = true;
      }
      updateHUD();
    }
  }

  // Moving Obstacles (Spinning Clockwork Gears)
  for (const obs of movingObstacles) {
    ctx.save();
    ctx.translate(obs.x, obs.y);
    ctx.rotate(time * 0.004);
    ctx.fillStyle = '#2e2218';
    ctx.beginPath();
    ctx.arc(0, 0, obs.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8b1e1e';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Gear teeth
    ctx.strokeStyle = '#d4a857';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (obs.radius - 6), Math.sin(a) * (obs.radius - 6));
      ctx.lineTo(Math.cos(a) * (obs.radius + 4), Math.sin(a) * (obs.radius + 4));
      ctx.stroke();
    }
    ctx.restore();
  }

  // Unseen Threat: approaches faster with racing heartbeat & footsteps (Phase 14 & 19)
  const distToPlayer = Math.hypot(player.x - enemy.x, player.y - enemy.y);
  const isChasing = distToPlayer < 480;
  const target = player; // Always creeps toward the player
  const speed = isChasing ? enemy.chaseSpeed * 0.92 : enemy.baseSpeed * 0.78;

  const angleToTarget = Math.atan2(target.y - enemy.y, target.x - enemy.x);
  enemy.angle = angleToTarget;
  moveWithCollisions(enemy, Math.cos(angleToTarget) * speed * dt, Math.sin(angleToTarget) * speed * dt);

  // Proximity racing heartbeat & approaching footsteps
  if (distToPlayer < 460) {
    const intensity = Math.max(0.1, 1 - distToPlayer / 460);
    const hbInterval = Math.max(0.28, 0.95 - intensity * 0.65);
    audio.heartbeatTimer += dt;
    if (audio.heartbeatTimer >= hbInterval) {
      audio.heartbeatTimer = 0;
      audio.playHeartbeat(intensity);
    }

    const stepInterval = Math.max(0.32, 1.05 - intensity * 0.7);
    audio.footstepTimer += dt;
    if (audio.footstepTimer >= stepInterval) {
      audio.footstepTimer = 0;
      audio.playFootstep(intensity);
    }
  }

  // Check caught
  if (distToPlayer < player.radius + enemy.radius - 2) {
    triggerEnd(false);
    return;
  }

  // Check victory
  if (
    exitDoor.unlocked &&
    circleRectCollide(player.x, player.y, player.radius + 4, exitDoor.x, exitDoor.y, exitDoor.w, exitDoor.h)
  ) {
    triggerEnd(true);
  }

  updateHUD();
}

function triggerEnd(victory, customMessage = null) {
  gameState = victory ? 'VICTORY' : 'GAMEOVER';
  masterClock.modalOpen = false;
  clockModal.classList.add('hidden');
  clockModal.classList.remove('active');
  hud.classList.add('hidden');
  endScreen.classList.remove('hidden');
  endScreen.classList.add('active');

  if (victory) {
    const escapeBonus = Math.floor(Math.max(0, timeLeft) * 5);
    score += escapeBonus;
    endTitleEl.textContent = 'YOU ESCAPED';
    endTitleEl.classList.add('victory');
    endSubtitleEl.textContent = `${customMessage || 'You solved all four chambers and escaped!'} Final Score: ${score}`;
    audio.playPickup();
  } else {
    endTitleEl.textContent = 'YOU DIED';
    endTitleEl.classList.remove('victory');
    endSubtitleEl.textContent = `${customMessage || 'The Clockwork Stalker claimed another soul.'} Final Score: ${score}`;
    audio.playSting();
  }
}

// --- Render ---
function drawStartBackground(time) {
  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const r = Math.min(canvas.width, canvas.height) * 0.36;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(139, 30, 30, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  // Rotating subtle gear teeth
  ctx.rotate(time * 0.00015);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (r - 12), Math.sin(a) * (r - 12));
    ctx.lineTo(Math.cos(a) * (r + 12), Math.sin(a) * (r + 12));
    ctx.stroke();
  }
  ctx.restore();
}

function render(time) {
  if (gameState === 'START') {
    drawStartBackground(time);
    return;
  }

  ctx.fillStyle =
    currentLevel === 4 ? '#080305' : currentLevel === 3 ? '#07060b' : currentLevel === 2 ? '#0b0d12' : '#09090c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const camX = Math.max(0, Math.min(WORLD_W - canvas.width, player.x - canvas.width / 2));
  const camY = Math.max(0, Math.min(WORLD_H - canvas.height, player.y - canvas.height / 2));

  // Screen shake when threat is very close (Phase 19)
  const distShake = Math.hypot(player.x - enemy.x, player.y - enemy.y);
  let shakeX = 0;
  let shakeY = 0;
  if (distShake < 220) {
    const mag = (1 - distShake / 220) * 5;
    shakeX = (Math.random() - 0.5) * mag * 2;
    shakeY = (Math.random() - 0.5) * mag * 2;
  }

  ctx.save();
  ctx.translate(-camX + shakeX, -camY + shakeY);

  // Floor
  ctx.strokeStyle =
    currentLevel === 4 ? '#1c090e' : currentLevel === 3 ? '#17121e' : currentLevel === 2 ? '#151a24' : '#121115';
  ctx.lineWidth = 1;
  const gridStep = currentLevel === 4 ? 64 : currentLevel === 3 ? 72 : currentLevel === 2 ? 80 : 64;
  for (let x = 0; x < WORLD_W; x += gridStep) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, WORLD_H);
    ctx.stroke();
  }
  for (let y = 0; y < WORLD_H; y += gridStep) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WORLD_W, y);
    ctx.stroke();
  }

  const activeRugs =
    currentLevel === 4 ? level4Rugs : currentLevel === 3 ? level3Rugs : currentLevel === 2 ? level2Rugs : rugs;
  const activeFurniture =
    currentLevel === 4
      ? level4Furniture
      : currentLevel === 3
        ? level3Furniture
        : currentLevel === 2
          ? level2Furniture
          : furniture;
  const activeClocks =
    currentLevel === 4 ? level4Clocks : currentLevel === 3 ? level3Clocks : currentLevel === 2 ? level2Clocks : clocks;

  // Worn rugs
  for (const r of activeRugs) {
    ctx.fillStyle = r.color;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = 'rgba(130, 100, 70, 0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(r.x + 6, r.y + 6, r.w - 12, r.h - 12);
  }

  // Abandoned Furniture
  for (const f of activeFurniture) {
    ctx.fillStyle = '#241914';
    ctx.fillRect(f.x, f.y, f.w, f.h);
    ctx.strokeStyle = '#3d2b22';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(f.x, f.y, f.w, f.h);

    if (f.type === 'bookshelf') {
      ctx.fillStyle = '#18100c';
      ctx.fillRect(f.x + 4, f.y + 4, f.w - 8, f.h - 8);
    } else if (f.type === 'armchair') {
      ctx.fillStyle = '#361717';
      ctx.fillRect(f.x + 6, f.y + 6, f.w - 12, f.h - 12);
    } else if (f.type === 'table' || f.type === 'desk') {
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.moveTo(f.x + 4, f.y + f.h / 2);
      ctx.lineTo(f.x + f.w - 4, f.y + f.h / 2);
      ctx.stroke();
    }
  }

  // Old Grandfather Clocks (with animated hands)
  for (const c of activeClocks) {
    const s = c.size;
    ctx.fillStyle = '#211610';
    ctx.fillRect(c.x - s, c.y - s, s * 2, s * 2);
    ctx.strokeStyle = '#5c4632';
    ctx.lineWidth = 2;
    ctx.strokeRect(c.x - s, c.y - s, s * 2, s * 2);

    // Clock face
    ctx.fillStyle = '#cfc2aa';
    ctx.beginPath();
    ctx.arc(c.x, c.y, s * 0.55, 0, Math.PI * 2);
    ctx.fill();

    // Animated clock hands
    const secAngle = (time * 0.002) % (Math.PI * 2);
    const minAngle = (time * 0.0002) % (Math.PI * 2);
    ctx.strokeStyle = '#1a1410';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(c.x, c.y);
    ctx.lineTo(c.x + Math.cos(secAngle) * (s * 0.42), c.y + Math.sin(secAngle) * (s * 0.42));
    ctx.moveTo(c.x, c.y);
    ctx.lineTo(c.x + Math.cos(minAngle) * (s * 0.3), c.y + Math.sin(minAngle) * (s * 0.3));
    ctx.stroke();
  }

  // Master Clock (Interactive Puzzle)
  ctx.save();
  ctx.fillStyle = masterClock.solved ? '#1e3324' : '#2b1614';
  ctx.fillRect(masterClock.x - masterClock.size, masterClock.y - masterClock.size, masterClock.size * 2, masterClock.size * 2);
  ctx.strokeStyle = masterClock.solved ? '#7be094' : '#d4a857';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(masterClock.x - masterClock.size, masterClock.y - masterClock.size, masterClock.size * 2, masterClock.size * 2);
  ctx.fillStyle = '#e6dccb';
  ctx.beginPath();
  ctx.arc(masterClock.x, masterClock.y, masterClock.size * 0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Spooky Decorations & Atmospheric Candlelight in Level 3 (Haunted Clock Tower)
  if (currentLevel === 3) {
    // Corner cobwebs
    ctx.save();
    ctx.strokeStyle = 'rgba(200, 195, 210, 0.16)';
    ctx.lineWidth = 1;
    const corners = [
      [28, 28, 1, 1],
      [WORLD_W - 28, 28, -1, 1],
      [28, WORLD_H - 28, 1, -1],
      [WORLD_W - 28, WORLD_H - 28, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + sy * i * 18);
        ctx.lineTo(cx + sx * i * 18, cy);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Flickering candle sconces
    for (const s of towerSconces) {
      const flicker = 0.85 + Math.sin(time * 0.012 + s.x) * 0.15;
      const glow = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, 75 * flicker);
      glow.addColorStop(0, 'rgba(255, 160, 60, 0.35)');
      glow.addColorStop(1, 'rgba(255, 100, 30, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 75 * flicker, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Exit Door
  ctx.fillStyle = exitDoor.unlocked ? '#1f4a2a' : '#381212';
  ctx.fillRect(exitDoor.x, exitDoor.y, exitDoor.w, exitDoor.h);
  ctx.strokeStyle = exitDoor.unlocked ? '#7be094' : '#8b1e1e';
  ctx.lineWidth = 2;
  ctx.strokeRect(exitDoor.x, exitDoor.y, exitDoor.w, exitDoor.h);
  // Door lock plate
  ctx.fillStyle = exitDoor.unlocked ? '#7be094' : '#d4a857';
  ctx.beginPath();
  ctx.arc(exitDoor.x + 8, exitDoor.y + exitDoor.h / 2, 4, 0, Math.PI * 2);
  ctx.fill();

  // Collectibles (Winding Keys)
  for (const key of collectibles) {
    if (key.collected) continue;
    const by = key.y + Math.sin(key.bob) * 4;
    ctx.fillStyle = '#d4a857';
    ctx.beginPath();
    ctx.arc(key.x, by, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff0c2';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Walls
  ctx.fillStyle = '#18161a';
  ctx.strokeStyle = '#2e2930';
  ctx.lineWidth = 1.5;
  for (const w of walls) {
    ctx.fillRect(w.x, w.y, w.w, w.h);
    ctx.strokeRect(w.x, w.y, w.w, w.h);
  }

  // Moving Obstacles (Spinning Clockwork Gears)
  for (const obs of movingObstacles) {
    ctx.save();
    ctx.translate(obs.x, obs.y);
    ctx.rotate(time * 0.004);
    ctx.fillStyle = '#2e2218';
    ctx.beginPath();
    ctx.arc(0, 0, obs.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8b1e1e';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Gear teeth
    ctx.strokeStyle = '#d4a857';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (obs.radius - 6), Math.sin(a) * (obs.radius - 6));
      ctx.lineTo(Math.cos(a) * (obs.radius + 4), Math.sin(a) * (obs.radius + 4));
      ctx.stroke();
    }
    ctx.restore();
  }

  // Enemy
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.rotate(enemy.angle);
  ctx.fillStyle = '#1a0a0c';
  ctx.beginPath();
  ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6e1414';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Glowing red eyes
  ctx.fillStyle = '#ff2a2a';
  ctx.beginPath();
  ctx.arc(8, -5, 2.5, 0, Math.PI * 2);
  ctx.arc(8, 5, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Player
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.angle);
  ctx.fillStyle = '#8c7f70';
  ctx.beginPath();
  ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d4a857';
  ctx.fillRect(8, -3, 10, 6);
  ctx.restore();

  ctx.restore();

  // Darkness & Flashlight Mask
  const px = player.x - camX;
  const py = player.y - camY;

  // Warm flashlight cone glow
  if (player.flashlightOn && player.battery > 0) {
    const flicker = player.battery < 20 && Math.random() < 0.2 ? 0.55 : 1;
    const coneLen = 380 * flicker;
    const spread = 0.46;
    const beamGrad = ctx.createRadialGradient(px, py, 10, px, py, coneLen);
    beamGrad.addColorStop(0, 'rgba(255, 225, 160, 0.28)');
    beamGrad.addColorStop(0.6, 'rgba(255, 200, 120, 0.10)');
    beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.save();
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.arc(px, py, coneLen, player.angle - spread, player.angle + spread, false);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Smooth radial darkness vignette (keeps player & immediate surroundings clearly visible)
  ctx.save();
  const darkGrad = ctx.createRadialGradient(px, py, 95, px, py, 460);
  darkGrad.addColorStop(0, 'rgba(3, 3, 5, 0)');
  darkGrad.addColorStop(0.55, 'rgba(3, 3, 5, 0.52)');
  darkGrad.addColorStop(1, 'rgba(3, 3, 5, 0.90)');
  ctx.fillStyle = darkGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();

  // Floating dust motes
  ctx.save();
  ctx.translate(-camX, -camY);
  for (const m of dustMotes) {
    ctx.fillStyle = `rgba(210, 200, 185, ${m.alpha})`;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Interaction prompt for interactive clocks
  let promptClock = null;
  if (!masterClock.modalOpen) {
    if (currentLevel === 1 && !masterClock.solved && Math.hypot(player.x - masterClock.x, player.y - masterClock.y) < 70) {
      promptClock = { x: masterClock.x, y: masterClock.y, label: 'Press E to inspect Master Clock' };
    } else if (currentLevel >= 2) {
      const list = currentLevel === 4 ? level4Clocks : currentLevel === 3 ? level3Clocks : level2Clocks;
      const c = list.find((clk) => !clk.solved && Math.hypot(player.x - clk.x, player.y - clk.y) < 70);
      if (c) promptClock = { x: c.x, y: c.y, label: `Press E to inspect ${c.name}` };
    }
  }
  if (promptClock) {
    ctx.save();
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10, 10, 12, 0.85)';
    ctx.fillRect(promptClock.x - camX - 115, promptClock.y - camY - 54, 230, 26);
    ctx.strokeStyle = '#d4a857';
    ctx.strokeRect(promptClock.x - camX - 115, promptClock.y - camY - 54, 230, 26);
    ctx.fillStyle = '#e6dccb';
    ctx.fillText(promptClock.label, promptClock.x - camX, promptClock.y - camY - 37);
    ctx.restore();
  }

  // Moving Obstacles (Spinning Clockwork Gears)
  for (const obs of movingObstacles) {
    ctx.save();
    ctx.translate(obs.x, obs.y);
    ctx.rotate(time * 0.004);
    ctx.fillStyle = '#2e2218';
    ctx.beginPath();
    ctx.arc(0, 0, obs.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8b1e1e';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Gear teeth
    ctx.strokeStyle = '#d4a857';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (obs.radius - 6), Math.sin(a) * (obs.radius - 6));
      ctx.lineTo(Math.cos(a) * (obs.radius + 4), Math.sin(a) * (obs.radius + 4));
      ctx.stroke();
    }
    ctx.restore();
  }

  // Enemy eyes pierce the darkness only when very close (unseen threat)
  const distToPlayer = Math.hypot(player.x - enemy.x, player.y - enemy.y);
  if (distToPlayer < 190) {
    const ex = enemy.x - camX;
    const ey = enemy.y - camY;
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(enemy.angle);
    ctx.fillStyle = 'rgba(255, 35, 35, 0.75)';
    ctx.beginPath();
    ctx.arc(8, -5, 2.2, 0, Math.PI * 2);
    ctx.arc(8, 5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Subtle blood-red horror vignette when stalker is close
    const danger = Math.max(0, 1 - distToPlayer / 320) * 0.35;
    if (danger > 0) {
      const grad = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        canvas.height * 0.25,
        canvas.width / 2,
        canvas.height / 2,
        canvas.width * 0.7
      );
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(120, 10, 10, ${danger})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }
  // Level Transition Banner Animation (Phase 25)
  if (levelBannerTimer > 0) {
    const alpha = Math.min(1, levelBannerTimer);
    ctx.save();
    ctx.font = '700 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = `rgba(230, 220, 203, ${alpha})`;
    ctx.shadowColor = 'rgba(139, 30, 30, 0.85)';
    ctx.shadowBlur = 14;
    ctx.fillText(levelBannerText, canvas.width / 2, 110);
    ctx.restore();
  }
}

function gameLoop(time) {
  const dt = Math.min(0.05, (time - lastTime) / 1000 || 0);
  lastTime = time;
  update(dt);
  render(time);
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
