// input.js — keyboard and mouse state: movement keys, aim reticle and edge-triggered actions.
export function createInput(canvas) {
  const input = {
    keys: new Set(),
    pressed: new Set(),
    mouseX: 512,
    mouseY: 320,
    mouseDown: false,
    rightDown: false,
    clicked: false,
    rightReleased: false,
  };
  window.addEventListener("keydown", (event) => {
    const code = event.code;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) event.preventDefault();
    if (!input.keys.has(code)) input.pressed.add(code);
    input.keys.add(code);
  });
  window.addEventListener("keyup", (event) => {
    input.keys.delete(event.code);
  });
  canvas.addEventListener("mousemove", (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * 1024;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * 640;
  });
  canvas.addEventListener("mousedown", (event) => {
    if (event.button === 0) {
      input.mouseDown = true;
      input.clicked = true;
    }
    if (event.button === 2) input.rightDown = true;
  });
  window.addEventListener("mouseup", (event) => {
    if (event.button === 0) input.mouseDown = false;
    if (event.button === 2) {
      input.rightDown = false;
      input.rightReleased = true;
    }
  });
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());
  return input;
}

export function readMoveVector(input) {
  let x = 0;
  let y = 0;
  if (input.keys.has("KeyA") || input.keys.has("ArrowLeft")) x -= 1;
  if (input.keys.has("KeyD") || input.keys.has("ArrowRight")) x += 1;
  if (input.keys.has("KeyW") || input.keys.has("ArrowUp")) y -= 1;
  if (input.keys.has("KeyS") || input.keys.has("ArrowDown")) y += 1;
  const len = Math.hypot(x, y);
  if (len > 0) {
    x /= len;
    y /= len;
  }
  return { x, y };
}

export function wasPressed(input, code) {
  return input.pressed.has(code);
}

export function isDown(input, code) {
  return input.keys.has(code);
}

export function endInputFrame(input) {
  input.pressed.clear();
  input.clicked = false;
  input.rightReleased = false;
}

export function drawAimReticle(ctx, input, charging, chargePower) {
  ctx.strokeStyle = charging ? "#ffd60a" : "rgba(255,255,255,0.9)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(input.mouseX, input.mouseY, charging ? 10 + chargePower * 10 : 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(input.mouseX - 14, input.mouseY);
  ctx.lineTo(input.mouseX - 5, input.mouseY);
  ctx.moveTo(input.mouseX + 5, input.mouseY);
  ctx.lineTo(input.mouseX + 14, input.mouseY);
  ctx.moveTo(input.mouseX, input.mouseY - 14);
  ctx.lineTo(input.mouseX, input.mouseY - 5);
  ctx.moveTo(input.mouseX, input.mouseY + 5);
  ctx.lineTo(input.mouseX, input.mouseY + 14);
  ctx.stroke();
}
