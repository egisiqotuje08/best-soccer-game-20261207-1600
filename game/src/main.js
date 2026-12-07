// main.js — Lantern Yard match loop: input, movement, passing, pressing, shooting and phases.
import { VIEW, TEAMS, DIFFICULTIES, MATCH_LENGTHS, clamp, distance, angleTo } from "./config.js";
import { PITCH, drawPitch, drawGoal, drawNetRipple, pitchCenterY, pitchRight, pitchBottom } from "./pitch.js";
import { createSquads, resetKickoff, nearestPlayer, drawPlayers } from "./players.js";
import { createBall, resetBallToCenter, kickBall, stepBall, drawBall, ballSpeed } from "./ball-physics.js";
import { drainStamina, spendStamina, recoverStamina, staminaSpeedFactor, canSprint, shotQualityFactor, drawStaminaBar, drawTeamStamina } from "./stamina.js";
import { pressingAssignments, pressTarget, defensiveShapeTarget, supportTarget, goalkeeperTarget, aiCarrierDecision, teamAttacksRight } from "./ai-pressing.js";
import { createInput, readMoveVector, wasPressed, isDown, endInputFrame, drawAimReticle } from "./input.js";
import { createAudio, ensureAudio, setMuted, playWhistle, playKick, playPostPing, playCrowdCheer, playCrowdGroan, playCrowdSwell } from "./audio.js";
import { createCrowd, celebrateGoal, updateCrowd, drawCrowd, drawCrowdMeter } from "./crowd.js";
import { createMatchClock, startHalf, advanceMatchClock, formatClock } from "./match-clock.js";
import { drawScoreboard, drawPowerBar, drawPassLane, drawBanner, drawMenu, drawFullTime, drawHintBar } from "./scoreboard.js";
import { stageScreenshotScene, seededRandom } from "./shots.js";

const canvas = document.getElementById("game");
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");

const params = new URLSearchParams(window.location.search);
const shotKind = params.get("shot");
const seed = Number(params.get("seed") || 1);

function freshStats() {
  return { shots: [0, 0], onTarget: [0, 0], passes: [0, 0], presses: [0, 0], possession: [1, 1] };
}

const state = {
  players: createSquads(),
  ball: createBall(),
  clock: createMatchClock(MATCH_LENGTHS[1].halfSeconds),
  score: [0, 0],
  stats: freshStats(),
  momentum: 0,
  selected: null,
  difficultyKey: "pro",
  difficulty: DIFFICULTIES.pro,
  matchLengthIndex: 1,
  matchLength: MATCH_LENGTHS[1],
  time: 0,
  rng: seededRandom(seed),
  crowd: createCrowd(seed),
  audio: createAudio(),
  input: createInput(canvas),
  charge: 0,
  charging: false,
  focusActive: false,
  banner: null,
  netRipple: { side: "right", t: 0 },
  showLane: null,
  paused: false,
  shotMode: null,
  kickoffTeam: 0,
  freezeTimer: 0,
  receiveTimer: 0,
  lastPass: null,
  throughRun: null,
  gkHoldTimer: 0,
  pressCooldown: 0,
  swellCooldown: 0,
  shake: 0,
};

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function resetMatch() {
  state.score = [0, 0];
  state.stats = freshStats();
  state.momentum = 0;
  state.clock = createMatchClock(state.matchLength.halfSeconds);
  state.players = createSquads();
  resetBallToCenter(state.ball);
  const taker = resetKickoff(state.players, 0, 1);
  state.ball.owner = taker;
  state.selected = taker;
  startHalf(state.clock, 1);
  state.banner = { title: "KICK OFF", subtitle: `${TEAMS[0].name} vs ${TEAMS[1].name}`, color: "#ffffff", until: state.time + 1.6 };
  playWhistle(state.audio, 1);
  setStatus("Kick off. Ember Athletic to move.");
}

function doKickoff(kickingTeam) {
  resetBallToCenter(state.ball);
  const taker = resetKickoff(state.players, kickingTeam, state.clock.half);
  state.ball.owner = taker;
  if (kickingTeam === 0) state.selected = taker;
  state.momentum = 0;
  state.lastPass = null;
  state.clock.phase = "play";
  state.clock.running = true;
  state.freezeTimer = 0.5;
  playWhistle(state.audio, 1);
}

function humanCarrier() {
  return state.ball.owner && state.ball.owner.team === 0 ? state.ball.owner : null;
}

function pickSelected() {
  const carrier = humanCarrier();
  if (carrier) {
    state.selected = carrier;
    return;
  }
  const nearest = nearestPlayer(state.players, state.ball.x, state.ball.y, 0, true);
  if (nearest) state.selected = nearest;
}

function movePlayerToward(player, targetX, targetY, sprint, dt) {
  const dx = targetX - player.x;
  const dy = targetY - player.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) {
    player.vx = 0;
    player.vy = 0;
    return;
  }
  const speed = playerSpeed(player, sprint);
  player.vx = (dx / dist) * Math.min(speed, dist * 6);
  player.vy = (dy / dist) * Math.min(speed, dist * 6);
  player.facing = Math.atan2(dy, dx);
  integratePlayer(player, dt);
}

function playerSpeed(player, sprint) {
  const base = 208 * player.pace * staminaSpeedFactor(player) * (player.team === 1 ? state.difficulty.aiSpeed : 1);
  return sprint && canSprint(player) ? base * 1.42 : base;
}

function integratePlayer(player, dt) {
  player.x = clamp(player.x + player.vx * dt, PITCH.left - 8, pitchRight() + 8);
  player.y = clamp(player.y + player.vy * dt, PITCH.top + 6, pitchBottom() - 6);
  if (Math.hypot(player.vx, player.vy) > 250) drainStamina(player, 9, dt);
}

function executePass(carrier, targetX, targetY, power, through) {
  const angle = angleTo(carrier.x, carrier.y, targetX, targetY);
  const oneTouch = state.receiveTimer > 0 && carrier.team === 0;
  const finalPower = power * (oneTouch ? 1.14 : 1);
  carrier.facing = angle;
  state.ball.lastTouchTeam = carrier.team;
  state.lastPass = { team: carrier.team, from: carrier, through: !!through, time: state.time };
  kickBall(state.ball, angle, finalPower, 0);
  carrier.kickCooldown = 0.35;
  spendStamina(carrier, 2);
  playKick(state.audio, finalPower);
  if (oneTouch) state.momentum = clamp(state.momentum + 1, 0, 8);
  if (through) {
    const receiver = nearestPlayer(state.players, targetX, targetY, carrier.team, true);
    if (receiver && receiver !== carrier) state.throughRun = { player: receiver, x: targetX, y: targetY, until: state.time + 1.6 };
  }
}

function executeShot(carrier, targetX, targetY, charge) {
  let angle = angleTo(carrier.x, carrier.y, targetX, targetY);
  if (charge > 0.82) angle += (state.rng() - 0.5) * 0.16;
  if (carrier.stamina < 25) angle += (state.rng() - 0.5) * 0.08;
  const quality = shotQualityFactor(carrier) * (1 + state.momentum * 0.045);
  const power = (380 + 540 * charge) * quality;
  const lift = charge > 0.42 ? (charge - 0.42) * 300 * quality : 0;
  carrier.facing = angle;
  state.ball.lastTouchTeam = carrier.team;
  state.stats.shots[carrier.team] += 1;
  const goalX = teamAttacksRight(carrier.team, state.clock.half) ? pitchRight() : PITCH.left;
  const t = Math.abs(goalX - carrier.x) / Math.max(60, Math.abs(Math.cos(angle) * power));
  const yAtGoal = carrier.y + Math.sin(angle) * power * t;
  if (yAtGoal > pitchCenterY() - 59 && yAtGoal < pitchCenterY() + 59) state.stats.onTarget[carrier.team] += 1;
  kickBall(state.ball, angle, power, lift);
  carrier.kickCooldown = 0.5;
  spendStamina(carrier, 4 + charge * 5);
  playKick(state.audio, power);
  if (carrier.team === 0) playCrowdSwell(state.audio);
  state.lastPass = null;
}

function attemptTackle(tackler, carrier) {
  if (!carrier || tackler.team === carrier.team) return;
  const dist = distance(tackler.x, tackler.y, carrier.x, carrier.y);
  if (dist > 36) return;
  const winChance = clamp(0.52 + (tackler.stamina - carrier.stamina) * 0.004, 0.3, 0.78);
  spendStamina(tackler, 7);
  if (state.rng() < winChance) {
    state.ball.owner = tackler;
    state.ball.lastTouchTeam = tackler.team;
    carrier.stun = 0.55;
    state.stats.presses[tackler.team] += 1;
    state.momentum = tackler.team === 0 ? clamp(state.momentum + 1, 0, 8) : 0;
    if (tackler.team === 0) {
      state.selected = tackler;
      playCrowdSwell(state.audio);
    }
  } else {
    tackler.stun = 0.4;
  }
  state.pressCooldown = 0.45;
}

function handleHumanActions(dt) {
  const input = state.input;
  const carrier = humanCarrier();
  if (wasPressed(input, "KeyQ") && !carrier) {
    const sorted = state.players
      .filter((p) => p.team === 0 && p.role !== "GK")
      .sort((a, b) => distance(a.x, a.y, state.ball.x, state.ball.y) - distance(b.x, b.y, state.ball.x, state.ball.y));
    const idx = sorted.indexOf(state.selected);
    state.selected = sorted[(idx + 1) % sorted.length] || state.selected;
  }
  if (!carrier) {
    state.charging = false;
    state.charge = 0;
    if ((wasPressed(input, "Space") || input.clicked) && state.selected && state.pressCooldown <= 0) {
      attemptTackle(state.selected, state.ball.owner);
    }
    return;
  }
  state.selected = carrier;
  const aimX = input.mouseX;
  const aimY = input.mouseY;
  const passPressed = wasPressed(input, "KeyJ") || input.clicked;
  const throughPressed = wasPressed(input, "KeyK");
  const chargeHeld = isDown(input, "KeyL") || input.rightDown;
  const chargeReleased = input.rightReleased || (!isDown(input, "KeyL") && state.charging && !input.rightDown);
  if (throughPressed) {
    const power = clamp(distance(carrier.x, carrier.y, aimX, aimY) * 2.3, 260, 620);
    executePass(carrier, aimX, aimY, power, true);
    state.showLane = null;
    return;
  }
  if (passPressed && !state.charging) {
    const power = clamp(distance(carrier.x, carrier.y, aimX, aimY) * 2.05, 210, 580);
    executePass(carrier, aimX, aimY, power, false);
    state.showLane = null;
    return;
  }
  if (chargeHeld) {
    state.charging = true;
    state.charge = clamp(state.charge + dt / 0.9, 0, 1);
    state.showLane = null;
  } else if (state.charging && chargeReleased) {
    executeShot(carrier, aimX, aimY, state.charge);
    state.charging = false;
    state.charge = 0;
  } else {
    state.showLane = { fromX: carrier.x, fromY: carrier.y, toX: aimX, toY: aimY, through: false };
  }
}

function updateHumanMovement(dt) {
  const input = state.input;
  const carrier = humanCarrier();
  const move = readMoveVector(input);
  const shift = isDown(input, "ShiftLeft") || isDown(input, "ShiftRight");
  state.focusActive = !!(carrier && shift && carrier.stamina > 2);
  if (state.focusActive) drainStamina(carrier, 15, dt);
  if (!state.selected) pickSelected();
  const player = state.selected;
  if (!player || player.stun > 0) return;
  const sprint = shift && !state.focusActive;
  const speed = playerSpeed(player, sprint);
  player.vx = move.x * speed;
  player.vy = move.y * speed;
  if (carrier === player) {
    player.facing = angleTo(player.x, player.y, input.mouseX, input.mouseY);
    if (move.x !== 0 || move.y !== 0) {
      player.x = clamp(player.x + move.x * speed * 0.82 * dt, PITCH.left - 8, pitchRight() + 8);
      player.y = clamp(player.y + move.y * speed * 0.82 * dt, PITCH.top + 6, pitchBottom() - 6);
    }
  } else if (move.x !== 0 || move.y !== 0) {
    player.facing = Math.atan2(move.y, move.x);
    integratePlayer(player, dt);
  }
}

function updateAiAndTeammates(dt) {
  const ball = state.ball;
  const carrier = ball.owner;
  const defendingTeam = carrier ? 1 - carrier.team : -1;
  const pressers = defendingTeam >= 0 ? pressingAssignments(state.players, ball, defendingTeam, state.difficulty.pressRadius) : new Set();
  state.pressers = pressers;
  for (const player of state.players) {
    if (player.stun > 0) {
      player.stun -= dt;
      continue;
    }
    player.kickCooldown = Math.max(0, player.kickCooldown - dt);
    if (player === state.selected && player.team === 0) continue;
    if (player.role === "GK") {
      const target = goalkeeperTarget(player, ball, state.clock.half, state.difficulty.gkReaction);
      movePlayerToward(player, target.x, target.y, target.sprint, dt);
      continue;
    }
    if (player === carrier) {
      if (player.team === 1) {
        const decision = aiCarrierDecision(state, player);
        if (decision.type === "shoot") executeShot(player, decision.x, decision.y, clamp(decision.power / 800, 0.45, 0.95));
        else if (decision.type === "pass") executePass(player, decision.x, decision.y, decision.power, false);
        else movePlayerToward(player, decision.x, decision.y, decision.sprint, dt);
      }
      continue;
    }
    if (state.throughRun && state.throughRun.player === player && state.time < state.throughRun.until) {
      movePlayerToward(player, state.throughRun.x, state.throughRun.y, true, dt);
      continue;
    }
    if (!carrier) {
      const nearest = nearestPlayer(state.players, ball.x, ball.y, player.team, true);
      if (nearest === player) movePlayerToward(player, ball.x, ball.y, true, dt);
      else {
        const shape = defensiveShapeTarget(player, ball, state.clock.half);
        movePlayerToward(player, shape.x, shape.y, false, dt);
      }
      continue;
    }
    if (player.team === carrier.team) {
      const support = supportTarget(player, ball, state.clock.half);
      movePlayerToward(player, support.x, support.y, support.sprint, dt);
    } else if (pressers.has(player)) {
      const target = pressTarget(player, ball, carrier);
      movePlayerToward(player, target.x, target.y, target.sprint, dt);
      drainStamina(player, 7, dt);
      if (state.pressCooldown <= 0) attemptTackle(player, carrier);
    } else {
      const shape = defensiveShapeTarget(player, ball, state.clock.half);
      movePlayerToward(player, shape.x, shape.y, false, dt);
    }
  }
}

function resolveBallPossession() {
  const ball = state.ball;
  if (ball.owner) return;
  if (ball.z > 16) return;
  for (const player of state.players) {
    if (player.stun > 0) continue;
    const dist = distance(player.x, player.y, ball.x, ball.y);
    const trapRadius = player.role === "GK" ? 24 : 19;
    if (dist < trapRadius && ballSpeed(ball) < 460) {
      gainPossession(player);
      return;
    }
  }
}

function gainPossession(player) {
  const ball = state.ball;
  const wasPass = state.lastPass && state.lastPass.team === player.team && state.lastPass.from !== player;
  ball.owner = player;
  ball.lastTouchTeam = player.team;
  ball.vx = 0;
  ball.vy = 0;
  ball.z = 0;
  ball.vz = 0;
  state.receiveTimer = 0.28;
  state.throughRun = null;
  if (wasPass) {
    state.stats.passes[player.team] += 1;
    if (player.team === 0) state.momentum = clamp(state.momentum + (state.lastPass.through ? 2 : 1), 0, 8);
  } else if (state.lastPass && state.lastPass.team !== player.team) {
    state.momentum = 0;
  }
  state.lastPass = null;
  if (player.team === 0) state.selected = player;
  if (player.role === "GK") state.gkHoldTimer = 0.85;
}

function resolveGoalkeeper() {
  const ball = state.ball;
  if (ball.owner || ballSpeed(ball) < 120) return;
  for (const gk of state.players.filter((p) => p.role === "GK")) {
    const dist = distance(gk.x, gk.y, ball.x, ball.y);
    const reach = 34 + state.difficulty.gkReaction * 18;
    if (dist < reach && ball.z < 34) {
      if (ballSpeed(ball) < 460) {
        gainPossession(gk);
      } else {
        const away = gk.team === 0 ? 1 : -1;
        ball.vx = away * 240;
        ball.vy = (ball.y < pitchCenterY() ? -1 : 1) * 190;
        ball.vz = 60;
        ball.lastTouchTeam = gk.team;
        playCrowdGroan(state.audio);
      }
      return;
    }
  }
}

function handleGoal(scoringTeam) {
  state.score[scoringTeam] += 1;
  state.clock.phase = "goal";
  state.clock.phaseTime = 0;
  state.clock.running = false;
  state.netRipple = { side: scoringTeam === 0 ? "right" : "left", t: 1 };
  state.banner = {
    title: "GOAL!",
    subtitle: `${TEAMS[scoringTeam].name} score · ${TEAMS[0].short} ${state.score[0]} — ${state.score[1]} ${TEAMS[1].short} · ${formatClock(state.clock)}`,
    color: TEAMS[scoringTeam].kitTrim,
    until: state.time + 2.6,
  };
  celebrateGoal(state.crowd, scoringTeam);
  playCrowdCheer(state.audio, scoringTeam === 0 ? 1 : 0.7);
  playWhistle(state.audio, 1);
  state.shake = scoringTeam === 0 ? 5 : 2;
  state.kickoffTeam = 1 - scoringTeam;
  setStatus(`Goal for ${TEAMS[scoringTeam].name}. Score ${state.score[0]} to ${state.score[1]}.`);
}

function handleOutOfBounds(events) {
  const ball = state.ball;
  if (events.outSide) {
    const team = ball.lastTouchTeam >= 0 ? 1 - ball.lastTouchTeam : 0;
    ball.y = events.outSide === "top" ? PITCH.top + 12 : pitchBottom() - 12;
    ball.vx = 0;
    ball.vy = 0;
    ball.z = 0;
    const taker = nearestPlayer(state.players, ball.x, ball.y, team, true);
    if (taker) {
      taker.x = ball.x;
      taker.y = ball.y;
      gainPossession(taker);
    }
    state.freezeTimer = 0.45;
    return;
  }
  if (events.outEnd) {
    const attackingTeam = events.outEnd === "right" ? (state.clock.half === 1 ? 0 : 1) : state.clock.half === 1 ? 1 : 0;
    if (ball.lastTouchTeam === attackingTeam) {
      const gk = state.players.find((p) => p.team === 1 - attackingTeam && p.role === "GK");
      if (gk) {
        ball.x = gk.x;
        ball.y = gk.y;
        gainPossession(gk);
      }
    } else {
      ball.x = events.outEnd === "right" ? pitchRight() - 14 : PITCH.left + 14;
      ball.y = ball.y < pitchCenterY() ? PITCH.top + 14 : pitchBottom() - 14;
      const taker = nearestPlayer(state.players, ball.x, ball.y, attackingTeam, true);
      if (taker) {
        taker.x = ball.x;
        taker.y = ball.y;
        gainPossession(taker);
      }
    }
    ball.vx = 0;
    ball.vy = 0;
    ball.z = 0;
    state.freezeTimer = 0.5;
  }
}

function updatePlay(dt) {
  state.pressCooldown = Math.max(0, state.pressCooldown - dt);
  state.receiveTimer = Math.max(0, state.receiveTimer - dt);
  state.swellCooldown = Math.max(0, state.swellCooldown - dt);
  if (state.ball.owner) state.stats.possession[state.ball.owner.team] += dt;
  if (state.freezeTimer > 0) {
    state.freezeTimer -= dt;
    return;
  }
  handleHumanActions(dt);
  updateHumanMovement(dt);
  updateAiAndTeammates(dt);
  if (state.ball.owner && state.ball.owner.role === "GK" && state.gkHoldTimer > 0) {
    state.gkHoldTimer -= dt;
    if (state.gkHoldTimer <= 0) {
      const gk = state.ball.owner;
      const mate = nearestPlayer(state.players.filter((p) => p.team === gk.team && p.role === "MF"), gk.x, gk.y, gk.team, true);
      if (mate) executePass(gk, mate.x, mate.y, 430, false);
    }
  }
  const events = stepBall(state.ball, dt);
  if (events.post) {
    playPostPing(state.audio);
    playCrowdGroan(state.audio);
  }
  if (events.goal >= 0) {
    handleGoal(events.goal);
    return;
  }
  if (events.outSide || events.outEnd) handleOutOfBounds(events);
  resolveGoalkeeper();
  resolveBallPossession();
  recoverStamina(state.players, dt, state.ball.owner ? state.ball.owner.team : -1);
  const danger = state.ball.owner && state.ball.owner.team === 0 ? clamp(state.ball.x / pitchRight(), 0, 1) : 0.3;
  updateCrowd(state.crowd, dt, danger);
  if (danger > 0.78 && state.swellCooldown <= 0) {
    playCrowdSwell(state.audio);
    state.swellCooldown = 2.5;
  }
  if (state.netRipple.t > 0) state.netRipple.t = Math.max(0, state.netRipple.t - dt * 1.4);
}

function update(dt) {
  state.time += dt;
  if (state.banner && state.banner.until && state.time > state.banner.until && state.clock.phase === "play") state.banner = null;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 9);
  const input = state.input;
  if (wasPressed(input, "KeyM")) setMuted(state.audio, !state.audio.muted);
  if (wasPressed(input, "Digit1")) { state.difficultyKey = "amateur"; state.difficulty = DIFFICULTIES.amateur; }
  if (wasPressed(input, "Digit2")) { state.difficultyKey = "pro"; state.difficulty = DIFFICULTIES.pro; }
  if (wasPressed(input, "Digit3")) { state.difficultyKey = "legend"; state.difficulty = DIFFICULTIES.legend; }
  if (state.clock.phase === "menu") {
    if (wasPressed(input, "KeyT")) {
      state.matchLengthIndex = (state.matchLengthIndex + 1) % MATCH_LENGTHS.length;
      state.matchLength = MATCH_LENGTHS[state.matchLengthIndex];
    }
    if (wasPressed(input, "Enter") || input.clicked) {
      ensureAudio(state.audio);
      resetMatch();
    }
    updateCrowd(state.crowd, dt, 0.25);
    return;
  }
  if (wasPressed(input, "KeyR")) {
    ensureAudio(state.audio);
    resetMatch();
    return;
  }
  if (wasPressed(input, "KeyP") && (state.clock.phase === "play" || state.paused)) state.paused = !state.paused;
  if (state.paused) return;
  const clockEvents = advanceMatchClock(state.clock, dt);
  if (clockEvents.halfTime) {
    state.banner = { title: "HALF TIME", subtitle: `${TEAMS[0].short} ${state.score[0]} — ${state.score[1]} ${TEAMS[1].short} · teams switch sides`, color: "#ffffff", until: state.time + 3 };
    playWhistle(state.audio, 2);
    setStatus("Half time.");
  }
  if (clockEvents.fullTime) {
    state.banner = null;
    playWhistle(state.audio, 3);
    setStatus(`Full time. ${TEAMS[0].name} ${state.score[0]}, ${TEAMS[1].name} ${state.score[1]}.`);
  }
  if (state.clock.phase === "halftime" && state.clock.phaseTime > 3) {
    startHalf(state.clock, 2);
    doKickoff(1);
    state.banner = { title: "SECOND HALF", subtitle: "Tidal Rovers to kick off", color: "#ffffff", until: state.time + 1.6 };
  }
  if (state.clock.phase === "goal" && state.clock.phaseTime > 2.6) {
    state.banner = null;
    doKickoff(state.kickoffTeam);
  }
  if (state.clock.phase === "fulltime") {
    if (wasPressed(input, "Enter")) resetMatch();
    updateCrowd(state.crowd, dt, 0.4);
    return;
  }
  if (state.clock.phase === "play") {
    const scale = state.focusActive ? 0.35 : 1;
    updatePlay(dt * scale);
    if (state.focusActive) {
      state.banner = { title: "FOCUS TIME", subtitle: "stamina burning — shape the move", color: "#7dd3fc", until: state.time + 0.1 };
    }
  } else {
    updateCrowd(state.crowd, dt, 0.5);
    if (state.netRipple.t > 0) state.netRipple.t = Math.max(0, state.netRipple.t - dt * 1.4);
  }
}

function render() {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((state.rng() - 0.5) * state.shake, (state.rng() - 0.5) * state.shake);
  }
  drawPitch(ctx);
  drawCrowd(ctx, state.crowd, state.time);
  drawGoal(ctx, "left");
  drawGoal(ctx, "right");
  drawNetRipple(ctx, state.netRipple.side, state.netRipple.t);
  if (state.showLane && state.clock.phase === "play") {
    drawPassLane(ctx, state.showLane.fromX, state.showLane.fromY, state.showLane.toX, state.showLane.toY, state.showLane.through);
  }
  drawPlayers(ctx, state.players, state.ball.owner, state.selected, state.pressers);
  for (const player of state.players) drawStaminaBar(ctx, player);
  drawBall(ctx, state.ball);
  if (state.charging && state.ball.owner) drawPowerBar(ctx, state.ball.owner, state.charge);
  ctx.restore();
  drawScoreboard(ctx, state);
  drawTeamStamina(ctx, state.players, 0, 640, 76, "EMB STAM");
  drawTeamStamina(ctx, state.players, 1, 640, 90, "TID STAM");
  drawCrowdMeter(ctx, state.crowd, 810, 76);
  if (state.focusActive) {
    ctx.fillStyle = "rgba(125,211,252,0.12)";
    ctx.fillRect(0, 64, 1024, 576);
  }
  if (state.banner) drawBanner(ctx, state.banner.title, state.banner.subtitle, state.banner.color);
  if (state.clock.phase === "menu") drawMenu(ctx, state);
  if (state.clock.phase === "fulltime") drawFullTime(ctx, state);
  if (state.paused) drawBanner(ctx, "PAUSED", "Press P to resume · R to restart", "#ffffff");
  drawHintBar(ctx, state);
  if (state.clock.phase === "play" && !state.shotMode) drawAimReticle(ctx, state.input, state.charging, state.charge);
  if (state.shotMode === "attack") drawAimReticle(ctx, state.input, true, state.charge);
}

let lastTimestamp = performance.now();
function frame(timestamp) {
  const rawDt = Math.min(0.033, (timestamp - lastTimestamp) / 1000 || 0.016);
  lastTimestamp = timestamp;
  if (state.shotMode) {
    state.time += rawDt * 0.15;
    render();
    endInputFrame(state.input);
    requestAnimationFrame(frame);
    return;
  }
  update(rawDt);
  render();
  endInputFrame(state.input);
  requestAnimationFrame(frame);
}

resetKickoff(state.players, 0, 1);
state.ball.owner = state.players.find((p) => p.team === 0 && p.number === 9);
state.selected = state.ball.owner;
if (shotKind && ["cover", "attack", "goal", "fulltime"].includes(shotKind)) {
  stageScreenshotScene(state, shotKind);
  state.time = 12.5;
}
requestAnimationFrame(frame);
