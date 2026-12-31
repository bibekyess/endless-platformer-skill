// Keyboard and touch input. The game reads I: what is held now, and I.hit: what was pressed since the last frame.
export const I = { left: 0, right: 0, jump: 0, dash: 0, hit: {} };

const KEYS = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  Space: 'jump',
  ArrowUp: 'jump',
  KeyW: 'jump',
  KeyZ: 'jump',
  KeyX: 'dash',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
};

// Which button each finger is on. One finger's release must never end or keep another finger's press.
const fingers = new Map();

const press = (k, on) => {
  if (on && !I[k]) I.hit[k] = 1;
  I[k] = on ? 1 : 0;
};
const fingerDown = (id, button) => {
  fingers.set(id, button);
  press(button.dataset.k, 1);
};
const fingerUp = id => {
  const button = fingers.get(id);
  if (!button) return;
  fingers.delete(id);
  if (![...fingers.values()].includes(button)) press(button.dataset.k, 0);
};

// Forget everything held: on pause, restart and loss of focus. The finger map must be cleared too. A browser may never
// report a release that happens then, and the button would stay stuck.
export const letGo = () => {
  for (const k of ['left', 'right', 'jump', 'dash']) I[k] = 0;
  I.hit = {};
  fingers.clear();
};

// Call once. playing() says whether game keys count now; pause() toggles the pause screen.
export function listenInput({ playing, pause }) {
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) return pause();
    const k = KEYS[e.code];
    if (!k || !playing() || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    if (!e.repeat) press(k, 1);
  });
  addEventListener('keyup', e => {
    const k = KEYS[e.code];
    if (k) press(k, 0);
  });
  const leave = () => {
    letGo();
    if (playing()) pause();
  };
  addEventListener('blur', leave);
  // Some phones hide the page without a blur event
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) leave();
  });

  for (const button of document.querySelectorAll('#pad button'))
    button.addEventListener('pointerdown', e => {
      e.preventDefault();
      // The first finger down means no other can be: drop any whose release was never reported
      if (e.isPrimary) for (const id of [...fingers.keys()]) fingerUp(id);
      fingerDown(e.pointerId, button);
    });
  // A thumb that slides from one button to another presses the new one, for example from Dash to Jump
  addEventListener('pointermove', e => {
    const from = fingers.get(e.pointerId);
    if (!from) return;
    const to = document.elementFromPoint(e.clientX, e.clientY)?.closest('#pad button');
    if (!to || to === from) return;
    fingerUp(e.pointerId);
    fingerDown(e.pointerId, to);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    addEventListener(type, e => fingerUp(e.pointerId));

  // A long press on a control must not open a menu. Leave it alone where people need it, such as saving a picture
  addEventListener('contextmenu', e => {
    if (!e.target.closest?.('input, img, a')) e.preventDefault();
  });
}
