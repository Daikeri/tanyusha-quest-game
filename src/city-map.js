import {loadActivity, saveActivity} from './activity-storage.js';

export const cityPlaces = [
  {name: 'Медиацентр', short: 'Медиа', icon: '▣', color: '#a3bac9', description: 'Снимай видео, монтируй ролики, создавай контент.'},
  {name: 'Волонтёрский штаб', short: 'Волонтёрство', icon: '♥', color: '#d98266', description: 'Помогай другим и участвуй в добровольческих инициативах.'},
  {name: 'Творческая студия', short: 'Творчество', icon: '✦', color: '#ac9bbc', description: 'Рисуй, занимайся дизайном и воплощай творческие идеи.'},
  {name: 'Технологическая мастерская', short: 'Технологии', icon: '⚙', color: '#8fa88b', description: 'Разрабатывай игры и создавай цифровые проекты.'},
  {name: 'Проектный центр', short: 'Проекты', icon: '◆', color: '#efa34f', description: 'Предлагай идеи, собирай команду и реализуй собственные проекты.'},
];
export const cityLots = [0, 1, 5, 6, 7];

export function mountCityMap(root, {storageKey, canEdit = () => true} = {}) {
  const saved = loadActivity(storageKey);
  const savedPlots = Array.isArray(saved?.plots) ? saved.plots : [];
  const plots = cityLots.map((_, index) => {
    const value = savedPlots[index];
    return Number.isInteger(value) && cityPlaces[value] && savedPlots.indexOf(value) === index ? value : null;
  });
  const route = Array.isArray(saved?.route) ? [...new Set(saved.route)].filter(id => plots.includes(id) && cityPlaces[id]) : [];
  let selected = null;
  let drawingRoute = false;
  const full = () => !plots.includes(null);
  root.innerHTML = `<fieldset class="video-editor city-editor" disabled>
    <legend>Личная карта</legend>
    <div class="city-editor-layout">
      <div class="city-grid" role="group" aria-label="Карта города">
        ${Array.from({length: 9}, (_, block) => {
          const lot = cityLots.indexOf(block);
          return lot < 0 ? '<div class="city-block" aria-hidden="true"></div>'
            : `<button type="button" class="city-block city-lot" data-lot="${lot}"><span></span><sup></sup></button>`;
        }).join('')}
        <div class="city-route-lines" aria-hidden="true"></div>
      </div>
      <div>
        <output class="city-progress" aria-live="polite"></output>
        <p class="video-brief city-advice" role="status"></p>
        <div class="city-places" role="group" aria-label="Объекты">${cityPlaces.map(({name, icon, color}, id) =>
          `<button type="button" class="secondary-button" data-place="${id}" style="--place-color:${color}"><span aria-hidden="true">${icon}</span> ${name}</button>`).join('')}</div>
        <button type="button" class="secondary-button city-route-toggle" hidden>Составить маршрут</button>
      </div>
    </div>
  </fieldset>`;
  const field = root.querySelector('fieldset');
  const lotButtons = [...field.querySelectorAll('[data-lot]')];
  const placeButtons = [...field.querySelectorAll('[data-place]')];
  const progress = field.querySelector('output');
  const advice = field.querySelector('.city-advice');
  const routeToggle = field.querySelector('.city-route-toggle');
  const routeLines = field.querySelector('.city-route-lines');

  function drawRoute() {
    const points = route.map(id => {
      const block = cityLots[plots.indexOf(id)];
      // Three equal blocks, with gutters that account for 4% of the field each.
      return [((block % 3) * 34.67 + 15.33), (Math.floor(block / 3) * 34.67 + 15.33)];
    });
    routeLines.replaceChildren(...points.slice(1).map(([x, y], index) => {
      const [a, b] = points[index];
      const line = document.createElement('span');
      line.style.left = `${a}%`;
      line.style.top = `${b}%`;
      line.style.width = `${Math.hypot(x - a, y - b)}%`;
      line.style.transform = `rotate(${Math.atan2(y - b, x - a)}rad)`;
      return line;
    }));
  }
  function render() {
    for (const [lot, button] of lotButtons.entries()) {
      const id = plots[lot];
      const place = cityPlaces[id];
      const stop = route.indexOf(id) + 1;
      button.classList.toggle('occupied', !!place);
      button.style.setProperty('--place-color', place?.color || '');
      button.firstElementChild.textContent = place?.icon || '+';
      button.lastElementChild.textContent = stop || '';
      button.setAttribute('aria-label', `${lot + 1}. ${place?.name || 'Свободный квартал'}${stop ? `, остановка ${stop}` : ''}`);
      button.setAttribute('aria-pressed', String(!!place && id === selected));
    }
    for (const [id, button] of placeButtons.entries()) {
      button.setAttribute('aria-pressed', String(id === selected));
      button.classList.toggle('placed', plots.includes(id));
    }
    progress.textContent = `Объекты ${plots.filter(id => id !== null).length}/${cityLots.length}`;
    if (drawingRoute) advice.textContent = 'Нажимай на кварталы в порядке остановок. Повторное нажатие убирает остановку.';
    else if (selected !== null) advice.textContent = cityPlaces[selected].description;
    else advice.textContent = 'Выбери объект и нажми на квартал.';
    routeToggle.hidden = !full();
    routeToggle.textContent = drawingRoute ? 'Вернуться к размещению' : 'Составить маршрут';
    drawRoute();
  }
  field.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || field.disabled || !canEdit()) return;
    if (button === routeToggle) {
      drawingRoute = !drawingRoute;
      selected = null;
    } else if (button.dataset.place !== undefined) {
      selected = Number(button.dataset.place);
      drawingRoute = false;
    } else {
      const lot = Number(button.dataset.lot);
      const occupant = plots[lot];
      if (drawingRoute) {
        const index = route.indexOf(occupant);
        if (index < 0) route.push(occupant);
        else route.splice(index, 1);
      } else if (selected !== null) {
        const previous = plots.indexOf(selected);
        if (previous >= 0) plots[previous] = occupant;
        plots[lot] = selected;
        selected = null;
      } else selected = occupant;
      saveActivity(storageKey, {plots, route});
    }
    render();
  });
  render();
  return {
    setEditable(value) { field.disabled = !value; },
    get complete() { return false; },
  };
}
