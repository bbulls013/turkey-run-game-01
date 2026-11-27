// input.js — keyboard and mouse for Gobble Dash. Arrows or WASD waddle, Space (or Shift)
// dashes, and a mouse click sets a waddle-to point the turkey walks toward until a key is
// pressed. Buttons on the title and end screens are plain rectangles the click is tested
// against, so mouse and keyboard both drive every menu.

const keys = new Set();
let clickTarget = null;   // {x, y} in canvas coordinates, from the last click
let pendingClick = null;  // a fresh click the game loop has not consumed yet

// The movement vector for this frame: keys win over a stale click target.
export function moveVector(turkey) {
  let x = 0;
  let y = 0;
  if (keys.has('arrowleft') || keys.has('a')) x -= 1;
  if (keys.has('arrowright') || keys.has('d')) x += 1;
  if (keys.has('arrowup') || keys.has('w')) y -= 1;
  if (keys.has('arrowdown') || keys.has('s')) y += 1;
  if (x !== 0 || y !== 0) {
    clickTarget = null;
    return { x, y };
  }
  if (clickTarget && turkey) {
    const dx = clickTarget.x - turkey.x;
    const dy = clickTarget.y - turkey.y;
    if (Math.hypot(dx, dy) < 10) {
      clickTarget = null;
    } else {
      return { x: dx, y: dy };
    }
  }
  return { x: 0, y: 0 };
}

// True while the dash key is held.
export function dashHeld() {
  return keys.has(' ') || keys.has('shift');
}

// True once per fresh Enter/Space press, for starting and restarting from menus.
export function consumeConfirm() {
  if (keys.has('enter')) {
    keys.delete('enter');
    return true;
  }
  return false;
}

// The last unconsumed click in canvas coordinates, or null. Menus call this every frame.
export function consumeClick() {
  const click = pendingClick;
  pendingClick = null;
  return click;
}

// Is a point inside a button rectangle? Buttons are {x, y, w, h} in canvas coordinates.
export function hitButton(point, button) {
  return point && point.x >= button.x && point.x <= button.x + button.w
    && point.y >= button.y && point.y <= button.y + button.h;
}

// Wire the listeners to a canvas. Coordinates are scaled from CSS pixels to the 960x540 stage.
export function attachInput(canvas, view) {
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(key)) event.preventDefault();
    keys.add(key);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
  window.addEventListener('blur', () => keys.clear());
  canvas.addEventListener('pointerdown', (event) => {
    const box = canvas.getBoundingClientRect();
    const point = {
      x: ((event.clientX - box.left) / box.width) * view.width,
      y: ((event.clientY - box.top) / box.height) * view.height,
    };
    pendingClick = point;
    clickTarget = point;
  });
}
