// crowd.js — stands full of fans, goal confetti and excitement that follows the ball.
import { TEAMS, clamp } from "./config.js";

export function createCrowd(seed = 7) {
  const fans = [];
  let s = seed * 2654435761 % 4294967296;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  const palette = ["#f8fafc", "#fbbf24", "#38bdf8", "#f87171", "#a7f3d0", "#e2e8f0", "#fda4af", "#93c5fd"];
  for (let x = 8; x < 1020; x += 11) {
    fans.push({ x, y: 600 + rand() * 30, color: palette[Math.floor(rand() * palette.length)], phase: rand() * 6.28, team: x < 512 ? 0 : 1 });
  }
  for (let y = 104; y < 584; y += 11) {
    fans.push({ x: 6 + rand() * 42, y, color: palette[Math.floor(rand() * palette.length)], phase: rand() * 6.28, team: 0 });
    fans.push({ x: 976 + rand() * 42, y, color: palette[Math.floor(rand() * palette.length)], phase: rand() * 6.28, team: 1 });
  }
  return { fans, confetti: [], excitement: 0.25, celebrateTeam: -1, celebrateTime: 0 };
}

export function celebrateGoal(crowd, scoringTeam) {
  crowd.celebrateTeam = scoringTeam;
  crowd.celebrateTime = 3.2;
  crowd.excitement = 1;
  const colors = [TEAMS[scoringTeam].kit, TEAMS[scoringTeam].kitTrim, "#ffffff", "#ffd60a"];
  for (let i = 0; i < 130; i++) {
    crowd.confetti.push({
      x: 80 + Math.random() * 864,
      y: 80 + Math.random() * 60,
      vx: (Math.random() - 0.5) * 130,
      vy: 40 + Math.random() * 130,
      w: 4 + Math.random() * 5,
      h: 3 + Math.random() * 4,
      rot: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 9,
      color: colors[i % colors.length],
      life: 2.4 + Math.random() * 1.4,
    });
  }
}

export function updateCrowd(crowd, dt, ballDanger) {
  crowd.excitement = clamp(crowd.excitement + (ballDanger * 0.5 - 0.08) * dt, 0.18, 1);
  if (crowd.celebrateTime > 0) crowd.celebrateTime -= dt;
  for (const piece of crowd.confetti) {
    piece.x += piece.vx * dt;
    piece.y += piece.vy * dt;
    piece.vy += 55 * dt;
    piece.rot += piece.vr * dt;
    piece.life -= dt;
  }
  crowd.confetti = crowd.confetti.filter((p) => p.life > 0 && p.y < 640);
}

export function drawCrowd(ctx, crowd, time) {
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 592, 1024, 48);
  ctx.fillRect(0, 92, 58, 500);
  ctx.fillRect(966, 92, 58, 500);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(0, 592, 1024, 4);
  for (const fan of crowd.fans) {
    const celebrating = crowd.celebrateTime > 0 && fan.team === crowd.celebrateTeam;
    const jump = celebrating ? Math.abs(Math.sin(time * 9 + fan.phase)) * 7 : Math.sin(time * 2.2 + fan.phase) * crowd.excitement * 2;
    ctx.fillStyle = fan.color;
    ctx.beginPath();
    ctx.arc(fan.x, fan.y - jump, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(fan.x - 3, fan.y - jump + 3, 6, 4);
  }
  for (const piece of crowd.confetti) {
    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.rot);
    ctx.fillStyle = piece.color;
    ctx.fillRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h);
    ctx.restore();
  }
}

export function drawCrowdMeter(ctx, crowd, x, y) {
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = "bold 10px Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("CROWD", x, y);
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.fillRect(x + 46, y - 4, 80, 8);
  ctx.fillStyle = "#fbbf24";
  ctx.fillRect(x + 46, y - 4, 80 * crowd.excitement, 8);
}
