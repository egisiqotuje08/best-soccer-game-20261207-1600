// pitch.js — pitch geometry and the marked playing surface: stripes, lines, areas, goals.
export const PITCH = {
  left: 62,
  top: 96,
  width: 900,
  height: 492,
  goalWidth: 118,
  goalDepth: 20,
  boxWidth: 132,
  boxHeight: 300,
  sixWidth: 52,
  sixHeight: 170,
  centerRadius: 74,
  cornerRadius: 14,
};

export function pitchRight() {
  return PITCH.left + PITCH.width;
}

export function pitchBottom() {
  return PITCH.top + PITCH.height;
}

export function pitchCenterX() {
  return PITCH.left + PITCH.width / 2;
}

export function pitchCenterY() {
  return PITCH.top + PITCH.height / 2;
}

export function goalMouthTop() {
  return pitchCenterY() - PITCH.goalWidth / 2;
}

export function goalMouthBottom() {
  return pitchCenterY() + PITCH.goalWidth / 2;
}

export function isInsidePitch(x, y, margin = 0) {
  return x >= PITCH.left - margin && x <= pitchRight() + margin && y >= PITCH.top - margin && y <= pitchBottom() + margin;
}

export function drawPitch(ctx) {
  const { left, top, width, height } = PITCH;
  ctx.fillStyle = "#14532d";
  ctx.fillRect(0, 0, 1024, 640);
  const stripes = 12;
  const stripeW = width / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#1d7a3a" : "#186b32";
    ctx.fillRect(left + i * stripeW, top, stripeW + 1, height);
  }
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  ctx.fillRect(left, top, width, 26);
  drawPitchMarkings(ctx);
  drawGoal(ctx, "left");
  drawGoal(ctx, "right");
}

export function drawPitchMarkings(ctx) {
  const { left, top, width, height, boxWidth, boxHeight, sixWidth, sixHeight, centerRadius, cornerRadius } = PITCH;
  const right = pitchRight();
  const bottom = pitchBottom();
  const cx = pitchCenterX();
  const cy = pitchCenterY();
  ctx.strokeStyle = "rgba(255,255,255,0.92)";
  ctx.lineWidth = 3;
  ctx.strokeRect(left, top, width, height);
  ctx.beginPath();
  ctx.moveTo(cx, top);
  ctx.lineTo(cx, bottom);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, centerRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
  const boxTop = cy - boxHeight / 2;
  const sixTop = cy - sixHeight / 2;
  ctx.strokeRect(left, boxTop, boxWidth, boxHeight);
  ctx.strokeRect(right - boxWidth, boxTop, boxWidth, boxHeight);
  ctx.strokeRect(left, sixTop, sixWidth, sixHeight);
  ctx.strokeRect(right - sixWidth, sixTop, sixWidth, sixHeight);
  ctx.beginPath();
  ctx.arc(left + 88, cy, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(right - 88, cy, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(left + boxWidth, cy, 58, -0.93, 0.93);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(right - boxWidth, cy, 58, Math.PI - 0.93, Math.PI + 0.93);
  ctx.stroke();
  const corners = [
    [left, top, 0],
    [right, top, Math.PI / 2],
    [right, bottom, Math.PI],
    [left, bottom, -Math.PI / 2],
  ];
  for (const [x, y, start] of corners) {
    ctx.beginPath();
    ctx.arc(x, y, cornerRadius, start, start + Math.PI / 2);
    ctx.stroke();
  }
}

export function drawGoal(ctx, side) {
  const { left, goalDepth } = PITCH;
  const right = pitchRight();
  const top = goalMouthTop();
  const bottom = goalMouthBottom();
  const x = side === "left" ? left - goalDepth : right;
  ctx.fillStyle = "rgba(240,248,255,0.28)";
  ctx.fillRect(x, top, goalDepth, bottom - top);
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const gx = x + (goalDepth / 4) * i;
    ctx.beginPath();
    ctx.moveTo(gx, top);
    ctx.lineTo(gx, bottom);
    ctx.stroke();
  }
  for (let i = 1; i < 6; i++) {
    const gy = top + ((bottom - top) / 6) * i;
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + goalDepth, gy);
    ctx.stroke();
  }
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(side === "left" ? left : right, top);
  ctx.lineTo(side === "left" ? left : right, bottom);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(side === "left" ? left : right, top, 4, 0, Math.PI * 2);
  ctx.arc(side === "left" ? left : right, bottom, 4, 0, Math.PI * 2);
  ctx.fill();
}

export function drawNetRipple(ctx, side, ripple) {
  if (ripple <= 0) return;
  const { left, goalDepth } = PITCH;
  const right = pitchRight();
  const top = goalMouthTop();
  const bottom = goalMouthBottom();
  const x = side === "left" ? left - goalDepth : right;
  ctx.strokeStyle = `rgba(255,255,255,${0.35 + ripple * 0.5})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  const bulge = Math.sin(ripple * Math.PI) * 7;
  ctx.moveTo(x, top);
  ctx.quadraticCurveTo(x + goalDepth / 2, (top + bottom) / 2, x + (side === "left" ? -bulge : goalDepth + bulge), (top + bottom) / 2);
  ctx.lineTo(x + goalDepth, bottom);
  ctx.stroke();
}
