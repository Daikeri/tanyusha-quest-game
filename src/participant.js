import {FirebaseSession, networkMessage} from './firebase-session.js';
import {validRoom} from './poll.js';
import {activities, activityTime} from './activities.js';

const $ = id => document.getElementById(id);
const journal = document.querySelector('.participant-card');
const room = new URL(location.href).searchParams.get('room');
let session, pollId, state, ownVote, pending = false, closed = false, failed = false;
let offState, offVote, offMeta, offActive, timer;
let offQuest, quest, editor, editorId, submission;
let notice = '';

function setText(id, value) {
  const node = $(id);
  if (node.textContent !== value) node.textContent = value;
}

function submitCompletion() {
  const activity = quest?.activity;
  if (closed || failed || !activity?.run || activity.status !== 'open' || !session.connected || activity.deadline <= session.now()) return;
  if (submission?.run === activity.run && (submission.pending || submission.sent)) return;
  const attempt = submission = {run: activity.run, pending: true, sent: false};
  session.submitActivityCompletion(attempt.run).then(() => { attempt.sent = true; }, () => {
    // The next render retries while the run is open, for example after a pause or reconnect.
  }).finally(() => { attempt.pending = false; });
}

function renderQuest() {
  const activity = quest?.activity;
  const details = activities[activity?.id];
  const section = $('participant-task');
  section.hidden = closed || !details;
  if (section.hidden && editor) {
    editor.destroy?.();
    editor = null;
    editorId = null;
    $('participant-editor').replaceChildren();
  }
  $('participant-quest').hidden = !quest?.total || !section.hidden;
  if (quest?.total) {
    setText('participant-progress', `${quest.keys}/${quest.total}`);
    setText('participant-station', quest.keys === quest.total ? 'Все ключи собраны'
      : quest.nextStation ? `Следующая станция — «${quest.nextStation}»` : '');
  }
  if (section.hidden) return false;

  const remaining = activity.status === 'paused' ? activity.remaining
    : activity.status === 'open' ? Math.max(0, activity.deadline - session.now()) : 0;
  const expired = activity.status === 'finished' || (activity.status === 'open' && remaining === 0);
  const instance = activity.run || activity.id;
  if (editorId !== instance) {
    editor?.destroy?.();
    editorId = instance;
    editor = details.mount($('participant-editor'), {
      storageKey: `yamolod:${room}:${instance}`,
      onComplete: submitCompletion,
      canEdit: () => {
        const current = quest?.activity;
        return !closed && !failed && session.connected && (current?.run || current?.id) === instance
          && current.status === 'open' && current.deadline > session.now();
      },
    });
  }
  if (editor?.complete) {
    submitCompletion();
    editor.setEditable(false);
    section.hidden = true;
    $('participant-quest').hidden = !quest?.total;
    journal.dataset.view = 'complete';
    setText('participant-title', details.completeTitle);
    setText('participant-status', details.completeMessage);
    return true;
  }
  delete journal.dataset.view;
  editor?.setEditable(activity.status === 'open' && !expired && session.connected);
  setText('participant-title', details.title);
  setText('participant-task-timer', activity.status === 'paused' ? 'Пауза' : activityTime(remaining));
  $('participant-editor').hidden = expired && !details.showAfterDeadline;
  setText('participant-status', expired ? (details.showAfterDeadline ? 'Карта сохранена. Смотрите продолжение на общем экране.'
    : 'Время вышло. Смотрите продолжение на общем экране.')
    : activity.status === 'paused' ? 'Ведущий поставил игру на паузу.' : '');
  return true;
}

function render() {
  $('connection-status').dataset.connected = String(Boolean(session?.connected));
  setText('connection-status', session?.connected ? 'Вы подключены к игре' : 'Нет связи. Подключаемся снова…');
  if (failed) return;
  const inTask = renderQuest();
  $('participant-poll').hidden = closed || inTask || !state || state.status === 'cancelled';
  if (closed) {
    journal.dataset.view = 'finished';
    setText('participant-title', 'Игра завершена');
    setText('participant-status', 'Спасибо за участие! Для новой игры отсканируйте новый QR.');
    return;
  }
  if (inTask) return;
  delete journal.dataset.view;
  if ($('participant-poll').hidden) {
    setText('participant-title', 'Вы в игре'); setText('participant-status', 'Ждите продолжения на общем экране.'); return;
  }
  $('participant-title').textContent = state.question;
  const remaining = state.status === 'paused' ? state.remaining : Math.max(0, state.deadline - session.now());
  const accepting = state.status === 'open' && remaining > 0 && session.connected;
  $('participant-timer').textContent = state.status === 'paused' ? 'Пауза' : state.status === 'open' ? `${Math.ceil(remaining / 1000)} сек.` : 'Приём ответов завершён';
  for (const button of $('participant-options').children) {
    button.disabled = !accepting || pending;
    button.setAttribute('aria-pressed', String(ownVote?.choice === button.dataset.choice));
  }
  if (state.status === 'published') {
    const result = state.result;
    $('participant-status').textContent = result ? `Выбрано: ${state.options[result.choice]}. Голосов: А — ${result.accept}, Б — ${result.decline}.` : 'Голосование завершено.';
  } else if (pending) $('participant-status').textContent = session.connected ? 'Отправляем ответ…' : 'Ответ ещё не подтверждён. Ждём связи…';
  else if (notice) $('participant-status').textContent = notice;
  else if (!accepting && state.status !== 'paused') $('participant-status').textContent = 'Ждём, когда ведущий раскроет результат.';
  else $('participant-status').textContent = ownVote ? 'Ваш ответ сохранён. До окончания времени выбор можно изменить.' : 'Выберите вариант ответа.';
}
function showError(error) {
  failed = true;
  delete journal.dataset.view;
  editor?.setEditable(false);
  $('participant-status').textContent = networkMessage(error);
  $('participant-poll').hidden = true; $('join-retry').hidden = false;
  $('participant-task').hidden = true;
}
async function answer(choice) {
  if (pending || !session?.connected) return;
  const id = pollId;
  pending = true; notice = ''; render();
  try {
    await session.answer(id, choice);
    if (id === pollId) { ownVote = {choice}; notice = 'Ответ принят. До окончания времени выбор можно изменить.'; }
  } catch (error) {
    if (id === pollId) notice = /permission/i.test(String(error.code) + error.message)
      ? 'Ответ не принят: голосование закрыто или поставлено на паузу.' : networkMessage(error);
  } finally { if (id === pollId) { pending = false; render(); } }
}
function watchPoll(id) {
  if (id === pollId) return;
  offState?.(); offVote?.(); pollId = id; state = null; ownVote = null; pending = false; notice = '';
  $('participant-options').replaceChildren(); render();
  if (!id) return;
  offState = session.watch(session.path(`polls/${id}/state`), value => {
    if (pollId !== id) return;
    state = value;
    if (value && !$('participant-options').children.length) {
      for (const [choice, label] of Object.entries(value.options)) {
        const button = document.createElement('button'); button.type = 'button'; button.textContent = label;
        button.dataset.choice = choice; button.addEventListener('click', () => void answer(choice));
        $('participant-options').append(button);
      }
    }
    render();
  }, showError);
  offVote = session.watch(session.path(`polls/${id}/votes/${session.uid}`), vote => {
    // Firebase emits optimistic local writes; acknowledgement is shown only after set() resolves.
    if (pollId === id && !pending) { ownVote = vote; render(); }
  }, showError);
}
async function connect() {
  $('join-retry').hidden = true; failed = false;
  $('participant-title').textContent = 'Подключаемся к игре'; $('participant-status').textContent = '';
  try {
    if (!validRoom(room)) throw new Error('Откройте ссылку из QR-кода ведущего. В этой ссылке нет корректного номера сессии.');
    if (!session) {
      session = await FirebaseSession.connect('participant');
      session.addEventListener('connection', render);
    }
    await session.join(room);
    offMeta?.(); offActive?.(); offState?.(); offVote?.(); offQuest?.(); clearInterval(timer);
    pollId = undefined; state = null; quest = null; closed = false;
    offMeta = session.watch(session.path('meta'), meta => { closed = !meta || meta.status === 'closed'; render(); }, showError);
    offActive = session.watch(session.path('activePoll'), watchPoll, showError);
    offQuest = session.watch(session.path('quest'), value => { quest = value; render(); }, showError);
    timer = setInterval(render, 250); render();
  } catch (error) { showError(error); }
}
$('join-retry').addEventListener('click', () => void connect());
void connect();
