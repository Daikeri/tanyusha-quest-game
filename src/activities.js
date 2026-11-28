import {mountViralVideo} from './viral-video.js';
import {mountSnake} from './snake.js';
import {mountCiphers} from './ciphers.js';

export const activities = {
  'viral-video': {
    title:'Вирусный ролик', description:'Четыре кадра. Одна история.',
    mount:mountViralVideo, completeTitle:'Монтаж готов',
    completeMessage:'Оба этапа пройдены. Ждите продолжения на общем экране.',
  },
  snake: {
    title:'Операция: доставка', description:'Соберите три предмета для приюта.',
    mount:mountSnake, completeTitle:'Помощь собрана',
    completeMessage:'Все три предмета готовы к отправке. Ждите продолжения на общем экране.',
  },
  ciphers: {
    title:'Творческий сбой', description:'Три шифра. Восстановите сообщения фестиваля.',
    mount:mountCiphers, completeTitle:'Шифры разгаданы',
    completeMessage:'Все три сообщения восстановлены. Ждите продолжения на общем экране.',
  },
};

export function activityTime(remaining) {
  const seconds = Math.ceil(Math.max(0, remaining) / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}
