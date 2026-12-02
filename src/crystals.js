import {loadActivity, saveActivity} from './activity-storage.js';

const width = 368;
const floor = 184;
const ledges = [[76, 132, 59], [170, 124, 63], [265, 135, 59], [0, floor, width]];
const crystals = [[47, 164], [106, 111], [203, 103], [291, 114], [342, 164]];
export const crystalColors = ['#6b9eb6', '#9d78ac', '#da9c48', '#72945e', '#d48572'];
const controls = {ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'jump', Space: 'jump'};

export function mountCrystals(root, {storageKey, canEdit = () => true, onComplete = () => {}} = {}) {
  const saved = loadActivity(storageKey);
  const collected = new Set(Array.isArray(saved) ? saved.filter(index => Number.isInteger(index) && crystals[index]) : []);
  const player = {x: 17, y: floor, speedY: 0, grounded: true, facing: 1};
  root.innerHTML = `<fieldset class="video-editor crystal-editor" disabled>
    <legend>Игровое поле</legend><output class="crystal-progress" aria-live="polite"></output>
    <canvas width="${width}" height="208" tabindex="0" aria-label="Игровое поле. Стрелки влево и вправо для движения, пробел для прыжка."></canvas>
    <div class="crystal-controls" role="group" aria-label="Управление персонажем">
      <button type="button" class="secondary-button" data-control="left" aria-label="Влево">←</button>
      <button type="button" class="secondary-button" data-control="right" aria-label="Вправо">→</button>
      <button type="button" class="primary-button" data-control="jump">Прыжок ↑</button>
    </div>
  </fieldset>`;
  const field = root.querySelector('fieldset');
  const ctx = field.querySelector('canvas').getContext('2d');
  const progress = field.querySelector('output');
  const complete = () => collected.size === crystals.length;
  const held = new Map();
  let frame = null;
  let lastTime = null;

  function rect(color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function paint() {
    rect('#c9dfde', 0, 0, width, 208);
    rect('#eae4c8', 0, 72, width, 112);
    rect('#fff0c9', 282, 29, 23, 16);
    rect('#fff0c9', 285, 26, 17, 22);
    for (const [cx, cy] of [[24,44], [126,54], [210,34], [325,59]]) {
      rect('#fff3dd', cx, cy + 4, 38, 7);
      rect('#fff3dd', cx + 7, cy, 17, 5);
    }
    for (let i = 0; i < 12; i++) {
      const x = i * 33;
      const y = 92 + (i * 17) % 55;
      rect(i % 2 ? '#ddb48e' : '#cda78e', x, y, 26, floor - y);
      rect('#f1d2ac', x - 1, y - 2, 28, 4);
      for (let j = y + 9; j < floor - 7; j += 13) {
        rect('#f3dfb9', x + 6, j, 5, 6);
        rect('#b0c3bc', x + 16, j, 5, 6);
      }
    }
    for (const [x, y, w] of ledges) {
      rect('#9c7557', x, y, w, y === floor ? 24 : 9);
      rect('#78976a', x, y, w, 3);
    }
    for (const [index, [x, y]] of crystals.entries()) {
      if (collected.has(index)) continue;
      rect('#6f5747', x - 5, y - 9, 10, 17);
      rect('#6f5747', x - 8, y - 5, 16, 9);
      rect(crystalColors[index], x - 4, y - 8, 8, 15);
      rect(crystalColors[index], x - 7, y - 4, 14, 7);
      rect('#fff4d3', x - 4, y - 6, 3, 8);
    }
    const {x, y, facing} = player;
    rect('#1f253a', x - 8, y - 2, 16, 4);
    rect('#e6b48f', x - 5, y - 23, 10, 8);
    rect('#634650', x - 6, y - 25, 12, 4);
    rect('#3c3146', x + (facing > 0 ? 2 : -4), y - 20, 2, 2);
    rect('#a394de', x - 7, y - 15, 14, 9);
    rect('#47536f', x - 5, y - 6, 4, 6);
    rect('#47536f', x + 1, y - 6, 4, 6);
  }
  function updateProgress() { progress.textContent = `Кристаллы ${collected.size}/${crystals.length}`; }
  function advance(dt, direction) {
    if (direction) player.facing = direction;
    const from = player.y;
    player.x = Math.max(8, Math.min(width - 8, player.x + direction * dt * 126));
    player.speedY += 635 * dt;
    player.y += player.speedY * dt;
    const landing = ledges.find(([x, y, w]) => from <= y && player.y >= y && player.x >= x && player.x <= x + w);
    player.grounded = !!landing;
    if (landing) {
      player.y = landing[1];
      player.speedY = 0;
    }
    for (const [index, [x, y]] of crystals.entries()) {
      if (collected.has(index) || Math.abs(player.x - x) > 13 || y < player.y - 31 || y > player.y + 3) continue;
      collected.add(index);
      saveActivity(storageKey, [...collected]);
      updateProgress();
      if (complete()) {
        field.disabled = true;
        onComplete();
      }
    }
  }
  function tick(time) {
    frame = null;
    if (field.disabled || !canEdit()) { lastTime = null; return; }
    const delta = lastTime === null ? 1 / 60 : Math.min(0.04, (time - lastTime) / 1000);
    lastTime = time;
    const active = [...held.values()];
    advance(delta, Number(active.includes('right')) - Number(active.includes('left')));
    paint();
    if (!complete()) frame = requestAnimationFrame(tick);
  }
  function jump() {
    if (player.grounded) {
      player.speedY = -292;
      player.grounded = false;
    }
  }
  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    lastTime = null;
    held.clear();
  }
  field.addEventListener('keydown', event => {
    const control = controls[event.code];
    if (!control || (event.code === 'Space' && event.target.closest('button'))) return;
    event.preventDefault();
    if (field.disabled || !canEdit() || event.repeat) return;
    if (control === 'jump') jump();
    else held.set(event.code, control);
  });
  field.addEventListener('keyup', event => held.delete(event.code));
  for (const button of field.querySelectorAll('[data-control]')) {
    const control = button.dataset.control;
    button.addEventListener('pointerdown', event => {
      if (field.disabled || !canEdit() || event.button !== 0) return;
      button.setPointerCapture(event.pointerId);
      if (control === 'jump') jump();
      else held.set(event.pointerId, control);
    });
    button.addEventListener('lostpointercapture', event => held.delete(event.pointerId));
    button.addEventListener('click', event => {
      if (field.disabled || !canEdit() || event.detail !== 0) return;
      if (control === 'jump') jump();
      else { advance(0.06, control === 'right' ? 1 : -1); paint(); }
    });
  }
  const clearHeld = () => held.clear();
  window.addEventListener('blur', clearHeld);
  field.addEventListener('focusout', event => {
    if (!field.contains(event.relatedTarget)) {
      for (const key of held.keys()) if (typeof key === 'string') held.delete(key);
    }
  });
  updateProgress();
  paint();
  return {
    setEditable(value) {
      field.disabled = !value || complete();
      if (field.disabled) stop();
      else if (frame === null) frame = requestAnimationFrame(tick);
    },
    get complete() { return complete(); },
    destroy() { stop(); window.removeEventListener('blur', clearHeld); },
  };
}
