const puzzles = [
  {
    name:'Слоган фестиваля',
    answer:'творчество начинается с простой идеи',
    extras:'большой никогда рисунок',
    hint:'Предложение начинается со слова «Творчество».',
  },
  {
    name:'Текст для афиши',
    answer:'каждый может найти занятие по душе',
    extras:'должен красивый всегда',
    hint:'Речь идёт о возможности выбора, а не об обязанности.',
  },
  {
    name:'Надпись для фотозоны',
    answer:'вместе мы создаём больше чем поодиночке',
    extras:'каждый быстро только',
    hint:'Предложение сравнивает совместную и индивидуальную работу.',
  },
];

function shuffled(words) {
  const result = words.split(' ');
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i],result[j]] = [result[j],result[i]];
  }
  return result;
}

function restore(storageKey) {
  const palettes = puzzles.map(puzzle => shuffled(`${puzzle.answer} ${puzzle.extras}`));
  const initial = {stage:0, attempts:0, selected:[], palettes};
  if (!storageKey) return initial;
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey));
    if (!Number.isInteger(saved?.stage) || saved.stage < 0 || saved.stage > puzzles.length) return initial;
    const words = palettes[saved.stage] || [];
    const selected = Array.isArray(saved.selected)
      ? [...new Set(saved.selected)].filter(word => words.includes(word)) : [];
    const validPalettes = palettes.map((palette,index) => {
      const stored = saved.palettes?.[index];
      return Array.isArray(stored) && stored.length === palette.length && palette.every(word => stored.includes(word)) ? stored : palette;
    });
    return {stage:saved.stage, attempts:Math.max(0, Number(saved.attempts) || 0), selected, palettes:validPalettes};
  } catch { return initial; }
}

export function mountCiphers(root, {storageKey, canEdit = () => true} = {}) {
  const state = restore(storageKey);
  root.innerHTML = `<fieldset class="video-editor cipher-editor" disabled>
    <legend></legend>
    <h3 class="cipher-title"></h3>
    <h3>Ваше предложение</h3>
    <div class="cipher-words cipher-selected" aria-label="Выбранные слова"></div>
    <h3>Доступные слова</h3>
    <div class="cipher-words cipher-palette"></div>
    <div class="video-actions">
      <button type="button" class="secondary-button cipher-reset">Сбросить</button>
      <button type="button" class="primary-button cipher-check">Проверить</button>
    </div>
    <p class="video-feedback" role="status"></p>
    <p class="cipher-hint" hidden></p>
  </fieldset>`;
  const field = root.querySelector('fieldset');
  const title = field.querySelector('.cipher-title');
  const selected = field.querySelector('.cipher-selected');
  const palette = field.querySelector('.cipher-palette');
  const check = field.querySelector('.cipher-check');
  const reset = field.querySelector('.cipher-reset');
  const feedback = field.querySelector('.video-feedback');
  const hint = field.querySelector('.cipher-hint');
  const complete = () => state.stage === puzzles.length;
  let buttons;

  function save() {
    try { if (storageKey) sessionStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
  }
  function renderWords() {
    const available = state.palettes[state.stage].filter(word => !state.selected.includes(word));
    selected.replaceChildren(...state.selected.map(word => buttons.get(word)));
    palette.replaceChildren(...available.map(word => buttons.get(word)));
    if (!state.selected.length) selected.textContent = 'Нажмите на слова в нужном порядке.';
    check.disabled = reset.disabled = !state.selected.length;
  }
  function renderStage() {
    field.querySelector('legend').textContent = complete() ? 'Шифры разгаданы' : `Шифр ${state.stage + 1} / ${puzzles.length}`;
    for (const element of field.children) element.hidden = complete() && element.tagName !== 'LEGEND';
    if (complete()) { field.disabled = true; return; }
    const puzzle = puzzles[state.stage];
    title.textContent = puzzle.name;
    hint.textContent = puzzle.hint;
    hint.hidden = state.attempts < 3;
    buttons = new Map(state.palettes[state.stage].map(word => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'secondary-button';
      button.textContent = word;
      button.addEventListener('click', () => {
        if (field.disabled || !canEdit()) return;
        const index = state.selected.indexOf(word);
        if (index < 0) state.selected.push(word);
        else state.selected.splice(index,1);
        feedback.textContent = '';
        renderWords();
        button.focus({preventScroll:true});
        save();
      });
      return [word,button];
    }));
    renderWords();
  }
  reset.addEventListener('click', () => {
    if (field.disabled || !canEdit()) return;
    state.selected = [];
    feedback.textContent = '';
    renderWords();
    palette.firstElementChild.focus({preventScroll:true});
    save();
  });
  check.addEventListener('click', () => {
    if (field.disabled || !canEdit()) return;
    if (state.selected.join(' ') === puzzles[state.stage].answer) {
      state.stage++;
      state.attempts = 0;
      state.selected = [];
      feedback.textContent = '';
      renderStage();
      if (!complete()) palette.firstElementChild.focus({preventScroll:true});
    } else {
      state.attempts++;
      feedback.textContent = `Попробуйте другой порядок слов. Неудачных попыток: ${state.attempts}.`;
      hint.hidden = state.attempts < 3;
    }
    save();
  });
  renderStage();
  save();
  return {
    setEditable(value) { field.disabled = !value || complete(); },
    get complete() { return complete(); },
  };
}
