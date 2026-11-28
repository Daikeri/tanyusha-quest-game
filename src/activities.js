import {mountViralVideo} from './viral-video.js';
import {mountSnake} from './snake.js';
import {mountCiphers} from './ciphers.js';
import {mountMission} from './mission.js';
import {crystalColors, mountCrystals} from './crystals.js';
import {mountCityMap} from './city-map.js';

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
  mission: {
    title:'Спаси миссию', description:'Восстановите работу трёх модулей.', mount:mountMission,
    completeTitle:'Система восстановлена', completeMessage:'Все три модуля работают. Ждите продолжения на общем экране.',
    symbols:[['↯','Подключение'],['↗','Навигация'],['★','Команда']],
  },
  crystals: {
    title:'Сбор ресурсов', description:'Соберите пять кристаллов для карты города.', mount:mountCrystals,
    completeTitle:'Кристаллы собраны', completeMessage:'Все пять кристаллов собраны. Ждите продолжения на общем экране.',
    symbols:crystalColors.map(color => ['◆', '', color]),
  },
  'city-map': {
    title:'Оживи город', description:'Расположите пять молодёжных пространств на своей карте.',
    mount:mountCityMap, showAfterDeadline:true,
  },
};

export function resourceResult({eligible = {}, completed = {}} = {}) {
  const roster = Object.keys(eligible);
  const count = roster.filter(uid => Object.hasOwn(completed, uid) && completed[uid] === true).length;
  return {count, total:roster.length, success:roster.length > 0 && count * 4 >= roster.length * 3};
}

export function activityTime(remaining) {
  const seconds = Math.ceil(Math.max(0, remaining) / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}
