// config.js — match constants, team identities and difficulty presets for Lantern Yard.
export const VIEW = { width: 1024, height: 640 };

export const TEAMS = [
  {
    id: "ember",
    name: "Ember Athletic",
    short: "EMB",
    kit: "#d93a2b",
    kitTrim: "#ffb347",
    shorts: "#7a1d14",
    skin: ["#f2c79b", "#c68642", "#8d5524", "#ffdbac", "#e0ac69", "#a0662c", "#f1c27d"],
    attacksRight: true,
  },
  {
    id: "tidal",
    name: "Tidal Rovers",
    short: "TID",
    kit: "#0e7c86",
    kitTrim: "#ffffff",
    shorts: "#083f45",
    skin: ["#ffdbac", "#e0ac69", "#a0662c", "#f2c79b", "#8d5524", "#c68642", "#f1c27d"],
    attacksRight: false,
  },
];

export const STADIUM_NAME = "Lantern Yard";

export const DIFFICULTIES = {
  amateur: { label: "Amateur", aiSpeed: 0.82, pressRadius: 150, passError: 0.16, gkReaction: 0.55, shotSkill: 0.55 },
  pro: { label: "Pro", aiSpeed: 0.97, pressRadius: 190, passError: 0.09, gkReaction: 0.78, shotSkill: 0.78 },
  legend: { label: "Legend", aiSpeed: 1.1, pressRadius: 230, passError: 0.05, gkReaction: 0.95, shotSkill: 0.95 },
};

export const MATCH_LENGTHS = [
  { label: "Quick 2 x 60s", halfSeconds: 60 },
  { label: "Classic 2 x 90s", halfSeconds: 90 },
  { label: "Full 2 x 150s", halfSeconds: 150 },
];

export const CONTROLS_HELP = [
  "WASD / Arrows — move",
  "Mouse — aim reticle",
  "J / Click — pass to reticle",
  "K — through-pass into space",
  "Hold L / Right-click — charge shot, release to shoot",
  "Space — press / tackle",
  "Shift — sprint (defend) / focus time (attack)",
  "Q — switch player   P — pause   R — restart",
  "1 / 2 / 3 — difficulty   M — mute",
];

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function distance(ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  return Math.hypot(dx, dy);
}

export function angleTo(ax, ay, bx, by) {
  return Math.atan2(by - ay, bx - ax);
}
