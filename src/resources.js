import {activities} from './activities.js';

export const palette = {
  ink:'#171b2b', night:'#24283f', lavender:'#b6a0ef', peach:'#e8b184',
  skin:'#e8b697', skinShadow:'#c58b76', hair:'#483a43', light:'#f1e5cb',
};
export const characters = {
  nikita:{name:'Никита',hair:'#4d3840',shirt:'#8b84c4',pants:'#343e58',skin:'#e4ac8e',accent:'#c7b3ff'},
  sonya:{name:'Соня',hair:'#b06e48',shirt:'#e3af6f',pants:'#566d79',skin:'#efbc99',accent:'#edbd82'},
  lera:{name:'Лера',hair:'#332b48',shirt:'#619e99',pants:'#41435e',skin:'#db9e80',accent:'#9bddcd'},
  egor:{name:'Егор',hair:'#674c3f',shirt:'#b3829b',pants:'#454761',skin:'#edb48f',accent:'#e1afd0'},
  student1:{name:'Студент',hair:'#353443',shirt:'#779e93',pants:'#3c465c',skin:'#d8a482',accent:'#99c9b7'},
  student2:{name:'Студентка',hair:'#7d5149',shirt:'#d48b91',pants:'#3c465c',skin:'#e9b89d',accent:'#d48b91'},
  student3:{name:'Студент',hair:'#3c343d',shirt:'#8b9cc2',pants:'#3c465c',skin:'#be8b6d',accent:'#8b9cc2'},
  kolya:{name:'Коля',hair:'#42343e',shirt:'#c08d63',pants:'#464860',skin:'#e7af8e',accent:'#e9bd83'},
  curator:{name:'Куратор КМФ',hair:'#5c5558',shirt:'#688ba3',pants:'#353f57',skin:'#c99178',accent:'#abc8df'},
};
export const locations = {
  city:{name:'Город · обычный вечер', camera:{x:480,y:270,zoom:1}},
  classroom:{name:'Колледж · конец учебного дня',camera:{x:480,y:270,zoom:1}},
  bedroom:{name:'Комната Никиты · чуть позже',camera:{x:480,y:270,zoom:1}},
  street:{name:'По дороге в «Ямолод»',camera:{x:480,y:270,zoom:1}},
  hall:{name:'Ямолод · центральный холл',camera:{x:480,y:270,zoom:1}},
  media:{name:'Ямолод · медиастудия',camera:{x:480,y:270,zoom:1}},
  volunteer:{name:'Ямолод · волонтёрский штаб',camera:{x:480,y:270,zoom:1}},
  art:{name:'Ямолод · творческая мастерская',camera:{x:480,y:270,zoom:1}},
  tech:{name:'Ямолод · технологическая мастерская',camera:{x:480,y:270,zoom:1}},
  projects:{name:'Ямолод · проектная мастерская',camera:{x:480,y:270,zoom:1}},
  'secret-hall':{name:'Ямолод · центральный холл',camera:{x:480,y:270,zoom:1}},
  'team-room':{name:'Ямолод · пространство за секретной дверью',camera:{x:480,y:270,zoom:1}},
};
export const poses = ['idle','sit','phone','pack','walk','computer','wave','tablet','notice','question','seated-tablet','shrug','smile'];
export const scenery = ['dispatch-ready','festival-ready','system-error','system-ready','project-prototype','project-resources','project-draft','project-city'];
export const sounds = {bell:[784,659,523],notification:[659,988],decision:[440,660,880],step:[110],secret:[370,554,740],key:[523,659,784,1047],alarm:[466,311],connection:[440,587,880],
  'key-slot':[880],unlock:[146,98,196]};
export const music = {city:[196,247,294,370,330,294,247,220],classroom:[220,262,330,392,330,294,262,196],bedroom:[165,196,247,294,247,220,196,185],
  hall:[196,247,293,392,330,293,247,220],media:[220,262,330,392,440,392,330,262],clip:[262,330,392,523,440,392,330,294],
  workshop:[196,233,294,349,330,294,233,262],support:[164,196,220,247,261,220,196,164],
  mission:[196,294,233,349,262,392,330,466],project:[196,247,294,392,440,330,294,247],
  ceremony:[147,220,294,370,294,440,370,294],reflection:[174,220,261,330,293,261,220,196],silence:[]};
export const attachments = {objects:'Камера, геймпад и карта'};
export const resources = {characters,locations,poses,scenery,sounds,music,attachments,activities};
