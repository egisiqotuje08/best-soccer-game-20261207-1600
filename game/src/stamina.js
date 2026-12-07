// stamina.js — per-player stamina: sprint and pressing drain it, recovery rewards patience.
import { clamp } from "./config.js";

export const STAMINA_MAX = 100;

export function drainStamina(player, ratePerSecond, dt) {
  player.stamina = clamp(player.stamina - ratePerSecond * dt, 0, STAMINA_MAX);
  return player.stamina;
}

export function spendStamina(player, amount) {
  player.stamina = clamp(player.stamina - amount, 0, STAMINA_MAX);
  return player.stamina;
}

export function recoverStamina(players, dt, ballOwnerTeam) {
  for (const player of players) {
    const moving = Math.hypot(player.vx, player.vy) > 30;
    const defending = ballOwnerTeam >= 0 && player.team !== ballOwnerTeam;
    let rate = moving ? 1.6 : 5.2;
    if (defending && !moving) rate = 3.4;
    if (player.role === "GK") rate = 7;
    player.stamina = clamp(player.stamina + rate * dt, 0, STAMINA_MAX);
  }
}

export function staminaSpeedFactor(player) {
  if (player.stamina > 55) return 1;
  if (player.stamina > 25) return 0.88;
  return 0.72;
}

export function canSprint(player) {
  return player.stamina > 8;
}

export function shotQualityFactor(player) {
  return 0.72 + (player.stamina / STAMINA_MAX) * 0.38;
}

export function drawStaminaBar(ctx, player) {
  const w = 30;
  const x = player.x - w / 2;
  const y = player.y + 19;
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillRect(x - 1, y - 1, w + 2, 5);
  const pct = player.stamina / STAMINA_MAX;
  ctx.fillStyle = pct > 0.5 ? "#4ade80" : pct > 0.25 ? "#facc15" : "#f87171";
  ctx.fillRect(x, y, w * pct, 3);
}

export function drawTeamStamina(ctx, players, team, x, y, label) {
  const squad = players.filter((p) => p.team === team);
  const avg = squad.reduce((sum, p) => sum + p.stamina, 0) / Math.max(1, squad.length);
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = "bold 10px Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x, y);
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.fillRect(x + 62, y - 4, 90, 8);
  ctx.fillStyle = avg > 50 ? "#4ade80" : avg > 25 ? "#facc15" : "#f87171";
  ctx.fillRect(x + 62, y - 4, 90 * (avg / STAMINA_MAX), 8);
  return avg;
}
