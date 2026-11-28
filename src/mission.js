import {loadActivity, saveActivity} from './activity-storage.js';

const channels = [4, 2, 6, 1, 5, 3];
const arrows = ['↑', '→', '↓', '←'];
const directions = ['вверх', 'вправо', 'вниз', 'влево'];
const target = [1, 2, 3, 0];
const people = ['Никита', 'Соня', 'Егор'];
const roles = ['Тестирование игровых механик', 'Переговоры и взаимодействие с людьми', 'Разработка интерфейсов и карт'];
const initial = {stage: 0, connected: 0, turns: [0, 1, 0, 2], selected: [null, null, null]};

export function mountMission(root, {storageKey, canEdit = () => true} = {}) {
  const state = loadActivity(storageKey) ?? structuredClone(initial);
  root.innerHTML = `<fieldset class="video-editor mission-editor" disabled>
    <legend></legend><div class="mission-module"></div><p class="video-feedback" role="status"></p>
  </fieldset>`;
  const field = root.querySelector('fieldset');
  const module = field.querySelector('.mission-module');
  const feedback = field.querySelector('.video-feedback');
  const complete = () => state.stage === 3;

  function render(focus = false) {
    field.querySelector('legend').textContent = complete() ? 'Система восстановлена' : `Модуль ${state.stage + 1}/3`;
    feedback.textContent = '';
    if (state.stage === 0) {
      module.innerHTML = `<h3>Восстанови подключение</h3><p class="video-brief">Активируй каналы по возрастанию номеров.</p>
        <div class="mission-channels">${channels.map(channel => `<button type="button" class="secondary-button" data-channel="${channel}" aria-pressed="false" aria-label="Канал ${channel}">${channel}</button>`).join('')}</div>
        <output class="mission-progress"></output>`;
      updateChannels();
    } else if (state.stage === 1) {
      module.innerHTML = `<h3>Настрой навигацию</h3><p class="video-brief">Нажимай на стрелки, пока они не совпадут с образцом.</p>
        <h4>Образец</h4><div class="mission-arrows">${target.map(arrow => `<span aria-label="${directions[arrow]}">${arrows[arrow]}</span>`).join('')}</div>
        <h4>Твоя настройка</h4><div class="mission-arrows">${state.turns.map((_, index) => `<button type="button" class="secondary-button" data-arrow="${index}"></button>`).join('')}</div>
        <output class="mission-progress"></output>`;
      updateArrows();
    } else if (state.stage === 2) {
      module.innerHTML = `<h3>Собери команду</h3><p class="video-brief">Подбери для каждой задачи участника.</p>
        ${roles.map((role, index) => `<fieldset class="mission-role"><legend>${role}</legend><div>${people.map((person, choice) =>
          `<label><input type="radio" name="mission-role-${index}" data-role="${index}" value="${choice}"${state.selected[index] === choice ? ' checked' : ''}> ${person}</label>`).join('')}</div></fieldset>`).join('')}
        <button type="button" class="primary-button mission-check">Подтвердить распределение</button>`;
      updateRoles();
    } else {
      module.replaceChildren();
      field.disabled = true;
    }
    if (focus) module.querySelector('button, input')?.focus({preventScroll: true});
  }

  function updateChannels() {
    for (const button of module.querySelectorAll('[data-channel]')) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.channel) <= state.connected));
    }
    module.querySelector('output').textContent = `Активировано ${state.connected}/${channels.length}`;
  }
  function updateArrows() {
    for (const [index, button] of [...module.querySelectorAll('[data-arrow]')].entries()) {
      const arrow = state.turns[index];
      button.textContent = arrows[arrow];
      button.setAttribute('aria-label', `Стрелка ${index + 1}: ${directions[arrow]}`);
      button.classList.toggle('matched', arrow === target[index]);
    }
    const matches = state.turns.filter((arrow, index) => arrow === target[index]).length;
    module.querySelector('output').textContent = `Совпадений ${matches}/${target.length}`;
    return matches === target.length;
  }
  function updateRoles() {
    module.querySelector('.mission-check').disabled = state.selected.includes(null);
  }
  function next() {
    state.stage++;
    render(true);
  }

  module.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || field.disabled || !canEdit()) return;
    feedback.textContent = '';
    if (button.dataset.channel !== undefined) {
      if (Number(button.dataset.channel) === state.connected + 1) state.connected++;
      else {
        state.connected = 0;
        feedback.textContent = 'Порядок сброшен. Начни с канала 1.';
      }
      if (state.connected === channels.length) next();
      else updateChannels();
    } else if (button.dataset.arrow !== undefined) {
      const index = Number(button.dataset.arrow);
      state.turns[index] = (state.turns[index] + 1) % arrows.length;
      if (updateArrows()) next();
    } else if (state.selected.every((choice, index) => choice === index)) next();
    else feedback.textContent = 'Вспомни, кто хотел тестировать игру, а кто работал над интерфейсами. Попробуй ещё раз.';
    saveActivity(storageKey, state);
  });
  module.addEventListener('change', event => {
    if (field.disabled || !canEdit()) return;
    const input = event.target;
    state.selected[Number(input.dataset.role)] = Number(input.value);
    feedback.textContent = '';
    updateRoles();
    saveActivity(storageKey, state);
  });
  render();
  return {
    setEditable(value) { field.disabled = !value || complete(); },
    get complete() { return complete(); },
  };
}
