// ball-physics.js — ball travel, rising shots, post bounces, trails and goal-line detection.
import { PITCH, pitchRight, pitchBottom, pitchCenterX, pitchCenterY, goalMouthTop, goalMouthBottom } from "./pitch.js";

export const BALL_RADIUS = 9;

export function createBall() {
  return {
    x: pitchCenterX(),
    y: pitchCenterY(),
    vx: 0,
    vy: 0,
    z: 0,
    vz: 0,
    owner: null,
    lastTouchTeam: -1,
    trail: [],
    spin: 0,
  };
}

export function resetBallToCenter(ball) {
  ball.x = pitchCenterX();
  ball.y = pitchCenterY();
  ball.vx = 0;
  ball.vy = 0;
  ball.z = 0;
  ball.vz = 0;
  ball.owner = null;
  ball.trail.length = 0;
}

export function kickBall(ball, angle, power, lift = 0) {
  ball.vx = Math.cos(angle) * power;
  ball.vy = Math.sin(angle) * power;
  ball.vz = lift;
  ball.owner = null;
  ball.spin = power * 0.02;
}

export function ballSpeed(ball) {
  return Math.hypot(ball.vx, ball.vy);
}

export function stepBall(ball, dt) {
  const events = { goal: -1, post: false, outSide: "", outEnd: "" };
  if (ball.owner) {
    const owner = ball.owner;
    ball.x = owner.x + Math.cos(owner.facing) * 16;
    ball.y = owner.y + Math.sin(owner.facing) * 16;
    ball.z = 0;
    ball.vz = 0;
    ball.vx = owner.vx;
    ball.vy = owner.vy;
    pushTrail(ball);
    return events;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  if (ball.z > 0 || ball.vz > 0) {
    ball.z += ball.vz * dt;
    ball.vz -= 520 * dt;
    if (ball.z <= 0) {
      ball.z = 0;
      ball.vz = 0;
      ball.vx *= 0.82;
      ball.vy *= 0.82;
    }
  }
  const friction = ball.z > 0 ? 0.35 : 1.55;
  const decay = Math.exp(-friction * dt);
  ball.vx *= decay;
  ball.vy *= decay;
  if (ballSpeed(ball) < 4 && ball.z === 0) {
    ball.vx = 0;
    ball.vy = 0;
  }
  const inMouth = ball.y > goalMouthTop() + 4 && ball.y < goalMouthBottom() - 4;
  const lowEnough = ball.z < 26;
  if (ball.x <= PITCH.left - 2 && inMouth && lowEnough) events.goal = 1;
  if (ball.x >= pitchRight() + 2 && inMouth && lowEnough) events.goal = 0;
  const posts = [
    [PITCH.left, goalMouthTop()],
    [PITCH.left, goalMouthBottom()],
    [pitchRight(), goalMouthTop()],
    [pitchRight(), goalMouthBottom()],
  ];
  for (const [px, py] of posts) {
    if (Math.hypot(ball.x - px, ball.y - py) < BALL_RADIUS + 4 && ball.z < 30) {
      ball.vx = -ball.vx * 0.62;
      ball.vy = ball.vy * 0.62 + (ball.y < py ? -40 : 40);
      ball.x += ball.vx * 0.02;
      events.post = true;
    }
  }
  if (ball.y < PITCH.top + BALL_RADIUS) {
    if (ballSpeed(ball) > 60) {
      ball.vy = Math.abs(ball.vy) * 0.55;
      ball.y = PITCH.top + BALL_RADIUS;
    } else {
      events.outSide = "top";
    }
  }
  if (ball.y > pitchBottom() - BALL_RADIUS) {
    if (ballSpeed(ball) > 60) {
      ball.vy = -Math.abs(ball.vy) * 0.55;
      ball.y = pitchBottom() - BALL_RADIUS;
    } else {
      events.outSide = "bottom";
    }
  }
  if (ball.x < PITCH.left - 26) events.outEnd = "left";
  if (ball.x > pitchRight() + 26) events.outEnd = "right";
  pushTrail(ball);
  return events;
}

function pushTrail(ball) {
  ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
  if (ball.trail.length > 14) ball.trail.shift();
}

export function drawBall(ctx, ball) {
  for (let i = 0; i < ball.trail.length; i++) {
    const t = ball.trail[i];
    const alpha = (i / ball.trail.length) * 0.38;
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.beginPath();
    ctx.arc(t.x, t.y - t.z * 0.55, BALL_RADIUS * (0.55 + (i / ball.trail.length) * 0.45), 0, Math.PI * 2);
    ctx.fill();
  }
  const shadowScale = Math.max(0.35, 1 - ball.z / 90);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 5, BALL_RADIUS * shadowScale, BALL_RADIUS * 0.45 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  const drawY = ball.y - ball.z * 0.55;
  const radius = BALL_RADIUS * (1 + ball.z / 140);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(ball.x, drawY, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#111827";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#111827";
  const spin = ball.spin + ball.x * 0.01;
  for (let i = 0; i < 5; i++) {
    const a = spin + (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(ball.x + Math.cos(a) * radius * 0.55, drawY + Math.sin(a) * radius * 0.55, radius * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(ball.x, drawY, radius * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.beginPath();
  ctx.arc(ball.x - radius * 0.3, drawY - radius * 0.35, radius * 0.2, 0, Math.PI * 2);
  ctx.fill();
}
