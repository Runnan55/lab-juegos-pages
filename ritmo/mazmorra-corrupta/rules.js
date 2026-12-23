// Reglas puras de la sala: sin dibujo, sin sonido y sin azar oculto.
// El tiempo se mide en tiempos (beats). Misma semilla y mismas pulsaciones = misma partida.
const RULES=(()=>{
 const BPM=99.055,BEATS=192,APPROACH=5;
 // Enemigos: placas que traen y su truco
 const FOES={
  horn:{plates:1,trick:'none'},   // Cornudo: rebota recto
  jump:{plates:1,trick:'jump'},   // Saltón: vuelve por otro carril
  split:{plates:1,trick:'split'}, // Divisor: vuelve partido en dos
  wall:{plates:2,trick:'none'}    // Muralla: aguanta tres golpes
 };
 const WEAPONS=[
  {id:'fire',need:9},  // 1 de daño a su carril y quema a quien sobreviva
  {id:'ice',need:9},   // 1 de daño a su carril y retrasa dos tiempos a quien sobreviva
  {id:'bolt',need:8},  // 1 de daño a su carril y al más cercano de los otros
  {id:'wind',need:11}  // 1 de daño a su carril y a todos los que estén cerca
 ];
 // Pisos: cambian qué enemigo abunda
 const FLOORS=[
  {id:'ruins',mix:{horn:5,jump:2,split:2,wall:1}},
  {id:'forge',mix:{horn:2,jump:5,split:2,wall:2}},
  {id:'roots',mix:{horn:2,jump:2,split:5,wall:2}}
 ];
 const DMG={good:2,perfect:3,shot:12,shotFoe:3},BOSS_HP=1580,HP=100,HURT=5;
 const rng=seed=>{let a=(seed*2654435761)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};

 // Reparte enemigos sobre los golpes reales de la batería. Reserva los huecos donde vuelve cada rebote
 function buildChart(onsets,seed,floor,easy){
  const r=rng(seed+1),busy=new Map(),out=[],strong=new Map(onsets.map(o=>[o[0],o]));
  const at=s=>busy.get(s)||busy.set(s,new Set()).get(s),free=(s,l)=>s<BEATS*2-1&&!at(s).has(l)&&!at(s-1).has(l)&&!at(s+1).has(l);
  const maxAt=2;let last=-1,bounceUntil=[];
  for(const[s,w,k]of onsets){
   const bar=s/8,p=s/(BEATS*2),chorus=bar>=17&&bar<21||bar>=26&&bar<30||bar>=41;
   if(s>=BEATS*2-2)break;
   // Densidad: sube por fases y respira tras cada estribillo
   const level=easy?(bar<8?2.6:chorus?1.6:2.4):bar<2?2.2:chorus?.6:bar<17?1.95-bar*.03:bar<30?1.9:1.2-p*.7;
   if(w<level&&r()>.2)continue;
   if(at(s).size>=maxAt)continue;
   // Graves a la mano izquierda, agudos a la derecha, con algo de mezcla
   let lanes=k==='R'?[2,3]:[0,1];if(r()<.28)lanes=lanes.map(l=>3-l);if(r()<.5)lanes.reverse();lanes=lanes.concat([0,1,2,3].filter(l=>!lanes.includes(l)));
   const place=(allowBounce)=>{
    const l=lanes.find(q=>free(s,q)&&(q!==last||r()<.2))??lanes.find(q=>free(s,q));if(l==null)return false;
    let type='horn',plates=0,to=l;
    bounceUntil=bounceUntil.filter(b=>b>s);const cap=bar<6?1:bar<17?2:easy?2:3;
    if(allowBounce&&bar>=1.5&&bounceUntil.length<cap&&r()<(easy?.3:.46)){
     // Cada truco se presenta solo antes de mezclarse
     const open=[['horn',0],['jump',6],['split',12],['wall',18]].filter(q=>bar>=q[1]),mix=FLOORS[floor].mix,fresh=open[open.length-1];
     let pick;if(bar-fresh[1]<2)pick=fresh[0];else{let z=r()*open.reduce((a,q)=>a+mix[q[0]],0);pick=open.find(q=>(z-=mix[q[0]])<=0)[0];}
     const near=[l-1,l+1].filter(q=>q>=0&&q<4&&at(s+2).size<maxAt&&free(s+2,q)),f=FOES[pick];
     const room=n=>{for(let i=1;i<=n;i++)if(at(s+i*2).size>=maxAt||!free(s+i*2,l))return false;return true;};
     if(f.trick==='jump'&&near.length){type=pick;plates=1;to=near[Math.floor(r()*near.length)];}
     else if(f.trick==='split'&&near.length&&at(s+2).size===0&&room(1)){type=pick;plates=1;to=near[Math.floor(r()*near.length)];}
     else if(f.trick==='none'&&room(f.plates)){type=pick;plates=f.plates;}
    }
    at(s).add(l);if(plates){if(type==='split'){at(s+2).add(l);at(s+2).add(to);}else for(let i=1;i<=plates;i++)at(s+i*2).add(to);bounceUntil.push(s+plates*2);}
    out.push({b:s/2,l,type,plates,to});last=l;return true;};
   place(true);
   // Dobles en los golpes fuertes cuando la sala aprieta
   const chord=easy?(chorus?.12:0):chorus?.36:bar<8?0:.08+p*.24;
   if(at(s).size<maxAt&&(k==='D'||w>=2)&&r()<chord)place(false);
  }
  return out;
 }

 function createGame({onsets,seed=1,floor=0,easy=false}){
  let id=0;const chart=buildChart(onsets,seed,floor,easy).map(n=>({...n,id:id++,max:n.plates,state:'live',from:null}));
  return{beat:-4,chart,foes:chart.slice(),nextId:id,seed,floor,easy,hp:HP,maxHp:HP,boss:easy?BOSS_HP*.4:BOSS_HP,maxBoss:easy?BOSS_HP*.4:BOSS_HP,combo:0,best:0,charge:[0,0,0,0],fires:[0,0,0,0],hits:0,perfects:0,misses:0,empties:0,dealt:0,hitDealt:0,muted:false,over:null,events:[],pending:[],errors:[]};
 }
 const win=g=>(g.easy?.17:.135)*BPM/60,fine=g=>(g.easy?.08:.055)*BPM/60;
 const mult=g=>1+Math.min(4,Math.floor(g.combo/15))*.25;
 const emit=(g,t,d={})=>g.events.push({t,beat:g.beat,...d});
 const visible=(g,f)=>f.state==='live'&&f.b-g.beat<APPROACH&&f.b-g.beat>-win(g);
 function hurtBoss(g,d){if(g.over)return;g.boss=Math.max(0,g.boss-d);g.dealt+=d;if(g.boss<=0)end(g,'won');}
 function end(g,why){if(g.over)return;g.over=why;emit(g,'end',{why});}
 function kill(g,f,by){f.state='dead';emit(g,'kill',{f,by,l:f.l});}

 // Un punto de daño de arma: quita una placa o mata
 function zap(g,f,by){if(f.state!=='live')return false;if(f.plates>0){f.plates--;if(f.plates===0&&f.type!=='wall')f.to=f.l;emit(g,'crack',{f,by});return true;}kill(g,f,by);return true;}
 // Retrasa a un enemigo. Si cae encima de otro, chocan
 function shove(g,f,beats){const to=f.b+beats,other=g.foes.find(o=>o!==f&&o.state==='live'&&o.l===f.l&&Math.abs(o.b-to)<.4);
  if(other){emit(g,'crash',{f,other});kill(g,f,'ice');zap(g,other,'ice');return;}
  f.from={b0:g.beat,p0:(f.b-g.beat)/APPROACH,l:f.l,b1:Math.min(to,g.beat+1)};f.b=to;emit(g,'shove',{f});}
 function shoot(g,l){
  const w=WEAPONS[l],lane=g.foes.filter(f=>f.l===l&&visible(g,f));let n=0;g.fires[l]++;emit(g,'shot',{l,id:w.id,targets:lane.slice()});
  lane.forEach(f=>{if(zap(g,f,w.id))n++;});const left=lane.filter(f=>f.state==='live');
  if(w.id==='fire')left.forEach(f=>g.pending.push({b:g.beat+1,f}));
  if(w.id==='ice')left.sort((a,b)=>b.b-a.b).forEach(f=>shove(g,f,2));
  if(w.id==='bolt')for(let k=0;k<4;k++){if(k===l)continue;const f=g.foes.filter(q=>q.l===k&&visible(g,q)).sort((a,b)=>a.b-b.b)[0];if(f){emit(g,'arc',{from:l,f});if(zap(g,f,'bolt'))n++;}}
  if(w.id==='wind')g.foes.filter(f=>f.l!==l&&visible(g,f)&&f.b-g.beat<APPROACH*.45).forEach(f=>{if(zap(g,f,'wind'))n++;});
  g.hp=Math.min(g.maxHp,g.hp+3);hurtBoss(g,DMG.shot+DMG.shotFoe*n);
 }
 function press(g,l,beat=g.beat){
  if(g.over)return null;
  let f=null;for(const q of g.foes)if(q.state==='live'&&q.l===l&&Math.abs(q.b-beat)<win(g)&&(!f||q.b<f.b))f=q;
  if(!f){if(g.combo>0)emit(g,'break');g.combo=0;g.empties++;emit(g,'empty',{l});return null;}
  const err=beat-f.b,perfect=Math.abs(err)<fine(g);g.errors.push(err*60/BPM);
  g.combo++;g.best=Math.max(g.best,g.combo);g.hits++;if(perfect)g.perfects++;g.muted=false;
  const d=(perfect?DMG.perfect:DMG.good)*mult(g);g.hitDealt+=d;
  emit(g,'hit',{f,l,perfect,err,d,plate:f.plates>0});
  if(f.plates>0){
   const from={b0:beat,p0:0,l:f.l,b1:f.b+1,up:1};
   if(f.type==='split'){const t={...f,id:g.nextId++,plates:0,max:0,l:f.to,b:f.b+1,from:{...from},small:true};g.foes.push(t);f.small=true;}
   else if(f.type==='jump')f.l=f.to;
   f.plates--;f.b+=1;f.from=from;emit(g,'bounce',{f});
  }else kill(g,f,'hit');
  hurtBoss(g,d);
  if(!g.over&&++g.charge[l]>=WEAPONS[l].need){g.charge[l]=0;shoot(g,l);}
  return perfect?'perfect':'good';
 }
 function step(g,beat){
  if(g.over)return;g.beat=beat;
  g.pending=g.pending.filter(p=>{if(p.b>beat)return true;if(p.f.state==='live'){emit(g,'burn',{f:p.f});zap(g,p.f,'fire');}return false;});
  for(const f of g.foes)if(f.state==='live'&&beat-f.b>win(g)){f.state='missed';g.misses++;g.combo=0;g.muted=true;g.hp=Math.max(0,g.hp-HURT*(g.easy?.5:1));emit(g,'miss',{f,l:f.l});if(g.hp<=0){end(g,'dead');return;}}
  if(g.foes.length>60)g.foes=g.foes.filter(f=>f.state==='live');
  if(beat>=BEATS+1)end(g,'time');
 }
 // Cuántos golpes normales de este jugador faltaban para ganar
 const missing=g=>Math.max(1,Math.ceil(g.boss/Math.max(2,g.hits?g.hitDealt/g.hits:2)));
 return{BPM,BEATS,APPROACH,FOES,WEAPONS,FLOORS,BOSS_HP,buildChart,createGame,press,step,visible,mult,missing,rng};
})();
if(typeof module!=='undefined')module.exports=RULES;
