import { characters, locations } from './resources.js';
import {cityLots, cityPlaces} from './city-map.js';
import {crystalColors} from './crystals.js';

const lerp = (a,b,t) => a+(b-a)*t;
const R = (ctx,color,x,y,w,h) => {ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
function label(ctx,text,x,y,size=12,color='#ebe3d7',align='left') { ctx.fillStyle=color;ctx.font=`bold ${size}px monospace`;ctx.textAlign=align;ctx.fillText(text,Math.round(x),Math.round(y));ctx.textAlign='left'; }

/** Pixel sprite: one shared drawing function for actors and portraits. */
export function drawCharacter(ctx,id,x,y,{pose='idle',direction=1,time=0,scale=2,emotion}={}) {
  const c=characters[id];
  if (!c) throw new Error(`Нет спрайта: ${id}`);
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(scale,scale);
  const walk=pose==='walk'?Math.sin(time/90):0;
  const seated=['sit','phone','computer','seated-tablet'].includes(pose);
  const bodyOffset=seated?3:0;
  R(ctx,'#11182755',-10,-2,20,4);
  // Legs and shoes.
  R(ctx,c.pants,-6,-10+bodyOffset,5,9-bodyOffset+walk*2);
  R(ctx,c.pants,2,-10+bodyOffset,5,9-bodyOffset-walk*2);
  R(ctx,'#e0d7c9',-7,-2+walk*2,6,2);R(ctx,'#e0d7c9',2,-2-walk*2,6,2);
  // Jacket, arms, backpack.
  R(ctx,'#24263f',-8,-20+bodyOffset,16,12);
  R(ctx,c.shirt,-7,-20+bodyOffset,14,12-bodyOffset);
  R(ctx,c.shirt,-10,-19+bodyOffset,3,10-walk*2);R(ctx,c.skin,-10,-10+bodyOffset-walk*2,3,3);
  R(ctx,c.shirt,7,-19+bodyOffset,3,10+walk*2);R(ctx,c.skin,7,-10+bodyOffset+walk*2,3,3);
  R(ctx,'#ffffff25',-6,-19+bodyOffset,3,9);
  R(ctx,'#2d3049',4,-19+bodyOffset,2,11);
  R(ctx,'#e9dfc2',-3,-20+bodyOffset,6,2);
  // Face and hair.
  R(ctx,c.hair,-8,-32+bodyOffset,16,14);R(ctx,c.skin,-6,-28+bodyOffset,13,10);
  R(ctx,'#cb8b74',6,-25+bodyOffset,2,5);R(ctx,c.hair,-8,-32+bodyOffset,16,6);
  R(ctx,c.hair,-8,-27+bodyOffset,3,8);R(ctx,c.hair,-4,-28+bodyOffset,6,3);
  if(['sonya','student2','lera'].includes(id)){R(ctx,c.hair,-9,-28+bodyOffset,3,16);R(ctx,c.hair,7,-26+bodyOffset,3,14);R(ctx,c.accent,-9,-15+bodyOffset,3,3);}
  R(ctx,'#242636',direction<0?-5:0,-24+bodyOffset,2,2);R(ctx,'#242636',direction<0?0:5,-24+bodyOffset,2,2);
  R(ctx,'#b8776f',1,-20+bodyOffset,3,1);
  if(emotion==='happy'||pose==='smile'){R(ctx,'#894e57',0,-21,5,2);R(ctx,'#f5d6bb',1,-21,3,1);}
  if(emotion==='curious')R(ctx,c.hair,3,-27,4,1);
  if(emotion==='shy'){R(ctx,'#cb8b74',-5,-22,3,2);R(ctx,'#cb8b74',5,-22,2,2);}
  if(pose==='phone'){R(ctx,c.skin,6,-13,4,3);R(ctx,'#282d48',7,-18,5,8);R(ctx,'#9ed7d6',8,-17,3,5);}
  if(pose==='pack'){R(ctx,'#3b4057',7,-17,9,14);R(ctx,'#757395',8,-16,7,9);R(ctx,'#d9bd81',11,-12,2,3);}
  if(pose==='wave'){R(ctx,c.shirt,-13,-23,5,10);R(ctx,c.skin,-14,-27+Math.round(Math.sin(time/140)*2),4,5);}
  if(pose==='tablet'||pose==='seated-tablet'){
    R(ctx,'#292e44',4,-17+bodyOffset,12,9);R(ctx,'#9acaca',5,-16+bodyOffset,10,7);
    R(ctx,'#635583',9,-15+bodyOffset,3,4);R(ctx,'#f4c59d',9,-15+bodyOffset,3,2);
  }
  if(pose==='notice'){R(ctx,'#f1c68a',-1,-45,3,7);R(ctx,'#f1c68a',-1,-36,3,3);}
  if(pose==='question')label(ctx,'?',0,-36,13,'#f1c68a','center');
  if(pose==='shrug'){
    R(ctx,c.shirt,-13,-19,4,5);R(ctx,c.shirt,9,-19,4,5);
    R(ctx,c.skin,-14,-21,4,3);R(ctx,c.skin,10,-21,4,3);
  }
  ctx.restore();
}
export function drawPortrait(canvas,id,emotion) {
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
  ctx.clearRect(0,0,96,96);R(ctx,'#e4d0ae',0,0,96,96);R(ctx,'#fff3dd',8,8,80,80);
  R(ctx,characters[id].accent,8,81,80,7);
  drawCharacter(ctx,id,48,147,{scale:4,emotion});
}
export function drawObjects(canvas) {
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
  for(let i=0;i<3;i++){
    R(ctx,'#c7a687',i*90,0,84,82);
    R(ctx,'#fff3dd',i*90+2,2,80,78);
  }
  // Camera.
  R(ctx,'#9baab8',12,25,48,37);R(ctx,'#9baab8',20,17,19,10);R(ctx,'#405b6b',23,34,23,22);R(ctx,'#78c7d0',29,39,12,12);R(ctx,'#9baab8',62,32,10,26);R(ctx,'#9baab8',72,27,4,36);
  // Gamepad.
  R(ctx,'#a89ac7',104,30,56,25);R(ctx,'#a89ac7',99,36,10,28);R(ctx,'#a89ac7',156,36,10,28);R(ctx,'#303044',107,39,18,6);R(ctx,'#303044',113,33,6,18);R(ctx,'#e8bc77',145,34,7,7);R(ctx,'#9cc4b5',153,43,7,7);
  // Folded map.
  R(ctx,'#bdcfa3',194,21,22,44);R(ctx,'#9eaf8e',216,25,22,44);R(ctx,'#d1dfb9',238,20,22,44);R(ctx,'#738877',215,22,3,44);R(ctx,'#738877',237,23,3,44);
  [[200,52],[207,44],[216,37],[224,42],[232,49],[243,49]].forEach(([x,y])=>R(ctx,'#d59261',x,y,5,5));
}

export class World {
  constructor(canvas,clock) {
    this.canvas=canvas;this.ctx=canvas.getContext('2d');this.clock=clock;
    this.time=0;this.frozen=false;this.location='city';this.actors={};this.idlePan=true;
    this.camera={...locations.city.camera};this.reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  setLocation(id,actors={}) {
    if(!locations[id])throw new Error(`Неизвестная локация: ${id}`);
    this.location=id;this.actors=structuredClone(actors);this.camera={...locations[id].camera};this.idlePan=id==='city';this.scenery=null;this.door=null;
    this.canvas.setAttribute('aria-label',locations[id].name);
  }
  actor(id) { if(!this.actors[id])throw new Error(`Персонаж ${id} отсутствует в ${this.location}`); return this.actors[id]; }
  setPose(id,pose) {this.actor(id).pose=pose;}
  face(id,direction) {this.actor(id).direction=direction;}
  setScenery(id) {this.scenery=id;this.sceneryStarted=this.time;}
  prepareDoor(total) {
    this.door={total,active:0,opening:0,keyStarted:0};
    this.describeDoor();
  }
  activateDoorKey() {
    this.door.active++;
    this.door.keyStarted=this.time;
    this.describeDoor();
  }
  describeDoor() {
    const {active,total}=this.door;
    const status=active===total?'Доступ открыт.':'';
    this.canvas.setAttribute('aria-label',`Секретная дверь. Активировано ключей ${active} из ${total}. ${status}`.trim());
  }
  async openDoor(duration,signal) {
    await this.clock.wait(this.reducedMotion?0:duration,signal,p=>{this.door.opening=p*p*(3-2*p);});
  }
  async move(id,path,duration,signal) {
    const actor=this.actor(id);const points=[[actor.x,actor.y],...path];
    const distances=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1]));
    const total=distances.reduce((a,b)=>a+b,0);actor.pose='walk';
    await this.clock.wait(duration,signal,p=>{
      let distance=p*total;let segment=0;
      while(segment<distances.length-1&&distance>distances[segment])distance-=distances[segment++];
      const a=points[segment],b=points[segment+1],t=distances[segment]?distance/distances[segment]:1;
      actor.x=lerp(a[0],b[0],t);actor.y=lerp(a[1],b[1],t);
      if(b[0]!==a[0])actor.direction=Math.sign(b[0]-a[0]);
    });
    actor.pose='idle';
  }
  async pan(command,signal) {
    if(this.idlePan&&!this.reducedMotion)this.camera.x+=Math.sin(this.time/18000)*18;
    this.idlePan=false;
    const start={...this.camera};
    await this.clock.wait(this.reducedMotion?0:command.duration,signal,p=>{
      const t=p*p*(3-2*p);
      for(const key of ['x','y','zoom'])this.camera[key]=lerp(start[key],command[key],t);
    });
  }
  render(delta) {
    if(!this.frozen&&!this.clock.paused)this.time+=delta;
    const ctx=this.ctx;ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,960,540);ctx.save();
    const drift=this.idlePan&&!this.reducedMotion?Math.sin(this.time/18000)*18:0;
    ctx.translate(480,270);ctx.scale(this.camera.zoom,this.camera.zoom);ctx.translate(-this.camera.x-drift,-this.camera.y);
    if(this.location==='city'||this.location==='street')this.drawCity(this.location==='street');
    if(this.location==='classroom')this.drawClassroom();
    if(this.location==='bedroom')this.drawBedroom();
    if(this.location==='hall'||this.location==='media'){
      this.drawCentre(this.location==='media');
      this.drawActors();
    }
    if(this.location==='volunteer'){this.drawVolunteer();this.drawActors();}
    if(this.location==='art'){this.drawArt();this.drawActors();}
    if(this.location==='tech'){this.drawTech();this.drawActors();}
    if(this.location==='projects'){this.drawProject();this.drawActors();}
    if(this.location==='secret-hall'){this.drawSecretHall();this.drawActors();}
    if(this.location==='team-room'){this.drawTeamRoom();this.drawActors();}
    if(this.location==='city'||this.location==='street')this.drawActors();
    ctx.restore();
  }
  drawActors() {
    Object.entries(this.actors).sort((a,b)=>a[1].y-b[1].y).forEach(([id,a])=>drawCharacter(this.ctx,id,a.x,a.y,{...a,time:this.time}));
  }
  building(x,y,w,h,color,rows,cols) {
    const c=this.ctx;
    R(c,'#795a5540',x+12,y+14,w,h);R(c,color,x,y,w,h);
    R(c,'#fff3dd',x-4,y-4,w+8,8);R(c,'#a2715945',x+w-11,y+4,11,h-4);
    for(let i=0;i<rows;i++) R(c,'#fff3dd45',x+2,y+48+i*(h-40)/rows,w-13,2);
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      const xx=x+18+col*(w-30)/cols,yy=y+22+row*(h-40)/rows;
      R(c,'#a57d6a',xx-3,yy-3,23,32);
      R(c,(row+col)%3===0?'#e4ca94':'#b0c9cd',xx,yy,17,24);
      R(c,'#fff3dd',xx+7,yy,3,24);R(c,'#fff3dd',xx,yy+11,17,2);
      R(c,'#f8e6c6',xx-4,yy+25,25,4);R(c,'#92755a50',xx-4,yy+29,25,2);
    }
    R(c,'#b0876d',x+5,y+h-8,w-10,8);
  }
  tree(x,y,scale=1) {
    const c=this.ctx;c.save();c.translate(x,y);c.scale(scale,scale);
    R(c,'#6d624a34',-22,2,57,9);R(c,'#946d50',-4,-35,8,40);
    R(c,'#b18860',-3,-29,3,31);
    const sway=this.reducedMotion?0:Math.round(Math.sin(this.time/1200+x/60));
    c.translate(sway,0);
    R(c,'#5e825b',-27,-55,55,32);R(c,'#6d935e',-35,-49,66,21);
    R(c,'#8ba875',-23,-65,48,28);R(c,'#a2bb79',-16,-71,31,13);
    R(c,'#baca86',-22,-61,18,7);R(c,'#729765',16,-49,18,19);
    for(const [dx,dy] of [[-25,-46],[-9,-57],[9,-42],[19,-53]])R(c,'#e9ad5b',dx,dy,4,4);
    c.restore();
  }
  lamp(x,y) {
    const c=this.ctx;R(c,'#786957',x,y-76,4,78);R(c,'#786957',x-6,y-78,17,4);R(c,'#fff3dd',x-4,y-74,13,9);R(c,'#9b795b',x-6,y-65,17,3);R(c,'#786957',x-3,y,11,5);
  }
  flowerBed(x,y) {
    const c=this.ctx;
    R(c,'#866c50',x,y,69,11);R(c,'#b99568',x,y,69,3);
    for(const [i,dx] of [5,14,25,36,49,59].entries()){
      const top=y-8-i%3*3;
      R(c,'#678b57',x+dx+2,top+3,2,y-top);
      R(c,'#7f9a61',x+dx,top+6,5,2);
      R(c,['#e2a04b','#d98266','#fff3dd'][i%3],x+dx,top,6,4);
    }
  }
  bench(x,y) {
    const c=this.ctx;
    R(c,'#59483d3d',x+1,y+4,58,4);R(c,'#795b48',x+4,y-21,3,26);R(c,'#795b48',x+48,y-21,3,26);
    R(c,'#c99865',x,y-19,54,5);R(c,'#d7ad79',x,y-12,54,4);R(c,'#f0c693',x-1,y-5,58,4);
  }
  bicycle(x,y) {
    const c=this.ctx;
    for(const wheel of [x,x+32]){
      R(c,'#665347',wheel-6,y-3,12,8);R(c,'#665347',wheel-4,y-6,8,14);
      R(c,'#d5c6ab',wheel-3,y-3,6,8);R(c,'#665347',wheel-1,y,2,2);
    }
    c.save();c.strokeStyle='#a95d43';c.lineWidth=2;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+10,y-12);c.lineTo(x+19,y);
    c.lineTo(x,y);c.moveTo(x+10,y-12);c.lineTo(x+27,y-12);c.lineTo(x+19,y);
    c.moveTo(x+32,y);c.lineTo(x+25,y-18);c.stroke();c.restore();
    R(c,'#59483d',x+7,y-14,8,2);R(c,'#59483d',x+25,y-18,7,2);
  }
  drawCity(street) {
    const c=this.ctx,t=this.reducedMotion?0:this.time;
    R(c,'#c4dbe0',-500,-400,1900,1000);
    ['#cfe1dd','#dce9d9','#eee9cf','#f6e5c4'].forEach((col,i)=>R(c,col,-200,58+i*26,1360,26));
    R(c,'#ffe8aca0',731,28,70,62);R(c,'#ffeab9',741,35,50,48);R(c,'#fff3cd',750,42,32,34);
    for(const [x,y,w] of [[36,67,81],[248,36,64],[465,89,101],[900,63,86]]){
      const cx=(x+t/250)%1240-45;
      R(c,'#f9e9ccd9',cx-8,y+12,w+15,9);
      R(c,'#fff3dd',cx,y+4,w,12);R(c,'#fff3dd',cx+14,y,w*.55,9);
    }
    for(let i=0;i<11;i++){
      const x=i*103-40,h=65+(i*37%70);
      R(c,i%2?'#b8bca9':'#c3c4b1',x,210-h,86,h);R(c,'#a8b6a8',x+8,205-h,69,5);
    }
    this.building(-35,110,205,244,'#dba88e',4,5);
    this.building(193,143,155,211,'#e2bc91',3,4);
    this.building(366,105,173,249,'#e8caa0',4,4);
    this.building(805,120,195,234,'#d6a68c',4,5);
    // Glazed doors, a striped awning and a tiled sign mark the youth centre.
    R(c,'#a7836650',570,190,224,175);R(c,'#f0d7b0',552,178,232,178);
    R(c,'#bd8667',545,175,246,12);R(c,'#f8dbaf',548,171,240,6);
    R(c,'#bd8c64',568,198,200,40);R(c,'#fff3dd',572,201,192,32);
    label(c,'Я.МОЛОД',668,225,24,'#59483d','center');
    for(let i=0;i<15;i++)R(c,i%2?'#fff3dd':'#d98266',555+i*15,241,15,17);
    R(c,'#a16e51',555,258,225,3);
    for(const x of [578,708]){
      R(c,'#a97b63',x,269,51,59);R(c,'#a3bac9',x+3,272,45,51);
      R(c,'#d3e2dd',x+7,275,9,38);R(c,'#fff3dd',x+23,272,3,51);R(c,'#fff3dd',x+3,296,45,3);
    }
    R(c,'#886b55',638,263,59,93);R(c,'#9eb7af',643,268,49,76);
    R(c,'#fff3dd',644,269,46,4);R(c,'#8d6a55',666,268,4,80);
    R(c,'#efbe75',670,309,6,3);R(c,'#ddbc96',631,348,73,9);
    R(c,'#e3c7a2',-100,356,1160,22);R(c,'#b39376',-100,378,1160,6);R(c,'#dbc9ae',-100,384,1160,32);
    for(let x=0;x<960;x+=52)R(c,'#b9a58b',x,388,2,24);
    R(c,'#b8aea0',-100,416,1160,124);R(c,'#f0ddbd',-100,416,1160,4);R(c,'#aea798',-100,488,1160,52);
    for(let x=-40;x<1000;x+=100)R(c,'#f2dec0',x,475,48,4);
    for(let i=0;i<7;i++)R(c,'#eadac0',765+i*19,425,10,43);
    this.tree(160,377,.9);this.tree(349,379,.78);this.tree(800,384,1.05);this.tree(925,410,.95);
    this.lamp(551,404);this.lamp(91,404);this.lamp(884,404);
    this.flowerBed(573,372);this.flowerBed(706,372);
    this.bench(417,399);this.bench(829,391);this.bicycle(731,400);
    // Bus stop.
    R(c,'#897560',212,353,4,57);R(c,'#897560',312,353,4,57);R(c,'#789386',201,346,125,9);
    R(c,'#a3bac96a',221,357,84,43);this.bench(229,405);
    const car=(x,y,color,dir)=>{R(c,'#705a4c55',x+3,y+25,85,6);R(c,color,x,y,80,24);R(c,color,x+17,y-11,48,16);R(c,'#b4ced0',x+23,y-8,19,10);R(c,'#b4ced0',x+45,y-8,15,10);R(c,'#59483d',x+12,y+20,14,10);R(c,'#59483d',x+57,y+20,14,10);R(c,'#fff3dd',dir>0?x+74:x+2,y+5,5,6);};
    car(((t/23+280)%1220)-140,438,'#ce8871',1);car(1050-((t/31+600)%1300),508,'#8fa88b',-1);
    if(!street){drawCharacter(c,'student1',((t/80+120)%1100)-70,399,{pose:'walk',scale:1.15,time:t});drawCharacter(c,'student2',900-((t/110)%1100),370,{pose:'walk',direction:-1,scale:1.05,time:t});}
    // Foreground gives the panorama depth.
    R(c,'#8fa88b',-30,531,1020,18);
    for(let x=-25;x<1000;x+=13)R(c,x%3?'#aab884':'#7a986a',x,524+x%8,5,11);
  }
  floor(x,y,w,h,color) {
    const c=this.ctx;R(c,color,x,y,w,h);
    for(let yy=y;yy<y+h;yy+=34){R(c,'#8d5f4830',x,yy,w,2);for(let xx=x+(Math.floor(yy/34)%2)*45;xx<x+w;xx+=90){R(c,'#8d5f481b',xx,yy,2,34);R(c,'#fff3dd50',xx+8,yy+9,45,2);}}
  }
  plant(x,y) {const c=this.ctx;R(c,'#745c4733',x-14,y,38,7);R(c,'#ae7b6b',x-10,y-17,24,22);R(c,'#d0977b',x-14,y-20,32,8);R(c,'#62815a',x-3,y-53,6,34);R(c,'#83a46a',x-18,y-46,18,9);R(c,'#83a46a',x+1,y-54,19,9);R(c,'#698a59',x+1,y-36,18,8);}
  drawCentre(studio) {
    const c=this.ctx;
    R(c,'#e6d2b7',-500,-400,2000,1300);
    this.floor(32,121,896,420,studio?'#d6bda1':'#ddc29f');
    R(c,studio?'#c3d0c6':'#efd8ae',32,24,896,98);
    R(c,'#fff3dd',32,24,896,8);
    R(c,'#b58c69',32,111,896,13);
    label(c,studio?'МЕДИАЛАБ':'Я.МОЛОД',480,79,27,'#59483d','center');
    const posters=studio?['СЪЁМКА','МОНТАЖ','ПРЕМЬЕРА']:['Я','ПРОЕКТЫ','СОБЫТИЯ'];
    for(const [i,title] of posters.entries()){
      const x=[142,245,738][i];
      R(c,'#927056',x,43,85,59);R(c,['#ad91ca','#98b4bc','#c49e88'][i],x+4,47,77,51);
      R(c,'#ffffff38',x+9,53,67,18);label(c,title,x+43,88,11,'#59483d','center');
    }
    this.plant(92,155);this.plant(872,158);
    if(!studio){
      R(c,'#916e55',506,136,260,72);R(c,'#e7b888',511,131,250,58);R(c,'#ffe6b8',511,131,250,5);
      R(c,'#e0bd90',538,151,10,9);R(c,'#e0bd90',733,151,10,9);
      label(c,'СТАРТ КВЕСТА',636,167,15,'#59483d','center');
      R(c,'#ac805f',415,422,151,100);R(c,'#d39b87',429,430,123,95);
      R(c,'#997858',41,319,113,18);R(c,'#dfbc8f',41,312,113,12);
      return;
    }
    for(const x of [289,427,565]){
      R(c,'#2e354c',x,181,118,18);R(c,'#b198a2',x,171,118,12);
      R(c,'#232b44',x+20,126,77,47);R(c,'#638396',x+24,130,69,37);
      for(let j=0;j<3;j++)R(c,['#ceb0d9','#84b5bb','#efd1a7'][j],x+29+j*19,150,17,5);
    }
    R(c,'#899da9',719,166,119,108);R(c,'#a6b6bc',729,173,99,94);
    R(c,'#31384f',715,157,126,8);
    for(const x of [737,818]){
      R(c,'#3c4256',x,250,4,40);R(c,'#3c4256',x-9,287,22,4);
      R(c,'#e6c698',x-5,241,14,10);
    }
    R(c,'#2d3349',669,298,25,15);R(c,'#a69ab4',688,301,10,9);
    R(c,'#363c55',679,313,4,26);R(c,'#363c55',671,335,20,4);
  }
  desk(x,y) {const c=this.ctx;R(c,'#9167463a',x+8,y+26,120,33);R(c,'#9d7057',x+7,y+21,7,33);R(c,'#9d7057',x+103,y+21,7,33);R(c,'#a77e68',x,y,120,38);R(c,'#d5b28b',x,y,120,29);R(c,'#e2c29b',x,y,120,4);R(c,'#f1e6d0',x+13,y+9,29,17);R(c,'#84999c',x+16,y+12,23,2);R(c,'#c4a5ad',x+71,y+8,29,19);R(c,'#80677d',x+71,y+8,4,19);}
  room(wall,floor,width=896) {
    const c=this.ctx;
    R(c,'#e4cfb2',-420,-420,width+870,1360);
    this.floor(32,172,width,442,floor);
    R(c,wall,32,25,width,147);
    R(c,'#ffffff24',32,25,width,8);
    R(c,'#a77b5966',32,161,width,13);
    R(c,'#ffffff0f',32,177,width,9);
  }
  drawSecretHall() {
    const c=this.ctx;
    const {total=0,active=0,opening=0,keyStarted=0}=this.door||{};
    const finished=total>0&&active===total;
    R(c,'#e5d0b1',0,0,960,540);
    this.floor(32,282,896,258,'#dbc19f');
    R(c,'#ead8ba',32,24,896,264);
    R(c,'#fff3dd',32,24,896,8);
    for(let x=140;x<928;x+=112)R(c,'#ccad88',x,32,2,246);
    for(let y=78;y<278;y+=50)R(c,'#ccad88',32,y,896,2);
    R(c,'#ae8b68',32,275,896,12);
    for(const x of [286,658]){
      R(c,'#b3948933',x-18,166,80,62);
      R(c,'#88684c',x,148,44,28);
      R(c,'#cba580',x+5,152,34,12);
    }
    this.plant(250,306);this.plant(704,306);

    R(c,'#7d604b',389,148,182,158);
    R(c,'#a78b66',396,154,168,149);
    const light=c.createLinearGradient(0,289,0,435);
    light.addColorStop(0,'#ffce7baa');light.addColorStop(1,'#ffce7b00');
    c.save();c.globalAlpha=opening;c.fillStyle=light;
    c.beginPath();c.moveTo(480-77*opening,292);c.lineTo(480+77*opening,292);
    c.lineTo(641,435);c.lineTo(319,435);c.closePath();c.fill();c.restore();
    R(c,'#9c7354',403,162,154,134);
    R(c,'#d8a375',408,167,144,127);
    R(c,'#f9cd8d',430,184,100,103);
    R(c,'#ffe6ad',445,197,70,90);

    c.save();c.beginPath();c.rect(403,162,154,134);c.clip();
    const slide=77*opening;
    for(const [x,handle] of [[403-slide,60],[480+slide,10]]){
      R(c,'#6a574a',x,162,77,134);
      R(c,'#8f7455',x+4,168,69,113);
      R(c,'#ad8c60',x+8,171,61,3);
      R(c,'#d9b479',x+handle,224,7,16);
    }
    c.restore();
    R(c,finished?'#e8bb78':'#9b795b',396,296,168,6);

    label(c,finished?'ДОСТУП ОТКРЫТ':'СЕКРЕТНАЯ ДВЕРЬ',480,86,18,finished?'#80511f':'#59483d','center');
    for(let i=0;i<total;i++){
      const x=480+(i-(total-1)/2)*36,y=103,activated=i<active;
      R(c,activated?'#e5b574':'#bc9878',x-14,y,28,29);
      R(c,activated?'#674f42':'#f2dfbd',x-12,y+2,24,25);
      if(activated){
        const offset=i===active-1&&!this.reducedMotion?Math.max(0,1-(this.time-keyStarted)/210)*18:0;
        const ky=y+7-offset;
        R(c,'#ffd38a',x-8,ky,10,10);
        R(c,'#674f42',x-5,ky+3,4,4);
        R(c,'#ffd38a',x+1,ky+7,3,3);
        R(c,'#ffd38a',x+3,ky+9,8,3);
        R(c,'#ffd38a',x+8,ky+12,3,3);
      }else{
        R(c,'#90715a',x-2,y+10,4,9);
        R(c,'#90715a',x-4,y+12,8,5);
      }
    }
  }
  drawTeamRoom() {
    const c=this.ctx;
    this.room('#e8cdb5','#d6b394');
    R(c,'#9b735c',550,58,268,149);
    R(c,'#cf9685',559,66,250,133);
    for(let x=566;x<809;x+=22)R(c,'#b47a6b',x,66,6,130);
    R(c,'#c99476',577,81,213,115);
    for(const x of [594,768]){
      R(c,'#684e3e',x-9,69,22,10);
      R(c,'#ffe2ad3b',x-16,79,36,91);
      R(c,'#ddbf91',x-6,78,16,4);
    }
    R(c,'#946c54',535,189,296,58);
    this.floor(539,189,288,39,'#9b766d');
    R(c,'#b58e77',539,225,288,4);
    R(c,'#735765',618,233,124,8);
    R(c,'#966e71',618,241,124,7);
    R(c,'#423a51',665,155,5,52);R(c,'#423a51',650,204,33,4);
    R(c,'#272638',660,152,19,7);R(c,'#b29da9',675,152,6,7);

    R(c,'#453d54',251,81,67,210);
    R(c,'#c9a17c',257,88,55,196);
    R(c,'#867082',262,93,45,186);
    R(c,'#d9ba8d',298,179,5,17);
    this.plant(181,198);this.plant(853,258);
    R(c,'#b68968',332,297,299,91);
    R(c,'#d39e86',337,302,289,81);
    for(const y of [309,373])R(c,'#ebc4a0',351,y,261,3);
    this.sofa(330,196,'#8fa596','#a9bca5');
    this.sofa(92,272,'#bd8775','#dba896');
    this.sofa(712,318,'#6c8d86','#90aaa0');
    this.desk(107,370);
  }
  sofa(x,y,base,seat) {
    const c=this.ctx;
    R(c,'#78594145',x-7,y+17,161,54);
    R(c,'#876b56',x+2,y+23,141,44);
    R(c,base,x,y,145,50);
    R(c,seat,x+7,y+7,131,21);
    for(const dx of [13,53,93]) R(c,seat,x+dx,y+34,37,17);
    R(c,'#fff4dd36',x+32,y+11,23,14);
    R(c,base,x,y+25,10,35);R(c,base,x+135,y+25,10,35);
    R(c,'#876b56',x+14,y+20,117,3);
  }
  box(x,y,w,h,taped=false) {
    const c=this.ctx;
    R(c,'#503e4688',x+4,y+8,w+2,h);
    R(c,'#9f7359',x,y,w,h);
    R(c,'#c39770',x,y,w,h-6);
    R(c,'#dfb787',x,y,w,5);
    R(c,taped?'#edd1a1':'#b17f5c',x+w*.45,y,w*.12,h*.58);
    if(taped)R(c,'#eaddc3',x+7,y+h-13,14,8);
  }
  drawVolunteer() {
    const c=this.ctx;
    this.room('#e8d4a9','#cdc0a0');
    label(c,'ВОЛОНТЁРСКИЙ ШТАБ',392,67,21,'#59483d','center');
    for(let i=0;i<3;i++){
      const x=255+i*72;
      R(c,'#554557',x,84,62,65);R(c,'#e8d2b6',x+3,87,56,59);
      R(c,['#99b6a8','#c3a6aa','#9ca9bc'][i],x+8,92,46,40);
      const fur=['#a37658','#637489','#ad8783'][i];
      R(c,fur,x+17,101,10,i===0?22:10);R(c,fur,x+37,101,9,i===0?22:10);
      R(c,fur,x+23,106,17,19);R(c,'#2f2936',x+26,111,2,3);R(c,'#2f2936',x+34,111,2,3);
      R(c,'#ead2be',x+28,116,8,6);R(c,'#423345',x+30,116,4,2);
      R(c,'#a7847b',x+12,137,37,2);
    }
    for(const x of [70,650]){
      R(c,'#a17958',x,73,171,135);R(c,'#b48e69',x+7,79,157,127);
      for(const y of [121,163,205])R(c,'#886649',x,y,171,7);
      this.box(x+13,92,45,28,true);this.box(x+106,132,49,30);
      for(const offset of [21,54]) {
        R(c,'#b6a588',x+offset,173,27,28);R(c,'#cbb89b',x+offset+2,170,23,5);
        R(c,'#7f8f89',x+offset+6,183,14,9);
      }
    }
    label(c,'СКЛАД',735,61,16,'#59483d','center');
    R(c,'#8a6c58',859,77,53,119);R(c,'#be9979',864,82,43,111);R(c,'#dcaf83',870,138,5,7);
    this.desk(468,151);
    this.box(510,143,45,24);
    this.box(701,243,55,44,this.scenery==='dispatch-ready');this.box(756,225,53,39,true);
    if(this.scenery==='dispatch-ready')this.box(662,247,39,33,true);
    this.plant(93,263);
  }
  drawArt() {
    const c=this.ctx;
    this.room('#e9cbb6','#d4b8a0');
    label(c,'ТВОРЧЕСКАЯ МАСТЕРСКАЯ',480,65,20,'#59483d','center');
    for(const [i,x] of [275,379,493].entries()){
      R(c,'#a2785f',x,80,89,70);
      R(c,'#e9d8bd',x+4,84,81,62);
      R(c,'#9f939f',x+12,94,15,15);R(c,'#9f939f',x+29,102,11,14);R(c,'#a99ba9',x+12,123,65,3);
      label(c,['ЭСКИЗ','АФИША','ФОТОЗОНА'][i],x+45,139,9,'#51445e','center');
      if(this.scenery==='festival-ready'){
        const progress=(this.time-this.sceneryStarted-i*170)/400;
        c.save();
        c.globalAlpha=this.reducedMotion?1:Math.max(0,Math.min(1,progress));
        R(c,['#dfb088','#9dbbb2','#c9a8d8'][i],x+4,84,81,62);
        R(c,'#f3e4c7',x+12,94,15,15);R(c,'#635175',x+29,102,11,14);R(c,'#f7e5ce',x+12,123,65,3);
        label(c,['ТВОРЧЕСТВО','ФЕСТИВАЛЬ','ВМЕСТЕ'][i],x+45,139,9,'#51445e','center');
        c.restore();
      }
    }
    for(const [i,x] of [96,194].entries()){
      R(c,'#996e53',x+8,154,6,73);R(c,'#996e53',x+57,154,6,73);
      R(c,'#bc977c',x+2,159,71,5);
      R(c,'#e6d6d3',x,103,70,55);
      R(c,'#a689b3',x+11,119,16,16);R(c,'#87aca6',x+23,123,16,15);
      if(i)R(c,'#e4ae8f',x+36,115,12,24);
    }
    this.desk(518,181);this.desk(697,185);
    this.monitor(714,146,'design');
    for(const [i,color] of ['#a38fcc','#efa387','#87b7ad','#d7bd79'].entries()){
      R(c,'#5b4f62',561+i*10,188,8,15);
      R(c,color,562+i*10,184,6,9);
    }
    R(c,'#99755c',855,86,52,118);R(c,'#b9a2a4',861,92,40,112);
    this.plant(821,249);
  }
  monitor(x,y,kind) {
    const c=this.ctx;
    R(c,'#665748',x+24,y+35,8,7);R(c,'#665748',x+14,y+41,29,4);
    R(c,'#665748',x,y,58,37);R(c,kind==='error'?'#f0c3ab':kind==='ready'?'#9fb792':'#a3bac9',x+4,y+4,50,29);
    if(kind==='error'){
      label(c,'404',x+29,y+25,18,'#753f39','center');return;
    }
    if(kind==='ready'){
      label(c,'СВЯЗЬ',x+29,y+23,12,'#30503a','center');return;
    }
    R(c,'#98bac1',x+8,y+8,42,3);R(c,'#c59bbd',x+9,y+26,23,3);
    R(c,kind==='design'?'#baa1d2':'#a2cfb0',x+34,y+14,12,13);R(c,'#e1b482',x+31,y+19,8,7);
  }
  drawTech() {
    const c=this.ctx;
    this.room('#d8dcc7','#d7c2a2',1260);
    label(c,'ТЕХНОЛОГИЧЕСКАЯ МАСТЕРСКАЯ',476,70,22,'#59483d','center');
    const system=this.scenery==='system-error'?'error':this.scenery==='system-ready'?'ready':'prototype';
    for(const x of [110,511,675]){
      this.desk(x,137);
      this.monitor(x+9,98,x===511?system:'prototype');
      R(c,'#292e43',x+79,148,26,13);R(c,'#7096a3',x+82,150,20,8);
    }
    if(system==='error'&&(this.reducedMotion||this.time%1600<960)){
      R(c,'#7d2c46',538,75,21,19);R(c,'#e7818a',542,73,13,2);
      label(c,'!',548,90,17,'#ffe8c8','center');
    }
    this.desk(253,165);
    R(c,'#8b735e',271,96,76,77);R(c,'#a3bac9',278,102,62,63);
    R(c,'#836c5b',284,109,50,47);R(c,'#acc1d3',287,118,44,3);
    R(c,'#af91d0',303,138,14,13);R(c,'#535275',292,153,34,4);
    label(c,'3D',309,96,11,'#59483d','center');
    R(c,'#8d715e',869,84,55,139);R(c,'#a6b6ad',876,91,41,132);
    R(c,'#475068',929,176,17,21);
    label(c,'ЗОНА ОТДЫХА',1100,114,15,'#59483d','center');
    R(c,'#9b846c',991,206,243,107);R(c,'#bdad91',998,214,230,91);
    R(c,'#835f57',993,182,166,70);R(c,'#b08d89',1001,185,150,36);
    R(c,'#cf9b89',998,218,155,26);R(c,'#92695c',991,208,13,40);R(c,'#92695c',1150,208,13,40);
    R(c,'#aa7e71',1049,218,2,24);R(c,'#aa7e71',1098,218,2,24);
    R(c,'#323448',1105,228,23,10);R(c,'#53708d',1107,229,18,7);
    this.plant(1192,235);
  }
  drawProject() {
    const c=this.ctx;
    this.room('#ead7ad','#d4b79a');
    R(c,'#8d6a53',58,93,58,82);R(c,'#c9a898',63,99,48,75);R(c,'#efd0a2',96,139,5,4);
    for(const x of [143,210,754,821]){
      R(c,'#9d7c61',x,55,58,68);R(c,'#e5cbb9',x+4,59,50,60);
      R(c,'#8e90af',x+8,63,42,38);R(c,'#778b83',x+8,87,42,14);
      R(c,'#ddbe88',x+13,78,9,13);R(c,'#bb96b2',x+28,72,16,19);
      R(c,'#af8e8c',x+12,110,34,2);
    }
    for(const [side,x] of [139,742].entries()){
      R(c,'#9d7c61',x,137,110,56);R(c,'#b39693',x+4,141,102,48);
      for(let i=0;i<6;i++){
        const dx=x+10+i*15,dy=147+(i%2)*16;
        R(c,['#edd19d','#a9cdc5','#d9b1ca'][(i+side)%3],dx,dy,11,13);
        R(c,'#806c75',dx+2,dy+3,6,1);
      }
    }
    this.desk(136,225);this.desk(735,230);this.desk(701,378);
    this.plant(876,218);this.plant(118,300);
    R(c,'#9b795b',259,39,442,180);R(c,'#e9d8b8',265,45,430,168);
    if(this.scenery?.startsWith('project-'))this.drawProjectScreen();
    else label(c,'ПРОЕКТНАЯ МАСТЕРСКАЯ',480,125,23,'#59483d','center');
    // The table holds a physical model of the same city.
    R(c,'#4b435b',403,295,153,62);R(c,'#b18575',403,286,153,57);
    R(c,'#d5aa88',403,280,153,55);R(c,'#7e9c87',418,287,122,40);
    R(c,'#bfae99',418,305,122,5);R(c,'#bfae99',470,287,6,40);
    for(const [x,y,h] of [[425,289,12],[451,311,13],[483,289,16],[525,311,10]]){
      R(c,'#5b5669',x,y-h,12,h+6);R(c,'#b6b1ca',x,y-h,10,h);R(c,'#eee0c5',x+2,y-h+3,4,4);
    }
  }
  drawProjectScreen() {
    const c=this.ctx;
    const live=this.scenery==='project-city';
    const resources=this.scenery==='project-resources';
    const time=this.reducedMotion?2000:this.time-this.sceneryStarted;
    label(c,live?'ГОРОД ВОЗМОЖНОСТЕЙ':'КАРТА ГОРОДА',480,64,13,'#59483d','center');
    R(c,live?'#c2ad94':'#c8af93',279,76,402,130);
    for(let i=0;i<9;i++){
      const x=279+(i%3)*136,y=76+Math.floor(i/3)*45;
      const index=cityLots.indexOf(i),place=cityPlaces[index];
      const colored=live&&(!place||time>index*265);
      R(c,colored?'#8fa88b':'#cec3aa',x,y,130,39);
      R(c,colored?'#6c8c64':'#aca486',x+10,y+8,10,10);
      R(c,colored?'#6c8c64':'#aca486',x+112,y+22,9,11);
      if(colored&&place){
        R(c,place.color,x+13,y+17,32,17);
        R(c,'#362f4a',x+10,y+14,38,5);
        R(c,'#fff0c4',x+18,y+22,6,5);R(c,'#fff0c4',x+34,y+22,6,5);
        label(c,place.icon,x+29,y+12,12,place.color,'center');
        label(c,place.short,x+86,y+28,10,'#352c26','center');
      }else{
        R(c,'#a99d8d',x+28,y+13,20,15);R(c,'#ead9bb',x+25,y+11,26,4);
        R(c,'#ad9c84',x+82,y+20,18,12);
        if(place&&this.scenery!=='project-prototype'&&(!resources||time>=index*150+460)){
          label(c,'+',x+65,y+26,17,'#59483d','center');
        }
      }
      if(resources&&place){
        const delta=Math.max(0,Math.min(1,(time-index*150)/460));
        const gemX=318+index*16;
        if(delta<1)label(c,'◆',lerp(gemX,x+65,delta),lerp(64,y+26,delta),13,crystalColors[index],'center');
        else label(c,'◆',gemX,64,10,crystalColors[index],'center');
      }
    }
    if(live&&time>650){
      const offset=this.reducedMotion?17:this.time/20;
      for(const [i,id] of ['nikita','sonya','egor','lera'].entries()){
        drawCharacter(c,id,287+(offset+i*103)%385,121+(i%2)*45,{scale:.28,pose:'walk',time:this.reducedMotion?0:this.time});
      }
    }
  }
  drawClassroom() {
    const c=this.ctx;R(c,'#e6d2b7',-400,-400,1760,1300);
    this.floor(60,112,840,428,'#dbbd9b');R(c,'#eedcb7',60,25,840,87);R(c,'#fff3dd',60,25,840,9);R(c,'#b18c6f',60,105,840,9);R(c,'#a06e5133',60,114,840,13);
    // Left windows and afternoon light falling onto the floor.
    R(c,'#ae8a6b',60,25,20,515);
    for(let y=139;y<420;y+=128){R(c,'#a37f64',58,y,27,92);R(c,'#bfd6db',61,y+5,21,80);R(c,'#d5d3c5',61,y+43,22,5);R(c,'#fff3cf65',85,y+8,150,68);R(c,'#fff3cf35',235,y+8,70,68);R(c,'#c6bdc2',55,y+89,34,7);}
    // Board, clock, noticeboard and door.
    R(c,'#6b5862',315,39,286,58);R(c,'#3b5b58',321,43,274,47);R(c,'#81998a',346,56,70,2);R(c,'#81998a',346,64,47,2);label(c,'До завтра!',484,76,15,'#cbd2b4','center');R(c,'#c1af91',316,94,285,6);
    R(c,'#e6ddd1',655,42,32,32);R(c,'#696071',668,48,3,12);R(c,'#696071',668,58,10,3);
    R(c,'#6e5868',120,42,130,52);R(c,'#bb9a82',126,47,118,41);R(c,'#d8d2bb',138,53,28,29);R(c,'#b3b8c3',173,51,27,24);R(c,'#ce9e97',208,54,25,28);
    R(c,'#34394d',838,33,62,81);R(c,'#ad8990',844,39,50,67);R(c,'#d8b0a0',850,46,37,45);R(c,'#f2d49c',884,84,4,8);
    this.plant(802,113);this.plant(115,470);
    // Desks and characters share depth order.
    const objects=[];
    for(const y of [162,278,405])for(const x of [225,465,705]){
      objects.push({y:y-12,draw:()=>{R(c,'#a67f66',x+40,y-15,43,20);R(c,'#b99c7e',x+43,y-20,37,13);}});
      objects.push({y:y+19,draw:()=>this.desk(x,y)});
    }
    for(const [id,a] of Object.entries(this.actors))objects.push({y:a.y,draw:()=>drawCharacter(c,id,a.x,a.y,{...a,time:this.time})});
    objects.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());
    R(c,'#d5b999',40,25,20,515);R(c,'#d5b999',900,25,20,515);
  }
  drawBedroom() {
    const c=this.ctx;R(c,'#dfc5aa',-400,-400,1760,1300);this.floor(120,135,720,405,'#d8b899');
    R(c,'#e8c7ae',120,30,720,105);R(c,'#f5d9bb',120,30,720,8);R(c,'#ad846f',120,128,720,9);
    // Window, curtains and dusk.
    R(c,'#9b7363',194,47,147,75);R(c,'#ddbeb2',201,53,132,62);R(c,'#f4ccaa',201,83,132,32);R(c,'#9d8f85',203,91,27,24);R(c,'#af9887',239,80,35,35);R(c,'#a18880',285,88,43,27);R(c,'#e3c397',214,98,5,8);R(c,'#b8a7bd',264,53,5,62);R(c,'#c49683',179,42,20,90);R(c,'#c49683',335,42,20,90);
    // Bed.
    R(c,'#89634d44',161,224,178,237);R(c,'#ae856c',150,210,170,233);R(c,'#e0d2c9',159,218,153,213);R(c,'#caa8a6',159,275,153,156);R(c,'#b18f91',159,400,153,31);R(c,'#cbbbd4',166,282,137,9);R(c,'#f2e5d4',176,228,112,40);R(c,'#dacdbe',176,260,112,8);
    // Rug.
    R(c,'#aa7668',360,288,329,164);R(c,'#e4b59c',369,297,311,146);R(c,'#c48f7c',376,304,297,132);
    for(let x=384;x<670;x+=35)R(c,'#e4b59c',x,313,3,114);
    // Desk / screen.
    R(c,'#9b735f',450,179,230,64);R(c,'#b69788',442,165,245,47);R(c,'#d1b49b',442,165,245,6);R(c,'#34364d',502,115,107,65);R(c,'#212c47',508,121,95,51);R(c,'#4e5269',548,179,18,10);R(c,'#4e5269',533,186,48,5);
    const active=['computer','phone'].includes(this.actors.nikita?.pose);
    if(active){R(c,'#5d548a',510,123,91,47);label(c,'NEW GAME',555,139,8,'#e9d7ee','center');R(c,'#c4b1f2',529,148,53,5);R(c,'#9885b9',535,158,41,3);R(c,'#ad9fe617',467,170,174,74);}
    R(c,'#43465f',522,196,72,10);for(let x=526;x<590;x+=7)R(c,'#8d8ba8',x,198,4,5);R(c,'#d6bea6',648,181,16,19);R(c,'#6d5d60',651,183,10,4);
    R(c,'#48435e',529,231,65,26);R(c,'#8a7a9e',533,233,57,30);R(c,'#4b455f',541,263,6,24);R(c,'#4b455f',579,263,6,24);
    // Bookshelf and wall poster.
    R(c,'#9a735c',738,73,75,174);for(let y=88;y<230;y+=48){R(c,'#ba9c85',744,y+33,63,6);for(let i=0;i<5;i++)R(c,['#a78b9c','#afab95','#8d99af','#c39b7e','#8a7b9f'][i],747+i*11,y+(i%2)*6,8,33-(i%2)*6);}
    R(c,'#332e4b',650,45,56,64);R(c,'#9880bd',655,50,46,54);R(c,'#ead2a7',669,60,18,18);R(c,'#57517f',660,82,36,16);
    this.plant(394,185);R(c,'#34394d',817,336,23,114);R(c,'#bc9897',823,344,17,98);
    this.drawActors();R(c,'#c2a086',100,30,20,510);R(c,'#c2a086',840,30,20,510);
  }
}
