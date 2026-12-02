const size = 12;
const tileSize = 24;
const stepTime = 225;
const directions = {ArrowLeft:[-1,0], ArrowUp:[0,-1], ArrowDown:[0,1], ArrowRight:[1,0]};
const boxes = [[1,1],[2,1],[1,2],[8,1],[9,1],[8,2],[9,2],[3,6],[3,7],[8,8],[9,8],[8,9],[1,10],[2,10]];
const supplies = [
  {x:8,y:4,name:'Упаковка корма',color:'#e8b184'},
  {x:10,y:7,name:'Плед',color:'#a6cbe7'},
  {x:5,y:9,name:'Игрушка',color:'#d9a5cc'},
];
const covers = (x, y) => ([px,py]) => px === x && py === y;

export function mountSnake(root, {storageKey, canEdit = () => true} = {}) {
  root.innerHTML = `<fieldset class="video-editor snake-editor" disabled>
    <legend>Змейка</legend>
    <output class="snake-progress" aria-live="polite"></output>
    <div class="snake-layout">
      <canvas width="288" height="288" aria-label="Игровое поле склада"></canvas>
      <div>
        <div class="snake-controls" role="group" aria-label="Направление">
          <button type="button" class="secondary-button" data-direction="ArrowUp" aria-label="Вверх">↑</button>
          <button type="button" class="secondary-button" data-direction="ArrowLeft" aria-label="Влево">←</button>
          <button type="button" class="secondary-button" data-direction="ArrowDown" aria-label="Вниз">↓</button>
          <button type="button" class="secondary-button" data-direction="ArrowRight" aria-label="Вправо">→</button>
        </div>
        <p class="video-brief">Выберите направление и обходите ящики. При столкновении сбор начинается заново.</p>
      </div>
    </div>
    <p class="video-feedback" role="status"></p>
  </fieldset>`;
  const field = root.querySelector('fieldset');
  const ctx = field.querySelector('canvas').getContext('2d');
  const progress = field.querySelector('.snake-progress');
  const feedback = field.querySelector('.video-feedback');
  let body, direction, turn, timer, collected = 0, moving = false;
  try { if (storageKey && sessionStorage.getItem(storageKey) === 'complete') collected = supplies.length; } catch {}

  function paint(color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(x,y,w,h);
  }
  function render() {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        paint((x+y)%2 ? '#d9e3bc' : '#e5e9c8', x*tileSize, y*tileSize, tileSize, tileSize);
      }
    }
    for (const [x,y] of boxes) {
      paint('#75543e',x*tileSize+1,y*tileSize+1,22,22);
      paint('#ad8157',x*tileSize+3,y*tileSize+3,18,18);
      ctx.strokeStyle = '#75543e';ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x*tileSize+4,y*tileSize+4);ctx.lineTo(x*tileSize+20,y*tileSize+20);
      ctx.moveTo(x*tileSize+20,y*tileSize+4);ctx.lineTo(x*tileSize+4,y*tileSize+20);
      ctx.stroke();
    }
    const supply = supplies[collected];
    if (supply) {
      const x = supply.x*tileSize, y = supply.y*tileSize;
      paint('#1c2827',x+4,y+5,16,16);
      paint(supply.color,x+5,y+5,14,14);
      if (collected === 0) {
        paint('#f6dec0',x+6,y+6,12,3);
        paint('#784c4a',x+9,y+11,6,4);
      } else if (collected === 1) {
        paint('#e1eaf0',x+5,y+9,14,3);
        paint('#6486ac',x+7,y+17,10,2);
      } else {
        paint('#2b3d38',x+5,y+5,3,3);paint('#2b3d38',x+16,y+5,3,3);
        paint('#1c2827',x+5,y+16,3,3);paint('#1c2827',x+16,y+16,3,3);
        paint('#8a567e',x+10,y+6,4,12);
      }
    }
    body.forEach(([x,y],index) => {
      paint('#436849',x*tileSize+1,y*tileSize+1,22,22);
      paint(index ? '#7a9867' : '#a5b977',x*tileSize+3,y*tileSize+3,18,18);
      if (!index) {
        paint('#263632',x*tileSize+7,y*tileSize+8,3,3);
        paint('#263632',x*tileSize+14,y*tileSize+8,3,3);
      }
    });
    const label = `Собрано ${collected}/${supplies.length}${supply ? ` · ${supply.name}` : ''}`;
    if (progress.textContent !== label) progress.textContent = label;
  }
  function stopTimer() {
    clearInterval(timer);
    timer = undefined;
  }
  function resetAttempt() {
    stopTimer();
    body = [[5,4],[4,4],[3,4]];
    direction = directions.ArrowRight;
    turn = null;
    moving = false;
  }
  function tick() {
    if (!canEdit()) { stopTimer(); return; }
    direction = turn || direction;
    turn = null;
    const x = body[0][0] + direction[0], y = body[0][1] + direction[1];
    const supply = supplies[collected];
    const eating = x === supply.x && y === supply.y;
    const bodyAfterMove = eating ? body : body.slice(0,-1);
    if (x < 0 || x >= size || y < 0 || y >= size || boxes.some(covers(x,y)) || bodyAfterMove.some(covers(x,y))) {
      collected = 0;
      resetAttempt();
      feedback.textContent = 'Столкновение. Выберите направление для новой попытки.';
    } else {
      body.unshift([x,y]);
      if (!eating) body.pop();
      else if (++collected === supplies.length) {
        stopTimer();
        field.disabled = true;
        feedback.textContent = 'Все три предмета собраны!';
        try { if (storageKey) sessionStorage.setItem(storageKey, 'complete'); } catch {}
      }
    }
    render();
  }
  function steer(key) {
    if (field.disabled || !canEdit() || turn) return;
    const next = directions[key];
    if (next[0] === -direction[0] && next[1] === -direction[1]) return;
    feedback.textContent = '';
    turn = next;
    if (moving) return;
    moving = true;
    tick();
    if (moving && collected < supplies.length) timer = setInterval(tick,stepTime);
  }
  for (const button of field.querySelectorAll('[data-direction]')) {
    button.addEventListener('click', () => steer(button.dataset.direction));
  }
  field.addEventListener('keydown', event => {
    if (!Object.hasOwn(directions,event.key)) return;
    event.preventDefault();
    if (!event.repeat) steer(event.key);
  });
  resetAttempt();
  render();
  return {
    setEditable(value) {
      field.disabled = !value || this.complete;
      if (field.disabled) stopTimer();
      else if (moving && timer === undefined) timer = setInterval(tick,stepTime);
    },
    get complete() { return collected === supplies.length; },
    destroy:stopTimer,
  };
}
