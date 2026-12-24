// Pantallas, teclado y bucle. Todo se maneja con D F J K; Esc pausa
(()=>{
 const $=document.getElementById('cv'),q=new URLSearchParams(location.search),KEYS=['KeyD','KeyF','KeyJ','KeyK'];
 let save={easy:false,calm:matchMedia('(prefers-reduced-motion: reduce)').matches,judge:0,volume:.8,floor:0,seen:[0],best:0,runs:[]};
 try{Object.assign(save,JSON.parse(localStorage.getItem('mazmorra-corrupta')||'{}'));}catch(e){}
 const store=()=>{if(q.has('captura'))return;try{localStorage.setItem('mazmorra-corrupta',JSON.stringify(save));}catch(e){}};
 const FEATURE=['horn','jump','split'];
 const dice=()=>+q.get('semilla')||1+Math.floor(Math.random()*1e5);let mode='menu',G=null,seed=dice(),res=null,over=0,loading=false,bot=q.has('bot')?+q.get('bot')||.95:0,plan=new Map(),roll=Math.random;
  // Partida entera: sala 1, sala 2 y El Tragón. La vida, el combo y las cargas pasan de una a otra
 const RUN=!!RENDER.rooms,BOSS=2;let stage=0,run=null;
 const TEAM=()=>{const t=RULES.TEAM.slice();for(const c of(q.get('equipo')||'').split(',')){const[id,rar]=c.split(':'),h=RULES.HEROES[id];if(h)t[h.l]={id,rar:+rar||0};}return t;};let bag=null;
 const cast=()=>{const v=(q.get('invitado')||'').split(',').filter(k=>RULES.GUESTS.includes(k)),g=RULES.guests(seed);return v.length?[v[0],v[1]||v[0]]:g;};
 const make=(st,o)=>{if(RENDER.guests)o.guests=RULES.guestsFor(st,cast());if(RENDER.heroes)o.team=run.team;if(RENDER.perks)o.perks=run.perks;const room=RUN&&st<BOSS?st:-1;return RULES.createGame({...o,onsets:room<0?ONSETS:ONSETS_ROOMS[room],slot:room<0&&RENDER.slot,room,known:RUN&&room<0});};
 // Partida nueva: primero una reliquia, con la canción de fondo. Con ?reliquia=bowl:1,echo se empieza con esas y sin elegir
 const PERKS=()=>{const o={};for(const c of(q.get('reliquia')||'').split(',')){const[id,rar]=c.split(':');if(RULES.PERKS[id])o[id]=Math.min(2,+rar||0);}return o;};
 const relic=(step,next,carry={})=>({perk:true,cards:RULES.perkCards(seed,step,run.perks),perks:run.perks,team:run.team,stage:next-1,next,carry,age:0,pick:-1,out:0});
 function begin(st=0){
  if(!RENDER.perks)return start(0,seed,st);if(loading)return;run={hits:0,perfects:0,best:0,team:TEAM(),perks:PERKS()};
  if(q.has('reliquia'))return start(0,seed,st);
  loading=true;AUDIO.state.volume=save.volume;AUDIO.init(st<BOSS?st:-1).then(()=>{loading=false;RENDER.reset(save.calm);bag=relic(0,st);mode='loot';AUDIO.loop();},()=>{loading=false;mode='menu';});
 }
 RENDER.init($);RENDER.reset(save.calm);
 function start(floor,sd,st=0,carry={}){
  if(loading)return;loading=true;
  AUDIO.state.judge=save.judge||0;AUDIO.state.volume=save.volume;
  AUDIO.init(RUN&&st<BOSS?st:-1).then(()=>{loading=false;if(RUN)floor=0;save.floor=floor;seed=sd;stage=st;if(!RENDER.perks&&(!st||!run||(q.has('sala')&&st===q.get('sala')-1&&mode!=='loot')))run={hits:0,perfects:0,best:0,team:TEAM()};G=make(st,{seed,floor,easy:save.easy,...carry});RENDER.reset(save.calm,st>0);plan.clear();res=null;over=0;AUDIO.play();mode='play';},()=>{loading=false;mode='menu';});
 }
 const tally=()=>{run.hits+=G.hits;run.perfects+=G.perfects;run.best=Math.max(run.best,G.best);};
 // Cruzar la puerta: se recupera algo de vida y empieza la siguiente sala
 function next(){tally();save.runs.push({stage,why:'won',hp:Math.round(G.hp),easy:G.easy,misses:G.misses,fasts:G.fasts,empties:G.empties});store();
  const carry={hp:Math.min(G.maxHp,G.hp+RULES.HEAL),combo:G.combo,best:G.best,charge:G.charge};
  if(!RENDER.heroes)return start(0,seed,stage+1,carry);
  bag={cards:RULES.loot(seed,stage,run.team),team:run.team,stage,carry,guest:stage?null:cast()[1],age:0,pick:-1,out:0};mode='loot';AUDIO.loop();}
 // Botín: D, F y J eligen carta; K lo deja pasar
 function choose(l){if(bag.pick>=0||bag.age<.6)return;bag.pick=l;const c=bag.cards[l];
  if(bag.perk){if(c)run.perks={...run.perks,[c.id]:c.rar};AUDIO.fx.pick(c||{rar:0});save.runs.push({stage:bag.stage,why:'relic',took:c?c.id+c.rar:'nada',from:bag.cards.map(q=>q.id+q.rar).join(' ')});return store();}
  bag.was=bag.team;if(c){run.team=run.team.slice();run.team[c.l]={id:c.id,rar:c.rar};if(c.swap)bag.carry.charge[c.l]=0;bag.team=run.team;}AUDIO.fx.pick(c||{rar:0});save.runs.push({stage,why:'loot',took:c?c.id+c.rar:'nada',from:bag.cards.map(q=>q.id+q.rar).join(' ')});store();}
 function finish(){
  if(!run)run={hits:0,perfects:0,best:0};if(RUN)return finishRun();
  const pct=Math.round((1-G.boss/G.maxBoss)*100),sorted=G.errors.slice().sort((a,b)=>a-b),med=sorted.length>25?Math.round(sorted[sorted.length>>1]*1000):0;
  const next=(G.floor+1)%3,fresh=!save.seen.includes(next);if(fresh)save.seen.push(next);
  save.runs.push({why:G.over,pct,floor:G.floor,easy:G.easy,s:Math.round((G.beat+4)*60/RULES.BPM),hits:G.hits,misses:G.misses,empties:G.empties,best:G.best,med});save.runs=save.runs.slice(-60);
  res={why:G.over,floor:G.floor,left:G.boss/G.maxBoss,missing:RULES.missing(G),best:G.best,perfect:G.hits?Math.round(G.perfects/G.hits*100):0,record:pct>save.best,bestPct:Math.max(pct,save.best),next,fresh,feature:FEATURE[next],age:0,offerEasy:G.over==='dead'&&!G.easy&&pct<50};
  save.best=Math.max(save.best,pct);save.judge=Math.round(AUDIO.state.judge);store();AUDIO.stop();mode='result';
 }
 // Avance de la partida: cada sala vale un cuarto y el jefe la mitad
 function finishRun(){
  tally();const boss=stage===BOSS,left=boss?G.boss/G.maxBoss:Math.max(0,1-Math.max(0,G.beat)/G.beats),pct=Math.floor(boss?50+50*(1-left):stage*25+25*(1-left)),sorted=G.errors.slice().sort((a,b)=>a-b),med=sorted.length>25?Math.round(sorted[sorted.length>>1]*1000):0,old=save.bestRun||0;
  save.runs.push({stage,why:G.over,pct,easy:G.easy,s:Math.round((G.beat+4)*60/RULES.BPM),hits:G.hits,misses:G.misses,fasts:G.fasts,empties:G.empties,best:G.best,med});save.runs=save.runs.slice(-60);
  res={run:true,stage,why:G.over,floor:0,left,secs:Math.ceil((G.beats-G.beat)*60/RULES.BPM),missing:RULES.missing(G),best:run.best,perfect:run.hits?Math.round(run.perfects/run.hits*100):0,pct,record:pct>old,bestPct:Math.max(pct,old),age:0,offerEasy:G.over==='dead'&&!G.easy};
  save.bestRun=Math.max(old,pct);save.judge=Math.round(AUDIO.state.judge);store();AUDIO.stop();mode='result';
 }
 function key(l,down){
  if(!down){if(mode==='play'&&!bot&&!G.over)RULES.release(G,l,AUDIO.now());return;}
  if(mode==='play'){RENDER.press(l);if(!G.over&&!bot){const b=AUDIO.now();RULES.press(G,l,b);}return;}
  if(mode==='pause'){if(l===2)resume();if(l===0){AUDIO.resume();AUDIO.stop();mode='menu';}return;}
  if(mode==='loot')return choose(l);
  if(mode==='menu'){if(l===2){seed=dice();if(RUN)begin(+q.get('sala')-1>0?Math.min(BOSS,q.get('sala')-1):0);else start(save.floor,seed);}if(l===1)save.easy=!save.easy;if(l===0){save.calm=!save.calm;RENDER.reset(save.calm);}if(l===3)save.volume=save.volume>=.99?0:Math.min(1,Math.round((save.volume+.2)*10)/10);store();return;}
  // Medio segundo de margen para no saltarse el resultado por inercia
  if(mode==='result'&&res.age>.5){if(l===2){if(RUN){seed=dice();begin();}else start(res.floor,res.why==='won'?seed+1:seed);}if(l===3&&!RUN)start(res.next,seed+1);if(l===0){RENDER.reset(save.calm);mode='menu';}if(l===1&&res.offerEasy){save.easy=true;store();if(RUN)begin();else start(res.floor,seed);}}
 }
 const pause=()=>{if(mode==='play'&&!G.over){mode='pause';AUDIO.suspend();}},resume=()=>AUDIO.resume().then(()=>{AUDIO.reset();mode='play';});
 addEventListener('keydown',e=>{if(e.code==='Escape'){mode==='pause'?resume():pause();return;}if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;let l=KEYS.indexOf(e.code);if(l<0)l=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'].indexOf(e.code);if(l<0&&(e.code==='Enter'||e.code==='Space')&&mode!=='play')l=2;if(l>=0){e.preventDefault();key(l,true);}});
 addEventListener('keyup',e=>{let l=KEYS.indexOf(e.code);if(l<0)l=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'].indexOf(e.code);if(l>=0)key(l,false);});
 const touch=new Map();$.addEventListener('pointerdown',e=>{e.preventDefault();const l=RENDER.lane(e.clientX,e.clientY);touch.set(e.pointerId,l);key(l,true);});
 for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(touch.has(e.pointerId)){key(touch.get(e.pointerId),false);touch.delete(e.pointerId);}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
 // Eventos de las reglas -> sonido
 function sounds(){for(const e of G.events){if(AUDIO.fx[{end:e.why==='won'?'won':'lost'}[e.t]||e.t])AUDIO.fx[{end:e.why==='won'?'won':'lost'}[e.t]||e.t](e);if(e.t==='kill'&&e.f.type==='coin')AUDIO.fx.coin();if(e.t==='miss')AUDIO.mute(true);if(e.t==='hit'){AUDIO.mute(false);if(!bot&&!e.fast)AUDIO.learn(e.err*60000/RULES.BPM);}if(e.t==='end')AUDIO.fade();}}
 // Jugador automático para probar: ?bot=0.95
 function autoplay(b){for(const f of G.held)if(f){const k=f.id+'t';if(!plan.has(k))plan.set(k,roll()<bot?f.end+(roll()-.5)*.1:f.end-.8);if(b>=plan.get(k))RULES.release(G,f.l,b);if(G.over)return;}for(const f of G.foes){if(G.over)break;if(f.state!=='live'||f.b-b>.4)continue;const k=f.id+'@'+f.b;if(!plan.has(k))plan.set(k,roll()<bot?f.b+(roll()-.5)*.1:1e9);if(b>=plan.get(k)){plan.set(k,1e9);RENDER.press(f.l);RULES.press(G,f.l,b);}}}
 let last=performance.now();
 function frame(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  if(mode==='play'){let b;if(!G.over){b=AUDIO.beat(dt);RULES.step(G,b);if(bot)autoplay(b);}else{over+=dt;b=G.beat+over*RULES.BPM/60*.35;}sounds();RENDER.events(G);RENDER.update(G,dt,b);RENDER.game(G,b);if(G.over==='won'&&G.room){if(over>RENDER.rooms)next();}else if(G.over&&over>(G.over==='won'?RENDER.outro||1.9:RENDER.slot?1.7:1.1))finish();}
  else if(mode==='loot'){bag.age+=dt;if(bot&&bag.age>1.5)choose(Math.floor(roll()*3));if(bag.pick>=0&&(bag.out+=dt)>1.1){if(RENDER.perks&&!bag.perk)bag=relic(bag.stage+1,bag.stage+1,bag.carry);else start(0,seed,bag.stage+1,bag.carry);}RENDER.update(null,dt,0);if(mode==='loot')bag.perk?RENDER.relics(bag):RENDER.loot(bag);}
  else if(mode==='pause'){RENDER.game(G,G.beat);RENDER.pause();}
  else{RENDER.update(null,dt,0);if(mode==='menu')RENDER.menu({floor:save.floor,easy:save.easy,calm:save.calm,volume:save.volume,loading});else{res.age+=dt;RENDER.result(res);}}
  requestAnimationFrame(frame);
 }
 // Capturas sin sonido: ?captura=90&bot=0.95&piso=1 simula hasta ese tiempo y congela la imagen.
 // Con &sala=1|2|3 elige sala (sin ella, el jefe); en vivo, ?sala=2 empieza ahí.
 // Con &equipo=bard:2,necro:1 cambia héroes (0 común, 1 raro, 2 legendario); con &botin=1 enseña el botín.
 // Con &tras=1.5 enseña lo que pasa ese tiempo después del final.
 // Con &arma=fire|ice|bolt|wind|miss se detiene en el primer disparo o fallo de los 20 tiempos anteriores
 if(q.has('captura')){roll=RULES.rng(77);Math.random=RULES.rng(5); // misma imagen siempre, para comparar versiones
  run={hits:0,perfects:0,best:0,team:RENDER.heroes&&TEAM(),perks:PERKS()};const to=+q.get('captura');bot=bot||.95;stage=q.has('sala')?Math.min(BOSS,q.get('sala')-1):BOSS;G=make(stage,{seed:+q.get('semilla')||1,floor:+q.get('piso')||0,easy:q.has('facil'),hp:+q.get('vida')||100});for(let b=-4;b<to&&!G.over;b+=.0275){RULES.step(G,b);autoplay(b);const stop=q.get('arma')&&b>to-20&&G.events.some(e=>e.t==='shot'&&e.id===q.get('arma')||e.echo&&q.get('arma')==='copia'||e.t==='perk'&&e.id===q.get('arma')||e.t===q.get('arma'));RENDER.events(G);RENDER.update(G,1/60,b);if(stop){for(let i=0;i<(+q.get('mas')||8);i++)RENDER.update(G,1/60,b);break;}}if(q.has('tras')&&G.over){RENDER.events(G);for(let i=0;i<+q.get('tras')*60;i++)RENDER.update(G,1/60,G.beat);}const show=()=>{if(q.has('botin')){const p=+q.get('elige')||0;RENDER.reset();for(let i=0;i<60;i++)RENDER.update(null,1/60,0);if(q.get('botin')==='2'){const st=stage+1;return RENDER.relics({cards:RULES.perkCards(+q.get('semilla')||1,st%3,run.perks),perks:run.perks,team:run.team,stage:st%3-1,age:2,pick:p-1,out:p?.35:0});}return RENDER.loot({cards:RULES.loot(+q.get('semilla')||1,stage,run.team),team:run.team,stage,guest:stage?null:cast()[1],age:2,pick:p-1,out:p?.35:0});}RENDER.game(G,G.beat);if(q.has('fin')){if(!res)finish();res.age=2;RENDER.result(res);}};RENDER.onready=show;addEventListener('resize',show);show();}
 else requestAnimationFrame(frame);
 window.room={AUDIO,RULES,get state(){return{mode,G,res,save,stage,run};},key};
})();
