// players.js — squads, formations, kickoff resets and readable kit rendering.
import { TEAMS } from "./config.js";
import { PITCH, pitchCenterX, pitchCenterY } from "./pitch.js";

export const FORMATION = [
  { role: "GK", number: 1, depth: 0.045, lane: 0.5, pace: 0.92 },
  { role: "DF", number: 4, depth: 0.2, lane: 0.3, pace: 0.98 },
  { role: "DF", number: 5, depth: 0.2, lane: 0.7, pace: 0.98 },
  { role: "MF", number: 8, depth: 0.38, lane: 0.34, pace: 1.04 },
  { role: "MF", number: 10, depth: 0.38, lane: 0.66, pace: 1.04 },
  { role: "FW", number: 9, depth: 0.55, lane: 0.42, pace: 1.1 },
  { role: "FW", number: 11, depth: 0.55, lane: 0.6, pace: 1.1 },
];

export function formationSpot(spot, attacksRight) {
  const depthX = attacksRight ? spot.depth : 1 - spot.depth;
  return {
    x: PITCH.left + depthX * PITCH.width,
    y: PITCH.top + spot.lane * PITCH.height,
  };
}

export function createTeam(teamIndex, attacksRight) {
  const team = TEAMS[teamIndex];
  return FORMATION.map((spot, i) => {
    const home = formationSpot(spot, attacksRight);
    return {
      team: teamIndex,
      role: spot.role,
      number: spot.number,
      pace: spot.pace,
      x: home.x,
      y: home.y,
      vx: 0,
      vy: 0,
      homeX: home.x,
      homeY: home.y,
      stamina: 100,
      facing: attacksRight ? 0 : Math.PI,
      skin: team.skin[i % team.skin.length],
      kickCooldown: 0,
      stun: 0,
    };
  });
}

export function createSquads() {
  return [...createTeam(0, true), ...createTeam(1, false)];
}

export function resetKickoff(players, kickingTeam, half) {
  for (const player of players) {
    const attacksRight = half === 1 ? player.team === 0 : player.team === 1;
    const spot = FORMATION.find((s) => s.number === player.number && s.role === player.role) || FORMATION[0];
    const home = formationSpot(spot, attacksRight);
    player.homeX = home.x;
    player.homeY = home.y;
    player.x = home.x;
    player.y = home.y;
    player.vx = 0;
    player.vy = 0;
    player.stun = 0;
    player.kickCooldown = 0;
  }
  const taker = players.find((p) => p.team === kickingTeam && p.number === 9);
  if (taker) {
    taker.x = pitchCenterX() + (kickingTeam === 0 ? -14 : 14);
    taker.y = pitchCenterY();
  }
  return taker;
}

export function nearestPlayer(players, x, y, team = -1, excludeGoalkeeper = false) {
  let best = null;
  let bestDist = Infinity;
  for (const player of players) {
    if (team >= 0 && player.team !== team) continue;
    if (excludeGoalkeeper && player.role === "GK") continue;
    const d = Math.hypot(player.x - x, player.y - y);
    if (d < bestDist) {
      bestDist = d;
      best = player;
    }
  }
  return best;
}

export function drawPlayer(ctx, player, options = {}) {
  const team = TEAMS[player.team];
  const { selected = false, hasBall = false, pressing = false } = options;
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 13, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  if (selected) {
    ctx.strokeStyle = "#ffd60a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 13, 17, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (pressing) {
    ctx.strokeStyle = "rgba(255,80,80,0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(player.x, player.y, 20, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = team.shorts;
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 8, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = team.kit;
  ctx.beginPath();
  ctx.arc(player.x, player.y, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = team.kitTrim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(player.x, player.y, 12, player.facing - 0.7, player.facing + 0.7);
  ctx.stroke();
  ctx.fillStyle = player.skin;
  ctx.beginPath();
  ctx.arc(player.x + Math.cos(player.facing) * 3, player.y - 2 + Math.sin(player.facing) * 3, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 10px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(player.number), player.x, player.y + 1);
  if (hasBall) {
    ctx.fillStyle = "#ffd60a";
    ctx.beginPath();
    ctx.moveTo(player.x - 6, player.y - 24);
    ctx.lineTo(player.x + 6, player.y - 24);
    ctx.lineTo(player.x, player.y - 17);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawPlayers(ctx, players, ballOwner, selectedPlayer, pressingSet) {
  const sorted = [...players].sort((a, b) => a.y - b.y);
  for (const player of sorted) {
    drawPlayer(ctx, player, {
      selected: player === selectedPlayer,
      hasBall: player === ballOwner,
      pressing: pressingSet ? pressingSet.has(player) : false,
    });
  }
}
