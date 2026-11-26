// City Sky Taxi — keyboard and mouse input.
// Arrow keys / WASD fly the cab; the mouse steers toward the pointer
// while held, and the wheel trims the throttle. Space is the horn.

export function createInput() {
  return {
    keys: new Set(),
    steer: 0,
    throttleUp: false,
    throttleDown: false,
    mouseX: 0,
    mouseY: 0,
    mouseHeld: false,
    mouseSteer: 0,
    horn: false,
  };
}

export function attachInput(input, canvas) {
  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    input.keys.add(event.key.toLowerCase());
    if (event.key === ' ') input.horn = true;
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.key.toLowerCase());
    if (event.key === ' ') input.horn = false;
  });
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
  });
  canvas.addEventListener('mousedown', (event) => {
    if (event.button === 0) input.mouseHeld = true;
  });
  window.addEventListener('mouseup', () => {
    input.mouseHeld = false;
  });
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    input.wheelDelta = (input.wheelDelta || 0) + (event.deltaY < 0 ? 0.06 : -0.06);
  }, { passive: false });
  window.addEventListener('blur', () => {
    input.keys.clear();
    input.mouseHeld = false;
  });
}

export function readFlightInput(input, taxi, viewWidth, viewHeight) {
  const left = input.keys.has('a') || input.keys.has('arrowleft');
  const right = input.keys.has('d') || input.keys.has('arrowright');
  let steer = (right ? 1 : 0) - (left ? 1 : 0);
  if (input.mouseHeld) {
    const dx = input.mouseX - viewWidth / 2;
    const dy = input.mouseY - viewHeight / 2;
    steer = Math.max(-1, Math.min(1, dx / 260 - dy / 900));
  }
  const up = input.keys.has('w') || input.keys.has('arrowup');
  const down = input.keys.has('s') || input.keys.has('arrowdown');
  if (up) taxi.throttle = Math.min(1, taxi.throttle + 0.9 * (1 / 60));
  if (down) taxi.throttle = Math.max(0, taxi.throttle - 0.9 * (1 / 60));
  if (input.wheelDelta) {
    taxi.throttle = Math.max(0, Math.min(1, taxi.throttle + input.wheelDelta));
    input.wheelDelta = 0;
  }
  return { steer };
}
