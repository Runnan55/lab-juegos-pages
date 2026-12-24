// Pantallas, teclado y bucle. Todo se maneja con D F J K; Esc pausa
(()=>{
 const $=document.getElementById('cv'),q=new URLSearchParams(location.search),KEYS=['KeyD','KeyF','KeyJ','KeyK'];
 let save={easy:false,calm:matchMedia('(prefers-reduced-motion: reduce)').matches,judge:0,volume:.8,floor:0,seen:[0],best:0,runs:[]};
 try{Object.assign(save,JSON.parse(localStorage.getItem('mazmorra-corrupta')||'{}'));}catch(e){}
 const store=()=>{if(q.has('captura'))return;try{localStorage.setItem('mazmorra-corrupta',JSON.stringify(save));}catch(e){}};
 const FEATURE=['horn','jump','split'];
 let mode='menu',G=null,seed=1+save.runs.length,res=null,over=0,loading=false,bot=q.has('bot')?+q.get('bot')||.95:0,plan=new Map(),roll=Math.random;
 RENDER.init($);RENDER.reset(save.calm);
 function start(floor,sd){
  if(loading)return;loading=true;
  AUDIO.state.judge=save.judge||0;AUDIO.state.volume=save.volume;
  AUDIO.init().then(()=>{loading=false;save.floor=floor;seed=sd;G=RULES.createGame({onsets:ONSETS,seed,floor,easy:save.easy,slot:RENDER.slot});RENDER.reset(save.calm);plan.clear();res=null;over=0;AUDIO.play();mode='play';},()=>{loading=false;mode='menu';});
 }
 function finish(){
  const pct=Math.round((1-G.boss/G.maxBoss)*100),sorted=G.errors.slice().sort((a,b)=>a-b),med=sorted.length>25?Math.round(sorted[sorted.length>>1]*1000):0;
  const next=(G.floor+1)%3,fresh=!save.seen.includes(next);if(fresh)save.seen.push(next);
  save.runs.push({why:G.over,pct,floor:G.floor,easy:G.easy,s:Math.round((G.beat+4)*60/RULES.BPM),hits:G.hits,misses:G.misses,empties:G.empties,best:G.best,med});save.runs=save.runs.slice(-60);
  res={why:G.over,floor:G.floor,left:G.boss/G.maxBoss,missing:RULES.missing(G),best:G.best,perfect:G.hits?Math.round(G.perfects/G.hits*100):0,record:pct>save.best,bestPct:Math.max(pct,save.best),next,fresh,feature:FEATURE[next],age:0,offerEasy:G.over==='dead'&&!G.easy&&pct<50};
  save.best=Math.max(save.best,pct);save.judge=Math.round(AUDIO.state.judge);store();AUDIO.stop();mode='result';
 }
 function key(l,down){
  if(!down)return;
  if(mode==='play'){RENDER.press(l);if(!G.over&&!bot){const b=AUDIO.now();RULES.press(G,l,b);}return;}
  if(mode==='pause'){if(l===2)resume();if(l===0){AUDIO.resume();AUDIO.stop();mode='menu';}return;}
  if(mode==='menu'){if(l===2)start(save.floor,seed);if(l===1)save.easy=!save.easy;if(l===0){save.calm=!save.calm;RENDER.reset(save.calm);}if(l===3)save.volume=save.volume>=.99?0:Math.min(1,Math.round((save.volume+.2)*10)/10);store();return;}
  // Medio segundo de margen para no saltarse el resultado por inercia
  if(mode==='result'&&res.age>.5){if(l===2)start(res.floor,res.why==='won'?seed+1:seed);if(l===3)start(res.next,seed+1);if(l===0){RENDER.reset(save.calm);mode='menu';}if(l===1&&res.offerEasy){save.easy=true;store();start(res.floor,seed);}}
 }
 const pause=()=>{if(mode==='play'&&!G.over){mode='pause';AUDIO.suspend();}},resume=()=>AUDIO.resume().then(()=>{AUDIO.reset();mode='play';});
 addEventListener('keydown',e=>{if(e.code==='Escape'){mode==='pause'?resume():pause();return;}if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;let l=KEYS.indexOf(e.code);if(l<0)l=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'].indexOf(e.code);if(l<0&&(e.code==='Enter'||e.code==='Space')&&mode!=='play')l=2;if(l>=0){e.preventDefault();key(l,true);}});
 $.addEventListener('pointerdown',e=>{e.preventDefault();key(RENDER.lane(e.clientX,e.clientY),true);});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
 // Eventos de las reglas -> sonido
 function sounds(){for(const e of G.events){if(AUDIO.fx[{end:e.why==='won'?'won':'lost'}[e.t]||e.t])AUDIO.fx[{end:e.why==='won'?'won':'lost'}[e.t]||e.t](e);if(e.t==='kill'&&e.f.type==='coin')AUDIO.fx.coin();if(e.t==='miss')AUDIO.mute(true);if(e.t==='hit'){AUDIO.mute(false);if(!bot)AUDIO.learn(e.err*60000/RULES.BPM);}if(e.t==='end')AUDIO.fade();}}
 // Jugador automático para probar: ?bot=0.95
 function autoplay(b){for(const f of G.foes){if(G.over)break;if(f.state!=='live'||f.b-b>.4)continue;const k=f.id+'@'+f.b;if(!plan.has(k))plan.set(k,roll()<bot?f.b+(roll()-.5)*.1:1e9);if(b>=plan.get(k)){plan.set(k,1e9);RENDER.press(f.l);RULES.press(G,f.l,b);}}}
 let last=performance.now();
 function frame(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  if(mode==='play'){let b;if(!G.over){b=AUDIO.beat(dt);RULES.step(G,b);if(bot)autoplay(b);}else{over+=dt;b=G.beat+over*RULES.BPM/60*.35;}sounds();RENDER.events(G);RENDER.update(G,dt,b);RENDER.game(G,b);if(G.over&&over>(G.over==='won'?RENDER.outro||1.9:RENDER.slot?1.7:1.1))finish();}
  else if(mode==='pause'){RENDER.game(G,G.beat);RENDER.pause();}
  else{RENDER.update(null,dt,0);if(mode==='menu')RENDER.menu({floor:save.floor,easy:save.easy,calm:save.calm,volume:save.volume,loading});else{res.age+=dt;RENDER.result(res);}}
  requestAnimationFrame(frame);
 }
 // Capturas sin sonido: ?captura=90&bot=0.95&piso=1 simula hasta ese tiempo y congela la imagen.
 // Con &tras=1.5 enseña lo que pasa ese tiempo después del final.
 // Con &arma=fire|ice|bolt|wind|miss se detiene en el primer disparo o fallo de los 20 tiempos anteriores
 if(q.has('captura')){roll=RULES.rng(77);Math.random=RULES.rng(5); // misma imagen siempre, para comparar versiones
  const to=+q.get('captura');bot=bot||.95;G=RULES.createGame({onsets:ONSETS,seed:+q.get('semilla')||1,floor:+q.get('piso')||0,easy:q.has('facil'),slot:RENDER.slot});for(let b=-4;b<to&&!G.over;b+=.0275){RULES.step(G,b);autoplay(b);const stop=q.get('arma')&&b>to-20&&G.events.some(e=>e.t==='shot'&&e.id===q.get('arma')||e.t===q.get('arma'));RENDER.events(G);RENDER.update(G,1/60,b);if(stop){for(let i=0;i<(+q.get('mas')||8);i++)RENDER.update(G,1/60,b);break;}}if(q.has('tras')&&G.over){RENDER.events(G);for(let i=0;i<+q.get('tras')*60;i++)RENDER.update(G,1/60,G.beat);}const show=()=>{RENDER.game(G,G.beat);if(q.has('fin')){if(!res)finish();res.age=2;RENDER.result(res);}};RENDER.onready=show;addEventListener('resize',show);show();}
 else requestAnimationFrame(frame);
 window.room={AUDIO,RULES,get state(){return{mode,G,res,save};},key};
})();
