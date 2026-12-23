import {GameClock,LocalVoting,SceneRunner,validateScenes} from '../src/engine.js';
import {scenes} from '../src/scenes.js';
import {World} from '../src/world.js';
import {resources} from '../src/resources.js';
import {mountSnake} from '../src/snake.js';
import {resourceResult} from '../src/activities.js';
import {mountCrystals} from '../src/crystals.js';

const assert=(value,message='Условие не выполнено')=>{if(!value)throw new Error(message);};
const flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
const expectAbort=async promise=>{try{await promise;throw new Error('Ожидалась отмена');}catch(e){assert(e.name==='AbortError',e.message);}};
const tests=[];
const test=(name,fn)=>tests.push({name,fn});

test('Ссылки и команды всех сцен корректны',()=>validateScenes(scenes,resources));
test('Валидатор отклоняет неизвестные команды, ресурсы и параллельный диалог',()=>{
  for(const command of [{type:'unknown'},{type:'goto',target:'missing'},{type:'sound',id:'missing'},{type:'parallel',commands:[{type:'dialogue',actor:'nikita',text:'Нет'}]},
    {type:'secretDoor',action:'unknown'},{type:'face',actor:'lera',direction:0},{type:'end',question:''}]){
    let failed=false;try{validateScenes({x:{id:'x',commands:[command]}},resources);}catch{failed=true;}assert(failed);
  }
});
test('Пауза сохраняет точный остаток ожидания',async()=>{
  const clock=new GameClock();let done=false;
  const promise=clock.wait(1000).then(()=>done=true);clock.tick(400);clock.paused=true;clock.tick(5000);await flush();assert(!done);assert(clock.time===400);
  clock.paused=false;clock.tick(599);await flush();assert(!done);clock.tick(1);await promise;assert(done);
});
test('Отмена ожидания удаляет анимацию и запрещает дальнейшие обновления',async()=>{
  const clock=new GameClock(),controller=new AbortController();let updates=0;
  const promise=clock.wait(1000,controller.signal,()=>updates++);controller.abort();await expectAbort(promise);const before=updates;clock.tick(5000);assert(updates===before);assert(clock.jobs.size===0);
});
test('Голосование завершается ровно через 30 секунд и учитывает заданную ветку',async()=>{
  const clock=new GameClock(),vote=new LocalVoting(),controller=new AbortController();let resolved=false;
  const promise=vote.start({id:'x',duration:30000},clock,controller.signal).then(value=>{resolved=true;return value;});
  vote.choose('decline');clock.tick(29999);await flush();assert(!resolved);clock.tick(1);assert(await promise==='decline');assert(vote.status==='ready');assert(clock.jobs.size===0);
});
test('Без заданной ветки истечение таймера оставляет ожидание',async()=>{
  const clock=new GameClock(),vote=new LocalVoting();let resolved=false;
  const promise=vote.start({id:'x',duration:30000},clock,new AbortController().signal).then(value=>{resolved=true;return value;});
  clock.tick(30000);await flush();assert(!resolved);assert(vote.status==='awaiting-choice');vote.choose('accept');assert(await promise==='accept');
});
test('Досрочное завершение фиксирует результат один раз',async()=>{
  const clock=new GameClock(),vote=new LocalVoting();const promise=vote.start({id:'x',duration:30000},clock,new AbortController().signal);
  vote.choose('accept');vote.choose('decline');vote.finish();vote.choose('accept');vote.finish();assert(await promise==='decline');assert(clock.jobs.size===0);
});
test('Пауза останавливает голосование, отмена очищает таймер',async()=>{
  const clock=new GameClock(),vote=new LocalVoting(),controller=new AbortController();
  const promise=vote.start({id:'x',duration:30000},clock,controller.signal);clock.tick(7000);clock.paused=true;clock.tick(30000);assert(vote.remaining===23000);controller.abort();await expectAbort(promise);assert(vote.status==='idle');assert(clock.jobs.size===0);
});
test('Отменённое голосование не меняет новое',async()=>{
  const clock=new GameClock(),vote=new LocalVoting(),controller=new AbortController();
  const old=vote.start({id:'old',duration:30000},clock,controller.signal);controller.abort();await expectAbort(old);
  const fresh=vote.start({id:'new',duration:30000},clock,new AbortController().signal);await flush();assert(vote.status==='active');vote.choose('accept');vote.finish();assert(await fresh==='accept');
});
test('Параллельная группа ждёт все действия перед следующим шагом',async()=>{
  const clock=new GameClock(),events=[];
  const runner=new SceneRunner({x:{id:'x',commands:[{type:'parallel',commands:[{type:'wait',duration:100},{type:'wait',duration:300}]},{type:'end',question:'Финал?'}]}},{sceneChanged(){},error(e){throw e;},async execute(c,s){if(c.type==='wait')await clock.wait(c.duration,s);events.push(c.type);}});
  const done=runner.start('x');clock.tick(100);await flush();assert(events.join()==='wait');clock.tick(200);await done;assert(events.join()==='wait,wait,end');
});
test('Перезапуск не допускает события прежней сцены',async()=>{
  const clock=new GameClock(),events=[];
  const runner=new SceneRunner({old:{id:'old',commands:[{type:'wait',duration:1000},{type:'sound',id:'old'}]},fresh:{id:'fresh',commands:[{type:'sound',id:'fresh'}]}},{sceneChanged(){},error(e){throw e;},async execute(c,s){if(c.type==='wait')await clock.wait(c.duration,s);else events.push(c.id);}});
  const old=runner.start('old');clock.tick(100);await runner.start('fresh');clock.tick(2000);await old;assert(events.join()==='fresh');assert(clock.jobs.size===0);
});
for(const [choice,total] of [['accept',5],['decline',3]])test(`Маршрут на ${total} ключей проходит обе сюжетные развилки`,async()=>{
  const visited=[],commands=[],errors=[];
  const runner=new SceneRunner(scenes,{sceneChanged(scene){visited.push(scene.id);},error(e){errors.push(e);},async execute(c,signal,state){
    commands.push(c);
    if(c.type==='secretDoor'&&c.action==='open')assert(state.keys===total);
    if(c.type==='vote')return choice;
    if(c.resultFlag)return choice==='accept'?'success':'incomplete';
  }});
  await runner.start('scene00',total);assert(!errors.length);
  const expected = choice==='accept'
    ? 'scene00,scene01,scene02,scene03a,scene04,scene05,scene06,scene07,scene08,scene09,scene10a,scene11,scene12,scene12ready,scene13,scene14,scene15'
    : 'scene00,scene01,scene02,scene03b,scene04,scene05,scene06,scene09,scene10b,scene10a,scene11,scene12,scene12draft,scene13,scene14,scene15';
  assert(visited.join()===expected);
  const selected=choice==='accept'?'Ладно, пошли.':'Не, Сонь, давай без меня.';
  assert(commands.filter(c=>c.type==='dialogue'&&c.text.startsWith(selected)).length===1);
  const activities=commands.filter(c=>c.type==='activity').map(c=>`${c.id}:${c.duration}`);
  const route=total===5?'viral-video:90000,snake:60000,ciphers:90000':'viral-video:90000';
  assert(activities.join()===`${route},mission:60000,crystals:60000,city-map:60000`);
  assert(runner.state.keys===total&&runner.state.total===total);
  assert(commands.filter(c=>c.type==='key').slice(-2).map(c=>c.nextStation).join()=== 'Проект: запуск,Секретная дверь');
  assert(commands.find(c=>c.id==='support')?.duration===30000);
  assert(runner.state.flags.invitation===choice&&runner.state.flags.support===choice);
  assert(runner.state.nextStation==='Секретная дверь'&&commands.at(-1).type==='end');
  assert(commands.at(-1).question==='Что делает человека хорошим наставником?');
  assert(scenes.scene15.commands.every((c,i)=>c.type!=='location'&&(c.type!=='fade'||i===scenes.scene15.commands.length-3)));
  if(choice==='decline')assert(commands.find(c=>c.type==='chat').messages.length===6);
});

test('Коллективный сбор считает только стартовый состав и принимает ровно 75%',()=>{
  const eligible={a:true,b:true,c:true,d:true};
  assert(!resourceResult().success);
  assert(!resourceResult({eligible,completed:{a:true,b:true,late:true}}).success);
  const result=resourceResult({eligible,completed:{a:true,b:true,c:true,late:true}});
  assert(result.success&&result.count===3&&result.total===4);
});

test('Платформер позволяет допрыгнуть до всех кристаллов и замораживает ход на паузе',()=>{
  const {requestAnimationFrame,cancelAnimationFrame}=window;
  const root=document.createElement('div');
  let callback, time=0, wins=0, editable=true;
  window.requestAnimationFrame=next=>{callback=next;return 1;};
  window.cancelAnimationFrame=()=>{callback=null;};
  const game=mountCrystals(root,{canEdit:()=>editable,onComplete:()=>wins++});
  const canvas=root.querySelector('canvas');
  const key=(type,code)=>canvas.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}));
  const tick=count=>{for(let i=0;i<count&&callback;i++){const next=callback;callback=null;next(time+=1000/60);}};
  const right=count=>{key('keydown','ArrowRight');tick(count);key('keyup','ArrowRight');};
  const jump=()=>key('keydown','Space');
  const progress=()=>root.querySelector('output').textContent;
  try {
    game.setEditable(true);right(22);
    assert(progress().endsWith('1/5'),progress());
    editable=false;game.setEditable(false);right(45);
    assert(!callback && progress().endsWith('1/5'));
    editable=true;game.setEditable(true);
    jump();right(19);tick(21);
    jump();right(47);tick(15);
    jump();right(42);tick(15);
    right(25);tick(24);
    assert(game.complete&&wins===1&&!callback,progress());
  } finally {
    game.destroy();window.requestAnimationFrame=requestAnimationFrame;window.cancelAnimationFrame=cancelAnimationFrame;
  }
});

test('Змейка обнуляет сбор при столкновении, останавливается на паузе и после третьего предмета',()=>{
  const root=document.createElement('div');
  const {setInterval,clearInterval}=window;
  let step, editable=true;
  window.setInterval=callback=>{step=callback;return 1;};
  window.clearInterval=()=>{step=null;};
  try {
    const game=mountSnake(root,{canEdit:()=>editable});
    const turn=key=>root.querySelector(`[data-direction="Arrow${key}"]`).click();
    const tick=count=>{for(let i=0;i<count;i++)step();};
    const progress=value=>assert(root.querySelector('.snake-progress').textContent.startsWith(`Собрано ${value}/3`));
    game.setEditable(true);turn('Right');tick(2);progress(1);
    editable=false;step();assert(!step);progress(1);
    editable=true;game.setEditable(true);tick(4);progress(0);assert(!step);
    turn('Right');tick(4);turn('Down');tick(6);progress(2);
    turn('Left');tick(5);turn('Up');tick(1);progress(3);
    assert(game.complete&&!step);
    game.destroy();
  } finally {window.setInterval=setInterval;window.clearInterval=clearInterval;}
});

test('Сцена 01: студенты уходят за косяк и возвращаются при перезапуске',async()=>{
  const canvas=document.createElement('canvas');
  canvas.width=960;canvas.height=540;
  canvas.getContext('2d',{willReadFrequently:true});
  const clock=new GameClock(),world=new World(canvas,clock);
  const commands=scenes.scene01.commands;
  const {id,actors}=commands[0],moves=commands.find(c=>c.type==='parallel').commands;
  const frame=(x,w)=>{
    world.drawClassroom();
    return world.ctx.getImageData(x,25,w,320).data;
  };
  world.setLocation(id,{nikita:actors.nikita,sonya:actors.sonya});
  const emptyExit=frame(840,120),outside=frame(894,66);
  for(let run=0;run<2;run++){
    world.setLocation(id,actors);
    for(const m of moves)assert(world.actor(m.actor).x===actors[m.actor].x);
    const done=Promise.all(moves.map(m=>world.move(m.actor,m.path,m.duration)));
    clock.tick(2100);
    assert(frame(840,120).some((v,i)=>v!==emptyExit[i]));
    assert(frame(894,66).every((v,i)=>v===outside[i]));
    clock.tick(700);
    await done;
    assert(frame(840,120).every((v,i)=>v===emptyExit[i]));
  }
});

let failures=0;
for(const {name,fn} of tests){const line=document.createElement('div');try{await fn();line.className='pass';line.textContent=`✓ ${name}`;}catch(error){failures++;line.className='fail';line.textContent=`✗ ${name}: ${error.message}`;console.error(error);}document.getElementById('results').append(line);}
document.documentElement.dataset.testStatus=failures?'failed':'passed';
document.documentElement.dataset.testCount=String(tests.length);
