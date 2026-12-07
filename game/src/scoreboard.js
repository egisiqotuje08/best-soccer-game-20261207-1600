// scoreboard.js — scoreboard, clock, banners, menus and full-time statistics panels.
import { TEAMS, STADIUM_NAME, CONTROLS_HELP, clamp } from "./config.js";
import { formatClock, halfLabel } from "./match-clock.js";

export function drawScoreboard(ctx, state) {
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 1024, 64);
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  ctx.fillRect(0, 60, 1024, 4);
  drawTeamChip(ctx, 0, 18, 12);
  drawTeamChip(ctx, 1, 812, 12);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`${state.score[0]} — ${state.score[1]}`, 512, 24);
  ctx.font = "bold 17px Arial, sans-serif";
  ctx.fillStyle = "#ffd60a";
  ctx.fillText(formatClock(state.clock), 512, 48);
  ctx.font = "bold 11px Arial, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.fillText(halfLabel(state.clock), 596, 48);
  ctx.fillText(state.difficulty.label.toUpperCase(), 430, 48);
  ctx.font = "11px Arial, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.fillText(STADIUM_NAME, 512, 8);
  drawMomentumBar(ctx, state);
  drawPossessionBar(ctx, state);
}

function drawTeamChip(ctx, teamIndex, x, y) {
  const team = TEAMS[teamIndex];
  ctx.fillStyle = team.kit;
  ctx.beginPath();
  ctx.roundRect(x, y, 194, 40, 8);
  ctx.fill();
  ctx.strokeStyle = team.kitTrim;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 16px Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(team.name, x + 12, y + 14);
  ctx.font = "bold 11px Arial, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillText(team.short, x + 12, y + 30);
}

export function drawMomentumBar(ctx, state) {
  const x = 392;
  const y = 68;
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = "bold 10px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("MOMENTUM", 512, y + 2);
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.fillRect(x, y + 8, 240, 7);
  const pct = clamp(state.momentum / 8, 0, 1);
  ctx.fillStyle = pct > 0.6 ? "#ffd60a" : "#4ade80";
  ctx.fillRect(x, y + 8, 240 * pct, 7);
}

export function drawPossessionBar(ctx, state) {
  const total = Math.max(1, state.stats.possession[0] + state.stats.possession[1]);
  const pct = state.stats.possession[0] / total;
  ctx.fillStyle = TEAMS[0].kit;
  ctx.fillRect(18, 68, 180 * pct, 6);
  ctx.fillStyle = TEAMS[1].kit;
  ctx.fillRect(18 + 180 * pct, 68, 180 * (1 - pct), 6);
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = "bold 10px Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`POSSESSION ${Math.round(pct * 100)}%`, 18, 84);
}

export function drawPowerBar(ctx, player, charge) {
  if (charge <= 0) return;
  const w = 56;
  const x = player.x - w / 2;
  const y = player.y - 34;
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(x - 2, y - 2, w + 4, 10);
  ctx.fillStyle = charge < 0.55 ? "#4ade80" : charge < 0.82 ? "#facc15" : "#f87171";
  ctx.fillRect(x, y, w * clamp(charge, 0, 1), 6);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 9px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SHOT", player.x, y - 8);
}

export function drawPassLane(ctx, fromX, fromY, toX, toY, through) {
  ctx.strokeStyle = through ? "rgba(255,214,10,0.9)" : "rgba(255,255,255,0.75)";
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(toX, toY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(toX, toY, 8, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawBanner(ctx, title, subtitle, color = "#ffd60a") {
  ctx.fillStyle = "rgba(2,6,23,0.62)";
  ctx.fillRect(0, 238, 1024, 150);
  ctx.fillStyle = color;
  ctx.font = "bold 64px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, 512, 292);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 22px Arial, sans-serif";
  ctx.fillText(subtitle, 512, 340);
}

export function drawMenu(ctx, state) {
  ctx.fillStyle = "rgba(2,6,23,0.78)";
  ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = "#ffd60a";
  ctx.font = "bold 58px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("LANTERN YARD", 512, 150);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px Arial, sans-serif";
  ctx.fillText("Shape-the-Move Soccer", 512, 192);
  ctx.font = "16px Arial, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillText(`${TEAMS[0].name} vs ${TEAMS[1].name} — pass into space, press in packs, finish rising shots.`, 512, 226);
  ctx.font = "bold 20px Arial, sans-serif";
  ctx.fillStyle = "#4ade80";
  ctx.fillText("Press ENTER or click to kick off", 512, 272);
  ctx.font = "15px Arial, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.fillText(`Difficulty: ${state.difficulty.label} (keys 1/2/3)    Match: ${state.matchLength.label} (key T)`, 512, 304);
  ctx.textAlign = "left";
  ctx.font = "14px Arial, sans-serif";
  CONTROLS_HELP.forEach((line, i) => {
    ctx.fillText(line, 312, 344 + i * 22);
  });
}

export function drawFullTime(ctx, state) {
  ctx.fillStyle = "rgba(2,6,23,0.88)";
  ctx.fillRect(212, 120, 600, 400);
  ctx.strokeStyle = "#ffd60a";
  ctx.lineWidth = 3;
  ctx.strokeRect(212, 120, 600, 400);
  ctx.fillStyle = "#ffd60a";
  ctx.font = "bold 42px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("FULL TIME", 512, 168);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px Arial, sans-serif";
  ctx.fillText(`${TEAMS[0].name} ${state.score[0]} — ${state.score[1]} ${TEAMS[1].name}`, 512, 212);
  ctx.font = "bold 18px Arial, sans-serif";
  ctx.fillStyle = "#4ade80";
  ctx.fillText(state.score[0] > state.score[1] ? "Ember Athletic win the Lantern Yard derby!" : state.score[0] < state.score[1] ? "Tidal Rovers take the derby. Run it back!" : "Honours even at Lantern Yard.", 512, 246);
  const rows = [
    ["Shots", state.stats.shots[0], state.stats.shots[1]],
    ["On target", state.stats.onTarget[0], state.stats.onTarget[1]],
    ["Passes completed", state.stats.passes[0], state.stats.passes[1]],
    ["Presses won", state.stats.presses[0], state.stats.presses[1]],
    ["Possession", `${Math.round((state.stats.possession[0] / Math.max(1, state.stats.possession[0] + state.stats.possession[1])) * 100)}%`, `${Math.round((state.stats.possession[1] / Math.max(1, state.stats.possession[0] + state.stats.possession[1])) * 100)}%`],
  ];
  ctx.font = "16px Arial, sans-serif";
  rows.forEach((row, i) => {
    const y = 292 + i * 32;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "right";
    ctx.fillText(String(row[1]), 430, y);
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.fillText(row[0], 512, y);
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(String(row[2]), 594, y);
  });
  ctx.textAlign = "center";
  ctx.font = "bold 17px Arial, sans-serif";
  ctx.fillStyle = "#ffd60a";
  ctx.fillText("Press R or ENTER for a rematch", 512, 478);
}

export function drawHintBar(ctx, state) {
  ctx.fillStyle = "rgba(2,6,23,0.88)";
  ctx.fillRect(0, 616, 1024, 24);
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.font = "12px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const hint = state.ball.owner && state.ball.owner.team === 0
    ? "J pass · K through-pass · hold L to charge a rising shot · Shift focus time"
    : "Space press/tackle · Q switch · shape the move, do not chase the ball";
  ctx.fillText(hint, 512, 628);
}
