// Keyboard and pointer input. Held keys give a steering direction; one-shot
// presses (confirm, jump, hide, dash, pause, mute) are queued as bit flags
// and taken once by the loop, so a press between two frames is never lost
// and never counted twice. Clicks on the canvas count as confirm; the
// renderer draws buttons and main.js maps click zones to the same flags.
export const ACTION_CONFIRM = 1;
export const ACTION_JUMP = 2;
export const ACTION_HIDE = 4;
export const ACTION_DASH = 8;
export const ACTION_PAUSE = 16;
export const ACTION_MUTE = 32;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const JUMP = new Set(['ArrowUp', 'KeyW', 'Space']);
const HIDE = new Set(['ArrowDown', 'KeyS']);
const DASH = new Set(['ShiftLeft', 'ShiftRight']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);

export function createInput(target) {
  let left = false;
  let right = false;
  let hideHeld = false;
  let actions = 0;
  let lastPointer = { x: 0, y: 0 };

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (JUMP.has(event.code)) { if (!event.repeat) actions |= ACTION_JUMP | ACTION_CONFIRM; }
    else if (HIDE.has(event.code)) { hideHeld = true; if (!event.repeat) actions |= ACTION_HIDE; }
    else if (DASH.has(event.code)) { if (!event.repeat) actions |= ACTION_DASH; }
    else if (PAUSE.has(event.code)) { if (!event.repeat) actions |= ACTION_PAUSE; }
    else if (MUTE.has(event.code)) { if (!event.repeat) actions |= ACTION_MUTE; }
    else if (event.code === 'Enter') { if (!event.repeat) actions |= ACTION_CONFIRM; }
    else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
    else if (HIDE.has(event.code)) hideHeld = false;
  });
  // A key released while the tab is hidden never sends keyup: let go on blur.
  window.addEventListener('blur', () => { left = false; right = false; hideHeld = false; });
  target.addEventListener('pointerdown', (event) => {
    const rect = target.getBoundingClientRect();
    lastPointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    actions |= ACTION_CONFIRM;
  });

  return {
    /** -1 for left, 1 for right, 0 for neither or both. */
    direction() { return (right ? 1 : 0) - (left ? 1 : 0); },
    hiding() { return hideHeld; },
    pointer() { return lastPointer; },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() { const taken = actions; actions = 0; return taken; },
  };
}
