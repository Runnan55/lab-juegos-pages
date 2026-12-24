// Pantallas, teclado y bucle. Todo se maneja con D F J K; Esc pausa
(()=>{
 const $=document.getElementById('cv'),q=new URLSearchParams(location.search),KEYS=['KeyD','KeyF','KeyJ','KeyK'];
 let save={easy:false,calm:matchMedia('(prefers-reduced-motion: reduce)').matches,judge:0,volume:.8,floor:0,seen:[0],best:0,runs:[]};
 try{Object.assign(save,JSON.parse(localStorage.getItem('mazmorra-corrupta')||'{}'));}catch(e){}
 const store=()=>{if(q.has('captura'))return;try{localStorage.setItem('mazmorra-corrupta',JSON.stringify(save));}catch(e){}};
 const FEATURE=['horn','jump','split'];
 const dice=()=>+q.get('semilla')||1+Math.floor(Math.random()*1e5);let mode='menu',G=null,seed=dice(),res=null,over=0,loading=false,bot=q.has('bot')?+q.get('bot')||.95:0,plan=new Map(),roll=Math.random;
  // Partida entera: tres paradas elegidas en el mapa y El Tragón. La vida, el combo y las cargas pasan de una a otra
 const RUN=!!RENDER.rooms,BOSS=RULES.STOPS;let stage=0,run=null;
 const TEAM=()=>{const t=RULES.TEAM.slice();for(const c of(q.get('equipo')||'').split(',')){const[id,rar]=c.split(':'),h=RULES.HEROES[id];if(h)t[h.l]={id,rar:+rar||0};}return t;};let bag=null;
 // Aldea: solo existe en la versión con dibujo propio. Con ?bot, ?sala o ?equipo se va directo a la mazmorra
 const HOME=!!RENDER.town&&RUN,direct=()=>!HOME||!!bot||q.has('sala')||q.has('equipo')||q.has('reliquia');let town=null,U=null;
 if(HOME){town=VILLAGE.load(save.town);if(!save.town&&save.bestRun){town.gold=60;town.parts.horn=4;town.parts.leg=3;}save.town=town;}
 const gear=()=>direct()?null:VILLAGE.setup(town);
 const cast=()=>{const v=(q.get('invitado')||'').split(',').filter(k=>RULES.GUESTS.includes(k)),g=RULES.guests(seed);return v.length?[v[0],v[1]||v[0]]:g;};
 const make=(st,o)=>{if(RENDER.guests)o.guests=RULES.guestsFor(st,cast(),run.met);if(RENDER.heroes)o.team=run.team;if(RENDER.perks)o.perks=run.perks;o.alts=run.alts;const room=RUN&&st<BOSS?st:-1;return RULES.createGame({...o,onsets:room<0?ONSETS:ONSETS_ROOMS[room],slot:room<0&&RENDER.slot,room,known:RUN&&room<0,hard:!!(room>=0&&run.node&&run.node.kind==='hard')});};
 // Partida nueva: primero una reliquia, con la canción de fondo. Con ?reliquia=bowl:1,echo se empieza con esas y sin elegir
 const PERKS=()=>{const o={};for(const c of(q.get('reliquia')||'').split(',')){const[id,rar]=c.split(':');if(RULES.PERKS[id])o[id]=Math.min(2,+rar||0);}return o;};
 // run: todo lo que se arrastra entre paradas. path guarda la columna elegida en cada una; met, los invitados ya conocidos
 const fresh=(st=0)=>({hits:0,perfects:0,best:0,combo:0,kinds:{},rooms:0,hard:0,hp:+q.get('vida')||100,charge:[0,0,0,0],team:(gear()||{team:TEAM()}).team,alts:(gear()||{}).alts||{},perks:PERKS(),map:RULES.makeMap(seed),path:[0,1,1].slice(0,st),met:st?Math.min(2,st):0,node:null});
 const show=(kind,cards)=>{bag={kind,cards,run,stage,guest:run.met<2?cast()[run.met]:null,age:0,pick:-1,out:0};mode='loot';};
 const chart=()=>{bag={map:run.map,exits:RULES.exits(run.map,stage,run.path[stage]),path:run.path,run,stage,guest:run.met<2?cast()[run.met]:null,age:0,pick:-1,out:0};mode='map';};
 // Partida nueva: reliquia, mapa y primera sala, con la canción de fondo. Con ?reliquia=bowl:1,echo se empieza con esas y sin elegir
 function begin(st=0){
  if(!RENDER.map)return start(0,seed,st);if(loading)return;run=fresh(st);
  if(q.has('reliquia')){if(st<BOSS)run.path.push(1);return start(0,seed,st);}
  const kit=gear();if(kit&&kit.relic)run.perks[kit.relic]=0;
  loading=true;AUDIO.state.volume=save.volume;AUDIO.style&&AUDIO.style(kit?kit.song:'plain');AUDIO.init(st<BOSS?st:-1).then(()=>{loading=false;RENDER.reset(save.calm);stage=st-1;if(kit&&kit.relic)chart();else show('start',RULES.perkCards(seed,0,run.perks).map(c=>({...c,relic:true})));AUDIO.loop();},()=>{loading=false;mode='menu';});
 }
 // Llegar a la parada elegida: combate, hoguera, tesoro o jefe
 function arrive(){const st=stage+1;if(st>=BOSS){run.node=null;return start(0,seed,st,carry());}
  run.path=run.path.concat(bag.pick);const n=run.map[st][st?bag.pick:0];if(!st)run.path=[0];run.node=n.real||n;
  if(RULES.fight(run.node))return start(0,seed,st,carry());stage=st;show(run.node.kind,RULES.prizeCards(seed,st,run.node,run));}
 const carry=()=>({hp:run.hp,combo:run.combo,best:run.best,charge:run.charge.slice()});
 RENDER.init($);RENDER.reset(save.calm);
 function start(floor,sd,st=0,carry={}){
  if(loading)return;loading=true;
  AUDIO.state.judge=save.judge||0;AUDIO.state.volume=save.volume;
  AUDIO.init(RUN&&st<BOSS?st:-1).then(()=>{loading=false;if(RUN)floor=0;save.floor=floor;seed=sd;stage=st;G=make(st,{seed,floor,easy:save.easy,...carry});RENDER.reset(save.calm,st>0);plan.clear();res=null;over=0;AUDIO.play();mode='play';},()=>{loading=false;mode='menu';});
 }
 // Tutorial: sale solo la primera vez que alguien pulsa Jugar, y después desde el menú
 const novice=()=>RENDER.coach&&(q.has('tuto')||!save.tuto&&!save.bestRun&&!bot&&!q.has('sala'));let sub=false;
 const lessons=()=>RULES.createGame({onsets:[],room:0,easy:save.easy,team:RULES.TEAM.slice(),coach:true});
 function teach(){if(loading)return;loading=true;AUDIO.state.judge=save.judge||0;AUDIO.state.volume=save.volume;
  AUDIO.init(0).then(()=>{loading=false;run=fresh();stage=0;G=lessons();RENDER.reset(save.calm);plan.clear();res=null;over=0;AUDIO.play(true);mode='play';},()=>{loading=false;mode='menu';});}
 // Aprobado o saltado: empieza la partida de verdad, ya con el retraso del jugador medido
 function graduate(skip){save.tuto=true;save.judge=Math.round(AUDIO.state.judge);save.runs.push({why:'tuto',skip,lesson:G.coach.i,hits:G.hits,misses:G.misses,empties:G.empties});store();AUDIO.stop();seed=dice();begin();}
 const tally=()=>{run.hits+=G.hits;run.perfects+=G.perfects;run.best=Math.max(run.best,G.best);for(const k in G.kinds)run.kinds[k]=(run.kinds[k]||0)+G.kinds[k];};
 // Sala superada: se recupera algo de vida y se elige el premio que anunciaba el mapa
 function next(){tally();run.rooms++;run.hard+=G.room&&G.room.hard?1:0;save.runs.push({stage,kind:run.node&&run.node.kind,why:'won',hp:Math.round(G.hp),easy:G.easy,misses:G.misses,fasts:G.fasts,empties:G.empties});store();
  run.hp=Math.min(G.maxHp,G.hp+RULES.HEAL);run.combo=G.combo;run.charge=G.charge.slice();run.met=Math.min(2,run.met+1);const n=run.node||run.map[stage][run.path[stage]||0];
  show(n.prize||'hero',RULES.prizeCards(seed,stage,n,run));AUDIO.loop();}
 // D, F y J eligen carta o camino; K deja pasar la carta. Con un solo camino vale cualquier tecla
 function choose(l){if(bag.pick>=0||bag.age<.6)return;
  if(mode==='map'){const one=bag.exits.length<2;if(!one&&!bag.exits.includes(l))return;bag.pick=one?0:l;const n=stage+1<BOSS&&run.map[stage+1][bag.pick];AUDIO.fx.step();save.runs.push({stage:stage+1,why:'path',took:n?n.kind:'boss',from:n?bag.exits.map(i=>run.map[stage+1][i].kind).join(' '):''});return store();}
  if(l<3&&!bag.cards[l])return;bag.pick=l<3?l:9;const c=bag.cards[l];bag.was=run;run=bag.run=RULES.take(run,c);c&&c.heal?AUDIO.fx.heal():AUDIO.fx.pick(c||{rar:0});
  save.runs.push({stage,why:bag.kind,took:c?c.heal?'cura':c.id+c.rar:'nada',from:bag.cards.map(k=>k.heal?'cura':k.id+k.rar).join(' ')});store();}
 function finish(){
  if(!run)run={hits:0,perfects:0,best:0};if(RUN)return finishRun();
  const pct=Math.round((1-G.boss/G.maxBoss)*100),sorted=G.errors.slice().sort((a,b)=>a-b),med=sorted.length>25?Math.round(sorted[sorted.length>>1]*1000):0;
  const next=(G.floor+1)%3,fresh=!save.seen.includes(next);if(fresh)save.seen.push(next);
  save.runs.push({why:G.over,pct,floor:G.floor,easy:G.easy,s:Math.round((G.beat+4)*60/RULES.BPM),hits:G.hits,misses:G.misses,empties:G.empties,best:G.best,med});save.runs=save.runs.slice(-60);
  res={why:G.over,floor:G.floor,left:G.boss/G.maxBoss,missing:RULES.missing(G),best:G.best,perfect:G.hits?Math.round(G.perfects/G.hits*100):0,record:pct>save.best,bestPct:Math.max(pct,save.best),next,fresh,feature:FEATURE[next],age:0,offerEasy:G.over==='dead'&&!G.easy&&pct<50};
  save.best=Math.max(save.best,pct);save.judge=Math.round(AUDIO.state.judge);store();AUDIO.stop();mode='result';
 }
 // Avance de la partida: cada parada vale un quinto y el jefe el resto
 function finishRun(){
  tally();const boss=stage===BOSS,left=boss?G.boss/G.maxBoss:Math.max(0,1-Math.max(0,G.beat)/G.beats),pct=Math.floor(boss?60+40*(1-left):stage*20+20*(1-left)),sorted=G.errors.slice().sort((a,b)=>a-b),med=sorted.length>25?Math.round(sorted[sorted.length>>1]*1000):0,old=save.bestRun||0;
  save.runs.push({stage,why:G.over,pct,easy:G.easy,s:Math.round((G.beat+4)*60/RULES.BPM),hits:G.hits,misses:G.misses,fasts:G.fasts,empties:G.empties,best:G.best,med});save.runs=save.runs.slice(-90);
  res={run:true,stage,stops:run.path.map((i,k)=>{const n=run.map[k][k?i:0];return(n.real||n).kind;}),why:G.over,floor:0,left,secs:Math.ceil((G.beats-G.beat)*60/RULES.BPM),missing:RULES.missing(G),best:run.best,perfect:run.hits?Math.round(run.perfects/run.hits*100):0,pct,record:pct>old,bestPct:Math.max(pct,old),age:0,offerEasy:G.over==='dead'&&!G.easy};
  if(!direct()){res.haul=VILLAGE.haul(town,{kinds:run.kinds,rooms:run.rooms,hard:run.hard,won:G.over==='won'});res.call=town.visits<3||VILLAGE.SPOTS.some(b=>VILLAGE.ready(town,b));}
  save.bestRun=Math.max(old,pct);save.judge=Math.round(AUDIO.state.judge);store();AUDIO.stop();mode='result';
 }
 // ---------- Aldea ----------
 // U: dónde está el cursor, en qué edificio se está y qué se acaba de hacer
 const ROW=['tavern','altar','gate','stall','stage','forge'],talk=b=>{const s=RENDER.SAY[b];return s[(town.visits+Math.floor(U.age/7)+b.length)%s.length];};
 function home(){if(loading)return;loading=true;AUDIO.state.volume=save.volume;AUDIO.style(VILLAGE.setup(town).song);AUDIO.init(0).then(()=>{loading=false;RENDER.reset(save.calm);arrange();AUDIO.loop();},()=>{loading=false;mode='menu';});}
 function arrange(){const open=['stall',...ROW.filter(b=>town.lv[b])];U={sel:VILLAGE.ready(town,'stall')?'stall':ROW.find(b=>VILLAGE.ready(town,b))||'gate',inside:null,last:null,zoom:0,item:0,age:0,talkAge:-.8,talk:open[town.visits%open.length],born:null,bornAge:9,leave:0,deal:null};U.line=talk(U.talk);mode='town';}
 const list=b=>b==='stall'?[]:VILLAGE.WARES[b].map(w=>w[0]).concat(VILLAGE.next(town,b)?['up']:[]);
 function enter(b){if(b==='gate'){U.leave=.01;AUDIO.fx.step();return;}U.inside=U.last=b;U.item=0;U.deal=null;U.list=list(b);U.line=talk(b);AUDIO.fx.ui();}
 function leave(){U.inside=null;U.deal=null;U.talkAge=9;AUDIO.fx.ui();}
 function act(){const b=U.inside,id=U.list[U.item],raise=()=>{if(!VILLAGE.build(town,b))return AUDIO.fx.no();AUDIO.fx.build();save.runs.push({why:'build',took:b+town.lv[b]});U.born=b;U.bornAge=0;leave();U.sel=b;AUDIO.style(VILLAGE.setup(town).song);};
  if(!town.lv[b]||id==='up')raise();else if(!VILLAGE.has(town,b,id)){if(!VILLAGE.buy(town,b,id))return AUDIO.fx.no();VILLAGE.using(town,b,id)||VILLAGE.use(town,b,id);AUDIO.fx.pick({rar:1});save.runs.push({why:'buy',took:b+':'+id});}else{const was=VILLAGE.using(town,b,id);if(was&&b!=='forge')return AUDIO.fx.no();VILLAGE.use(town,b,id);AUDIO.fx.card();}
  if(b==='stage')AUDIO.style(town.song);store();}
 function sale(i){if(U.deal||!town.clients.length)return;const d=VILLAGE.sell(town,i);if(!d)return;U.deal={...d,age:0};d.ok?AUDIO.fx.cash():AUDIO.fx.no();store();}
 function townKey(l){if(U.leave)return;
  if(!U.inside){if(l<2){U.sel=ROW[(ROW.indexOf(U.sel)+(l?1:ROW.length-1))%ROW.length];U.talkAge=9;return AUDIO.fx.card();}if(l===3)U.sel='gate';return enter(U.sel);}
  if(U.zoom<.95)return;if(l===3)return leave();if(U.inside==='stall')return sale(l);
  if(l<2){const n=U.list.length;if(town.lv[U.inside]){U.item=(U.item+(l?1:n-1))%n;AUDIO.fx.card();}return;}act();}
 // Clic: un sitio lleva a él; dentro, el primer clic elige y el segundo confirma
 function townClick(id){if(!id||U.leave)return;const[k,v]=id.split(':');if(k==='menu'){AUDIO.stop();mode='menu';}else if(k==='key')townKey(+v);else if(k==='go'){U.sel=v;enter(v);}else if(k==='item'){if(U.item===+v)act();else{U.item=+v;AUDIO.fx.card();}}}
 function townStep(dt){U.age+=dt;U.talkAge+=dt;U.bornAge+=dt;U.zoom=Math.max(0,Math.min(1,U.zoom+(U.inside?dt:-dt)*3.2));if(U.deal&&(U.deal.age+=dt)>1.5)U.deal=null;if(U.leave&&(U.leave+=dt)>.75){U.leave=0;seed=dice();begin();}
  RENDER.town({...U,talkAge:U.talkAge<0?9:U.talkAge,town});}
 function key(l,down){
  if(!down){if(mode==='play'&&!bot&&!G.over)RULES.release(G,l,AUDIO.now());return;}
  if(mode==='play'){RENDER.press(l);if(!G.over&&!bot){const b=AUDIO.now();RULES.press(G,l,b);}return;}
  if(mode==='pause'){if(l===2)resume();if(l===3&&G.coach)AUDIO.resume().then(()=>graduate(true));if(l===0){AUDIO.resume();AUDIO.stop();mode='menu';}return;}
  if(mode==='loot'||mode==='map')return choose(l);if(mode==='town')return townKey(l);
  if(mode==='menu'&&RENDER.coach){if(sub){if(l===2)sub=false;if(l===0){save.calm=!save.calm;RENDER.reset(save.calm);}if(l===3)save.volume=save.volume>=.99?0:Math.min(1,Math.round((save.volume+.2)*10)/10);return store();}if(l===0){sub=true;return;}if(l===3||l===2&&novice())return teach();}
  if(mode==='menu'){if(l===2&&!direct())return home();if(l===2){seed=dice();if(RUN)begin(+q.get('sala')-1>0?Math.min(BOSS,q.get('sala')-1):0);else start(save.floor,seed);}if(l===1)save.easy=!save.easy;if(l===0){save.calm=!save.calm;RENDER.reset(save.calm);}if(l===3)save.volume=save.volume>=.99?0:Math.min(1,Math.round((save.volume+.2)*10)/10);store();return;}
  // Medio segundo de margen para no saltarse el resultado por inercia
  if(mode==='result'&&res.age>.5){if(l===2){if(RUN){seed=dice();begin();}else start(res.floor,res.why==='won'?seed+1:seed);}if(l===3&&!RUN)start(res.next,seed+1);if(l===0){if(res.haul)return home();RENDER.reset(save.calm);mode='menu';}if(l===1&&res.offerEasy){save.easy=true;store();if(RUN)begin();else start(res.floor,seed);}}
 }
 const pause=()=>{if(mode==='play'&&!G.over){mode='pause';AUDIO.suspend();}},resume=()=>AUDIO.resume().then(()=>{AUDIO.reset();mode='play';});
 addEventListener('keydown',e=>{if(e.code==='Escape'){if(mode==='town'){if(U.inside)leave();else{AUDIO.stop();mode='menu';}return;}mode==='pause'?resume():pause();return;}if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;let l=KEYS.indexOf(e.code);if(l<0)l=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'].indexOf(e.code);if(l<0&&(e.code==='Enter'||e.code==='Space')&&mode!=='play')l=2;if(l>=0){e.preventDefault();key(l,true);}});
 addEventListener('keyup',e=>{let l=KEYS.indexOf(e.code);if(l<0)l=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'].indexOf(e.code);if(l>=0)key(l,false);});
 const touch=new Map();$.addEventListener('pointerdown',e=>{e.preventDefault();if(mode==='town')return townClick(RENDER.hit(e.clientX,e.clientY));const l=RENDER.lane(e.clientX,e.clientY);touch.set(e.pointerId,l);key(l,true);});
 if(HOME)$.addEventListener('pointermove',e=>{const id=mode==='town'&&RENDER.hit(e.clientX,e.clientY);$.style.cursor=id?'pointer':'';if(id&&!U.inside&&!U.leave&&id.startsWith('go:')&&e.pointerType==='mouse')U.sel=id.slice(3);});
 for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(touch.has(e.pointerId)){key(touch.get(e.pointerId),false);touch.delete(e.pointerId);}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
 // Eventos de las reglas -> sonido
 function sounds(){for(const e of G.events){if(AUDIO.fx[{end:e.why==='won'?'won':'lost'}[e.t]||e.t])AUDIO.fx[{end:e.why==='won'?'won':'lost'}[e.t]||e.t](e);if(e.t==='kill'&&e.f.type==='coin')AUDIO.fx.coin();if(e.t==='miss')AUDIO.mute(true);if(e.t==='hit'){AUDIO.mute(false);if(!bot&&!e.fast)AUDIO.learn(e.err*60000/RULES.BPM);}if(e.t==='end')AUDIO.fade();}}
 // Jugador automático para probar: ?bot=0.95
 function autoplay(b){for(const f of G.held)if(f){const k=f.id+'t';if(!plan.has(k))plan.set(k,roll()<bot?f.end+(roll()-.5)*.1:f.end-.8);if(b>=plan.get(k))RULES.release(G,f.l,b);if(G.over)return;}for(const f of G.foes){if(G.over)break;if(f.state!=='live'||f.b-b>.4)continue;const k=f.id+'@'+f.b;if(!plan.has(k))plan.set(k,roll()<bot?f.b+(roll()-.5)*.1:1e9);if(b>=plan.get(k)){plan.set(k,1e9);RENDER.press(f.l);RULES.press(G,f.l,b);}}}
 let last=performance.now();
 function frame(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  if(mode==='play'){let b;if(!G.over){b=AUDIO.beat(dt);RULES.step(G,b);if(bot)autoplay(b);}else{over+=dt;b=G.beat+over*RULES.BPM/60*.35;}sounds();RENDER.events(G);RENDER.update(G,dt,b);RENDER.game(G,b);if(G.over==='won'&&G.room){if(over>RENDER.rooms)G.coach?graduate(false):next();}else if(G.over&&over>(G.over==='won'?RENDER.outro||1.9:RENDER.slot?1.7:1.1))finish();}
  else if(mode==='loot'||mode==='map'){bag.age+=dt;if(bot&&bag.age>1.5&&bag.pick<0){const x=bag.exits;choose(x&&x.length>1?x[Math.floor(roll()*x.length)]:Math.floor(roll()*3));}
   if(bag.pick>=0&&(bag.out+=dt)>(mode==='map'?1.5:1.1))mode==='map'?arrive():chart();RENDER.update(null,dt,0);if(mode==='loot')RENDER.cards(bag);else if(mode==='map')RENDER.map(bag);}
  else if(mode==='town'){RENDER.update(null,dt,0);townStep(dt);}
  else if(mode==='pause'){RENDER.game(G,G.beat);RENDER.pause(!!G.coach);}
  else{RENDER.update(null,dt,0);if(mode==='menu')RENDER.menu({floor:save.floor,easy:save.easy,calm:save.calm,volume:save.volume,loading,sub});else{res.age+=dt;RENDER.result(res);}}
  requestAnimationFrame(frame);
 }
 // Capturas sin sonido: ?captura=90&bot=0.95&piso=1 simula hasta ese tiempo y congela la imagen.
 // Con &sala=1|2|3|4 elige sala (sin ella, el jefe); en vivo, ?sala=2 empieza ahí.
 // Con &duro=1 la sala es difícil; con &mapa=0|1|2|3 enseña el mapa antes de esa parada.
 // Con &equipo=bard:2,necro:1 cambia héroes (0 común, 1 raro, 2 legendario); con &botin=hero|relic|start|rest|chest enseña las cartas.
 // Con &tuto=1 enseña el tutorial; en vivo, ?tuto=1 lo fuerza al pulsar Jugar.
 // Con &tras=1.5 enseña lo que pasa ese tiempo después del final.
 // Con &arma=fire|ice|bolt|wind|miss se detiene en el primer disparo o fallo de los 20 tiempos anteriores
 if(q.has('captura')){roll=RULES.rng(77);Math.random=RULES.rng(5); // misma imagen siempre, para comparar versiones
  run=fresh();run.met=undefined;const to=+q.get('captura');bot=bot||.95;stage=q.has('sala')?Math.min(BOSS,q.get('sala')-1):BOSS;if(q.has('duro'))run.node={kind:'hard'};G=q.has('tuto')?lessons():make(stage,{seed:+q.get('semilla')||1,floor:+q.get('piso')||0,easy:q.has('facil'),hp:+q.get('vida')||100});for(let b=-4;b<to&&!G.over;b+=.0275){RULES.step(G,b);autoplay(b);const stop=q.get('arma')&&b>to-20&&G.events.some(e=>e.t==='shot'&&e.id===q.get('arma')||e.echo&&q.get('arma')==='copia'||e.t==='perk'&&e.id===q.get('arma')||e.t===q.get('arma'));RENDER.events(G);RENDER.update(G,1/60,b);if(stop){for(let i=0;i<(+q.get('mas')||8);i++)RENDER.update(G,1/60,b);break;}}if(q.has('tras')&&G.over){RENDER.events(G);for(let i=0;i<+q.get('tras')*60;i++)RENDER.update(G,1/60,G.beat);}const draw=()=>{const p=+q.get('elige')||0;
  // Aldea: &aldea=0|1|2 nivel, &dentro=tavern, &item=3, &oro=200, &sel=forge
  if(q.has('aldea')){const n=+q.get('aldea');town=VILLAGE.fresh();for(const b in town.lv)town.lv[b]=n;town.gold=+(q.get('oro')||200);town.parts={horn:6,leg:4,goo:3,plate:2,spark:n};town.visits=+q.get('visita')||3;town.clients=VILLAGE.clients(town);if(n)for(const id of['bard','necro'])town.own['tavern:'+id]=1;if(n>1)for(const id of['bomber','paladin'])town.own['tavern:'+id]=1;RENDER.reset();for(let i=0;i<90;i++)RENDER.update(null,1/60,0);arrange();U.sel=q.get('sel')||'gate';U.age=2;const d=q.get('dentro');if(d){U.inside=U.last=d;U.zoom=1;U.list=list(d);U.item=+q.get('item')||0;U.line=talk(d);if(p)U.deal={...VILLAGE.sell(town,p-1),age:.3};}return RENDER.town({...U,talkAge:1,town});}if(q.has('mapa')||q.has('botin')){RENDER.reset();for(let i=0;i<60;i++)RENDER.update(null,1/60,0);seed=+q.get('semilla')||1;run=fresh(q.has('mapa')?+q.get('mapa'):stage+1);if(q.has('mapa'))stage=+q.get('mapa')-1;run.met=Math.max(0,Math.min(2,stage));if(q.has('mapa')){chart();bag.age=2;if(p){bag.pick=p-1;bag.out=+q.get('sale')||.35;}return RENDER.map(bag);}
  const k=q.get('botin'),n={kind:k==='rest'||k==='chest'?k:'normal',prize:k};show(k,k==='start'?RULES.perkCards(seed,0,run.perks).map(c=>({...c,relic:true})):RULES.prizeCards(seed,stage,n,run));bag.age=2;if(p){bag.was=run;run=bag.run=RULES.take(run,bag.cards[p-1]);bag.pick=p-1;bag.out=.35;}return RENDER.cards(bag);}RENDER.game(G,G.beat);if(q.has('fin')){if(!res)finish();res.age=2;RENDER.result(res);}};RENDER.onready=draw;addEventListener('resize',draw);draw();}
 else requestAnimationFrame(frame);
 window.room={AUDIO,RULES,get state(){return{mode,G,res,save,stage,run};},key};
})();
