// shots.js — deterministic staged scenes so screenshots render real match moments.
import { PITCH, pitchCenterY } from "./pitch.js";
import { celebrateGoal } from "./crowd.js";

export function seededRandom(seed) {
  let s = (seed * 2654435761) % 4294967296;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function place(state, team, number, x, y, stamina, facing) {
  const player = state.players.find((p) => p.team === team && p.number === number);
  if (!player) return null;
  player.x = x;
  player.y = y;
  player.vx = 0;
  player.vy = 0;
  player.stamina = stamina;
  if (facing !== undefined) player.facing = facing;
  return player;
}

function setClock(state, half, minute) {
  state.clock.half = half;
  const base = half === 1 ? 0 : 45;
  state.clock.elapsedInHalf = ((minute - base) / 45) * state.clock.halfSeconds;
  state.clock.phase = "play";
  state.clock.running = true;
}

export function stageScreenshotScene(state, kind) {
  state.shotMode = kind;
  state.paused = false;
  if (kind === "cover") stageCover(state);
  else if (kind === "attack") stageAttack(state);
  else if (kind === "goal") stageGoal(state);
  else if (kind === "fulltime") stageFullTime(state);
  state.crowd.excitement = kind === "goal" ? 1 : 0.62;
}

function stageCover(state) {
  state.score = [1, 0];
  setClock(state, 2, 63.4);
  state.momentum = 5;
  state.stats = { shots: [6, 4], onTarget: [3, 2], passes: [38, 31], presses: [7, 6], possession: [54, 46] };
  place(state, 0, 1, 96, 342, 96, 0);
  place(state, 0, 4, 250, 250, 78, 0.3);
  place(state, 0, 5, 255, 455, 82, -0.2);
  place(state, 0, 8, 430, 300, 71, 0.1);
  const carrier = place(state, 0, 10, 612, 338, 64, 0.05);
  place(state, 0, 9, 742, 272, 58, 0.2);
  place(state, 0, 11, 735, 430, 66, -0.15);
  place(state, 1, 1, 928, 342, 94, Math.PI);
  place(state, 1, 4, 800, 265, 69, Math.PI);
  place(state, 1, 5, 805, 440, 73, Math.PI);
  place(state, 1, 8, 665, 300, 61, Math.PI - 0.4);
  place(state, 1, 10, 672, 392, 67, Math.PI + 0.3);
  place(state, 1, 9, 520, 210, 74, Math.PI);
  place(state, 1, 11, 540, 480, 70, Math.PI);
  state.ball.owner = carrier;
  state.ball.x = carrier.x + 16;
  state.ball.y = carrier.y + 2;
  state.ball.z = 0;
  state.selected = carrier;
  state.showLane = { fromX: carrier.x, fromY: carrier.y, toX: 742, toY: 272, through: true };
  state.input.mouseX = 742;
  state.input.mouseY = 272;
  state.banner = null;
}

function stageAttack(state) {
  state.score = [1, 0];
  setClock(state, 2, 71.2);
  state.momentum = 6;
  state.stats = { shots: [7, 4], onTarget: [4, 2], passes: [44, 34], presses: [8, 7], possession: [56, 44] };
  place(state, 0, 1, 96, 342, 95, 0);
  place(state, 0, 4, 300, 240, 72, 0.2);
  place(state, 0, 5, 310, 460, 76, -0.2);
  place(state, 0, 8, 520, 360, 63, 0);
  place(state, 0, 10, 660, 300, 57, 0.1);
  const shooter = place(state, 0, 9, 788, 302, 52, 0.08);
  place(state, 0, 11, 820, 445, 61, -0.3);
  place(state, 1, 1, 930, 318, 90, Math.PI);
  place(state, 1, 4, 845, 270, 58, Math.PI);
  place(state, 1, 5, 850, 430, 64, Math.PI);
  place(state, 1, 8, 720, 345, 55, Math.PI);
  place(state, 1, 10, 700, 250, 60, Math.PI);
  place(state, 1, 9, 480, 220, 70, Math.PI);
  place(state, 1, 11, 500, 475, 68, Math.PI);
  state.ball.owner = null;
  state.ball.x = 858;
  state.ball.y = 318;
  state.ball.z = 27;
  state.ball.vx = 520;
  state.ball.vy = 18;
  state.ball.vz = 120;
  state.ball.trail = [
    { x: 798, y: 304, z: 1 },
    { x: 812, y: 307, z: 6 },
    { x: 826, y: 311, z: 12 },
    { x: 838, y: 314, z: 18 },
    { x: 848, y: 316, z: 23 },
  ];
  state.selected = shooter;
  state.charge = 0.72;
  state.charging = true;
  state.showLane = null;
  state.input.mouseX = 962;
  state.input.mouseY = 330;
  state.banner = null;
}

function stageGoal(state) {
  state.score = [2, 0];
  setClock(state, 2, 74.03);
  state.momentum = 8;
  state.stats = { shots: [8, 4], onTarget: [5, 2], passes: [47, 34], presses: [8, 7], possession: [57, 43] };
  place(state, 0, 1, 96, 342, 95, 0);
  place(state, 0, 4, 320, 250, 70, 0.4);
  place(state, 0, 5, 330, 455, 74, -0.3);
  place(state, 0, 8, 560, 350, 60, 0.2);
  place(state, 0, 10, 700, 300, 55, 0.1);
  place(state, 0, 9, 880, 330, 50, 0.5);
  place(state, 0, 11, 830, 440, 58, -0.4);
  place(state, 1, 1, 935, 370, 88, Math.PI);
  place(state, 1, 4, 850, 275, 56, Math.PI);
  place(state, 1, 5, 855, 435, 62, Math.PI);
  place(state, 1, 8, 730, 350, 53, Math.PI);
  place(state, 1, 10, 710, 255, 58, Math.PI);
  place(state, 1, 9, 500, 225, 68, Math.PI);
  place(state, 1, 11, 520, 470, 66, Math.PI);
  state.ball.owner = null;
  state.ball.x = 972;
  state.ball.y = 338;
  state.ball.z = 7;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.ball.trail = [
    { x: 900, y: 326, z: 16 },
    { x: 928, y: 331, z: 12 },
    { x: 950, y: 335, z: 9 },
  ];
  state.selected = state.players.find((p) => p.team === 0 && p.number === 9);
  state.charge = 0;
  state.charging = false;
  state.showLane = null;
  state.netRipple = { side: "right", t: 0.55 };
  celebrateGoal(state.crowd, 0);
  state.crowd.celebrateTime = 3;
  state.banner = { title: "GOAL!", subtitle: "Ember Athletic 2 — 0 Tidal Rovers · 74'", color: "#ffd60a" };
  state.clock.phase = "goal";
}

function stageFullTime(state) {
  state.score = [2, 1];
  state.clock.half = 2;
  state.clock.elapsedInHalf = state.clock.halfSeconds;
  state.clock.phase = "fulltime";
  state.clock.running = false;
  state.momentum = 3;
  state.stats = { shots: [11, 9], onTarget: [6, 4], passes: [86, 74], presses: [14, 12], possession: [53, 47] };
  const spots = [
    [0, 1, 110, 342], [0, 4, 300, 260], [0, 5, 320, 450], [0, 8, 470, 330], [0, 10, 560, 280], [0, 9, 640, 380], [0, 11, 700, 300],
    [1, 1, 915, 342], [1, 4, 760, 270], [1, 5, 770, 440], [1, 8, 610, 420], [1, 10, 540, 240], [1, 9, 430, 360], [1, 11, 380, 280],
  ];
  for (const [team, number, x, y] of spots) place(state, team, number, x, y, 34 + ((x + y) % 30), team === 0 ? 0 : Math.PI);
  state.ball.owner = null;
  state.ball.x = PITCH.left + PITCH.width / 2;
  state.ball.y = pitchCenterY();
  state.ball.z = 0;
  state.ball.trail = [];
  state.selected = state.players.find((p) => p.team === 0 && p.number === 10);
  state.banner = null;
  state.showLane = null;
}
