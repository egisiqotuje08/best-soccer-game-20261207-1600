// ai-pressing.js — pressing traps, defensive shape, support runs and AI carrier decisions.
import { PITCH, pitchCenterX, pitchCenterY, pitchRight } from "./pitch.js";
import { clamp, distance } from "./config.js";

export function teamAttacksRight(team, half) {
  return half === 1 ? team === 0 : team === 1;
}

export function ownGoalX(team, half) {
  return teamAttacksRight(team, half) ? PITCH.left : pitchRight();
}

export function targetGoalX(team, half) {
  return teamAttacksRight(team, half) ? pitchRight() : PITCH.left;
}

export function pressingAssignments(players, ball, defendingTeam, pressRadius) {
  const pressers = new Set();
  const sorted = players
    .filter((p) => p.team === defendingTeam && p.role !== "GK")
    .sort((a, b) => distance(a.x, a.y, ball.x, ball.y) - distance(b.x, b.y, ball.x, ball.y));
  for (const player of sorted.slice(0, 2)) {
    if (distance(player.x, player.y, ball.x, ball.y) < pressRadius + 120) pressers.add(player);
  }
  return pressers;
}

export function pressTarget(player, ball, carrier) {
  const lead = 0.22;
  const tx = carrier ? ball.x + carrier.vx * lead : ball.x;
  const ty = carrier ? ball.y + carrier.vy * lead : ball.y;
  const side = player.y < pitchCenterY() ? -14 : 14;
  return { x: tx, y: ty + side * 0.35, sprint: true };
}

export function defensiveShapeTarget(player, ball, half) {
  const goalX = ownGoalX(player.team, half);
  const shiftX = (ball.x - pitchCenterX()) * 0.34;
  const shiftY = (ball.y - pitchCenterY()) * 0.42;
  const depthPull = player.role === "DF" ? 0.24 : player.role === "MF" ? 0.14 : 0.06;
  return {
    x: clamp(player.homeX + shiftX + (goalX - player.homeX) * depthPull * 0.35, PITCH.left + 18, pitchRight() - 18),
    y: clamp(player.homeY + shiftY, PITCH.top + 18, PITCH.top + PITCH.height - 18),
    sprint: false,
  };
}

export function supportTarget(player, ball, half) {
  const attacksRight = teamAttacksRight(player.team, half);
  const dir = attacksRight ? 1 : -1;
  const ahead = player.role === "FW" ? 150 : player.role === "MF" ? 95 : 45;
  const laneSpread = (player.homeY - pitchCenterY()) * 0.55;
  return {
    x: clamp(ball.x + dir * ahead, PITCH.left + 22, pitchRight() - 22),
    y: clamp(ball.y + laneSpread, PITCH.top + 22, PITCH.top + PITCH.height - 22),
    sprint: distance(player.x, player.y, ball.x, ball.y) > 260,
  };
}

export function goalkeeperTarget(goalkeeper, ball, half, reaction) {
  const goalX = ownGoalX(goalkeeper.team, half);
  const lineX = goalkeeper.team === 0 ? PITCH.left + 26 : pitchRight() - 26;
  const depth = clamp(18 + Math.abs(ball.x - goalX) * 0.09 * reaction, 18, 64);
  const x = goalkeeper.team === 0 ? PITCH.left + depth : pitchRight() - depth;
  const shotIncoming = Math.hypot(ball.vx, ball.vy) > 260 && !ball.owner;
  const track = shotIncoming ? 0.88 : 0.62;
  const y = clamp(pitchCenterY() + (ball.y - pitchCenterY()) * track, pitchCenterY() - 66, pitchCenterY() + 66);
  return { x: Math.abs(lineX - x) > 90 ? lineX : x, y, sprint: distance(goalkeeper.x, goalkeeper.y, ball.x, ball.y) < 150 };
}

export function bestPassOption(players, carrier, half) {
  const attacksRight = teamAttacksRight(carrier.team, half);
  const dir = attacksRight ? 1 : -1;
  let best = null;
  let bestScore = -Infinity;
  for (const mate of players) {
    if (mate.team !== carrier.team || mate === carrier || mate.role === "GK") continue;
    const forward = (mate.x - carrier.x) * dir;
    const openness = nearestOpponentDistance(players, mate);
    const score = forward * 0.9 + openness * 1.4 - distance(carrier.x, carrier.y, mate.x, mate.y) * 0.25;
    if (score > bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  return best;
}

export function nearestOpponentDistance(players, player) {
  let best = Infinity;
  for (const other of players) {
    if (other.team === player.team) continue;
    best = Math.min(best, distance(player.x, player.y, other.x, other.y));
  }
  return best;
}

export function aiCarrierDecision(state, carrier) {
  const { players, ball, half, difficulty } = state;
  const goalX = targetGoalX(carrier.team, half);
  const goalY = pitchCenterY();
  const distGoal = distance(carrier.x, carrier.y, goalX, goalY);
  const pressure = nearestOpponentDistance(players, carrier);
  const rng = state.rng;
  if (distGoal < 270 && carrier.kickCooldown <= 0) {
    const aimY = goalY + (rng() - 0.5) * 70 * (1.2 - difficulty.shotSkill);
    return { type: "shoot", x: goalX, y: aimY, power: clamp(620 - distGoal * 0.5, 420, 700) };
  }
  if ((pressure < 74 || rng() < 0.012) && carrier.kickCooldown <= 0) {
    const mate = bestPassOption(players, carrier, half);
    if (mate) {
      const err = (rng() - 0.5) * 90 * difficulty.passError * 6;
      return { type: "pass", x: mate.x + mate.vx * 0.25, y: mate.y + err, power: clamp(distance(carrier.x, carrier.y, mate.x, mate.y) * 2.1, 220, 560) };
    }
  }
  const dir = teamAttacksRight(carrier.team, half) ? 1 : -1;
  const weave = Math.sin(state.time * 1.7 + carrier.number) * 46;
  return { type: "dribble", x: carrier.x + dir * 120, y: clamp(carrier.y + weave, PITCH.top + 30, PITCH.top + PITCH.height - 30), sprint: pressure > 110 };
}
