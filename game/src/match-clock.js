// match-clock.js — two halves, kickoff countdowns and the displayed match minute.
export function createMatchClock(halfSeconds) {
  return {
    halfSeconds,
    half: 1,
    elapsedInHalf: 0,
    running: false,
    phase: "menu",
    phaseTime: 0,
  };
}

export function startHalf(clock, half) {
  clock.half = half;
  clock.elapsedInHalf = 0;
  clock.running = true;
  clock.phase = "play";
  clock.phaseTime = 0;
}

export function advanceMatchClock(clock, dt) {
  const events = { halfTime: false, fullTime: false };
  clock.phaseTime += dt;
  if (clock.phase === "play" && clock.running) {
    clock.elapsedInHalf += dt;
    if (clock.elapsedInHalf >= clock.halfSeconds) {
      if (clock.half === 1) {
        events.halfTime = true;
        clock.phase = "halftime";
      } else {
        events.fullTime = true;
        clock.phase = "fulltime";
      }
      clock.running = false;
      clock.phaseTime = 0;
    }
  }
  return events;
}

export function matchMinute(clock) {
  const base = clock.half === 1 ? 0 : 45;
  const minute = base + (clock.elapsedInHalf / clock.halfSeconds) * 45;
  return Math.min(clock.half === 1 ? 45 : 90, minute);
}

export function formatClock(clock) {
  const totalSeconds = Math.floor(matchMinute(clock) * 60);
  const mm = Math.floor(totalSeconds / 60);
  const ss = totalSeconds % 60;
  return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
}

export function halfLabel(clock) {
  if (clock.phase === "fulltime") return "FULL TIME";
  if (clock.phase === "halftime") return "HALF TIME";
  return clock.half === 1 ? "1ST HALF" : "2ND HALF";
}
