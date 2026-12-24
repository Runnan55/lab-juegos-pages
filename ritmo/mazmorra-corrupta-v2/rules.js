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
 // Invitados: cada partida trae dos de estos, uno nuevo por sala; los dos vuelven con el Tragón.
 // Gusano (worm): se mantiene la tecla de la cabeza a la cola. Trío: tres golpes seguidos en el mismo carril.
 // Bomba: a tiempo revienta y daña a los vecinos; si se escapa quita el doble
 const GUESTS=['worm','trio','bomb'];
 function guests(seed){const r=rng(seed*7+3),a=GUESTS.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,2);}
 // from: compás en que entra; intro: dos compases a solas para conocerlo
 // met: cuántos invitados ya se presentaron (depende del camino). Con el jefe solo vuelven los conocidos
 const guestsFor=(stage,g,met=stage<2?stage:2)=>stage===3?[{type:g[0],from:2},{type:g[1],from:4}].slice(0,Math.max(1,met)):!met?[{type:g[0],from:11,intro:true}]:met===1?[{type:g[0],from:1.5},{type:g[1],from:5,intro:true}]:[{type:g[0],from:1.5},{type:g[1],from:3}];
 const WEAPONS=[
  {id:'fire',need:9},  // 1 de daño a su carril y quema a quien sobreviva
  {id:'ice',need:9},   // 1 de daño a su carril y retrasa dos tiempos a quien sobreviva
  {id:'bolt',need:8},  // 1 de daño a su carril y al más cercano de los otros
  {id:'wind',need:11}  // 1 de daño a su carril y a todos los que estén cerca
 ];
 // Héroes: dos por carril, cada uno con su forma de atacar. val = [común, raro]; el legendario suma una copia
 // que repite el ataque un tiempo después
 const HEROES={
  archer:{l:0,need:9,val:[1,2]},      // atraviesa su carril entero; raro: quita dos placas
  bard:{l:0,need:10,val:[2,4]},       // toca al primero de cada carril y carga a los demás
  mage:{l:1,need:9,val:[1,1.8]},      // explosión en tres carriles donde haya más enemigos; raro: más grande
  necro:{l:1,need:9,val:[2,3]},       // elimina de golpe a los que más placas tienen y cura
  rogue:{l:2,need:8,val:[4,6]},       // salta entre los más cercanos
  bomber:{l:2,need:9,val:[2.6,1.4]},  // un tiempo después revienta todo lo lejano; raro: también lo medio
  warrior:{l:3,need:11,val:[1,2]},    // barre lo cercano y da escudo que perdona fallos
  paladin:{l:3,need:12,val:[8,14]}    // cura y quita una placa a todos los que llevan
 },TEAM=['archer','mage','rogue','warrior'].map(id=>({id,rar:0})),MAXSHIELD=3;
 // Botín de la puerta: tres cartas de carriles distintos. Siempre hay al menos una mejora y un héroe nuevo, y nunca se pierde rareza
 function loot(seed,stage,team,luck=0){
  const r=rng(seed*13+stage+900),lanes=[0,1,2,3];for(let i=3;i>0;i--){const j=Math.floor(r()*(i+1));[lanes[i],lanes[j]]=[lanes[j],lanes[i]];}
  return lanes.slice(0,3).map((l,i)=>{const now=team[l],swap=i===1||i===2&&r()<.5;return{l,id:swap?Object.keys(HEROES).find(k=>HEROES[k].l===l&&k!==now.id):now.id,rar:Math.min(2,now.rar+1+luck),swap};}).sort((a,b)=>a.l-b.l);
 }
 // Reliquias (pasivas): valor en [común, raro, legendario]. g.perks = {id: rareza}
 const PERKS={
  streak:[10,8,6],    // cada N Perfectos el siguiente ataque sale doble; fallar lo reinicia
  fast:[1.5,1.25,1],  // los golpes Rápidos cargan y pegan completo; fallar quita N veces más vida (legendario: sin castigo)
  off:[2,2.5,3],      // los de contratiempo cargan por N; el resto, algo menos
  last:[40,55,70],    // con menos de N de vida se carga el doble
  bowl:[4,3,2],       // cada N monstruos que tumbas, el que sale volando golpea a otro del carril de al lado
  echo:[3,4,5],       // al atacar, el héroe de la tecla siguiente gana N de carga
  spikes:[1,2,3]      // da escudos al entrar en la sala y, al gastar uno, quita N placas a todo lo cercano
 },perk=(g,id)=>g.perks&&g.perks[id]!=null?PERKS[id][g.perks[id]]:0;
 // Tres reliquias distintas. step: 0 al empezar, 1 y 2 en las puertas. Una repetida solo sale si sube de rareza
 function perkCards(seed,step,owned={},gold=false){
  const r=rng(seed*17+step+300),odds=gold?[0,0]:[[.8,.2],[.45,.42],[.2,.45],[.05,.4]][Math.min(3,step)],ids=Object.keys(PERKS).filter(k=>!(owned[k]>1));
  for(let i=ids.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
  return ids.slice(0,3).map(id=>{const z=r(),rar=z<odds[0]?0:z<odds[0]+odds[1]?1:2,up=owned[id]!=null;return{id,rar:up?Math.min(2,Math.max(rar,owned[id]+1)):rar,up};});
 }
 // Mapa: tres paradas y el jefe. La primera es fija; en las otras dos se elige entre las que conecta el camino.
 // kind: normal, hard (más monstruos, mejores cartas), rest, chest (reliquia legendaria por vida) o mystery (real dice qué es)
 const LINKS=[[0,1],[0,1,2],[1,2]],STOPS=3,REST=40,TOLL=30,fight=n=>n.kind==='normal'||n.kind==='hard';
 function makeMap(seed){
  const r=rng(seed*19+41),pick=a=>a[Math.floor(r()*a.length)],mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const node=(kind,prize)=>{const n={kind,prize:kind==='normal'||kind==='hard'?prize:null};if(kind==='mystery'){const z=r();n.real=node(z<.35?'hard':z<.55?'normal':z<.75?'rest':'chest',pick(['hero','relic']));n.real.luck=1;}if(kind==='hard')n.luck=1;return n;};
  const row=kinds=>{const p=mix(['hero','relic']);let i=0;return mix(kinds.map(k=>node(k,p[i++%2])));},open=a=>LINKS.every(l=>l.some(j=>fight(a[j])));
  const a=row(['normal','hard',pick(['rest','chest','mystery'])]);let b;do b=row([pick(['normal','hard']),'rest',pick(['mystery','chest','hard','normal'])]);while(!open(b));
  return[[node('normal','hero')],a,b];
 }
 const exits=(map,stage,at)=>stage+1>=STOPS?[]:stage<0?[0]:stage===0?[0,1,2]:LINKS[at];
 // Cartas de una parada y lo que hace cada una. run={hp,team,perks}
 function prizeCards(seed,stage,node,run){
  if(node.kind==='chest')return perkCards(seed,stage+1,run.perks,true).map(c=>({...c,relic:true,toll:TOLL}));
  if(node.kind==='rest'){const r=rng(seed*23+stage),up=[0,1,2,3].filter(l=>run.team[l].rar<2).sort((a,b)=>run.team[a].rar-run.team[b].rar||a-b);while(up.length>2)up.splice(Math.floor(r()*up.length),1);return[{heal:REST,rar:0},...up.sort((a,b)=>a-b).map(l=>({l,id:run.team[l].id,rar:run.team[l].rar+1,swap:false}))];}
  return node.prize==='relic'?perkCards(seed,stage+1+(node.luck||0),run.perks).map(c=>({...c,relic:true})):loot(seed,stage,run.team,node.luck||0);
 }
 function take(run,c){
  if(!c)return run;const o={...run};if(c.heal)o.hp=Math.min(HP,run.hp+c.heal);else if(c.relic){o.perks={...run.perks,[c.id]:c.rar};if(c.toll)o.hp=Math.max(1,run.hp-c.toll);}
  else{o.team=run.team.slice();o.team[c.l]={id:c.id,rar:c.rar};if(c.swap&&run.charge){o.charge=run.charge.slice();o.charge[c.l]=0;}}return o;
 }
 // Pisos: cambian qué enemigo abunda
 const FLOORS=[
  {id:'ruins',mix:{horn:5,jump:2,split:2,wall:1}},
  {id:'forge',mix:{horn:2,jump:5,split:2,wall:2}},
  {id:'roots',mix:{horn:2,jump:2,split:5,wall:2}}
 ];
 const DMG={fast:1,good:2,perfect:3,shot:12,shotFoe:3},BOSS_HP=1580,HP=100,HURT=5;
 const rng=seed=>{let a=(seed*2654435761)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};

 // El Tragón: gira cada 4 compases. Los rodillos paran uno por tiempo y el resultado decide la frase siguiente.
 // Mientras gira baja la bola de la palanca: con un Perfecto se traba y el ataque sale debilitado
 const PHRASE=16,SLOT={hp:1570,teamHp:1710,relicHp:1880,jam:30,coinHeal:1,hazards:['skull','eye','gem']};
 function slotSpins(seed){
  const r=rng(seed+500),mixed=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  // Siempre hay un respiro de monedas tras dos ataques; el orden de los ataques cambia con la semilla
  const a=mixed(['skull','eye']),b=mixed(['gem',a[0]]),c=mixed(SLOT.hazards);
  return[a[0],a[1],'coin',b[0],b[1],'coin',c[0],c[1],'coin',c[2],'jackpot'].map((attack,i)=>({i,phrase:i+1,attack,start:(i+1)*PHRASE,lane:attack==='coin'?-1:Math.floor(r()*4),jam:false,stage:0}));
 }
 const spinAt=sp=>sp.start-9,stopAt=(sp,i)=>sp.start-8+i; // el primer enemigo de la frase asoma en start-5

 // Salas normales: se superan aguantando hasta el final. level: de cuán lleno empieza a cuán lleno acaba (menos = más enemigos)
 const ROOMS=[
  {id:'cells',beats:88,hurt:3,level:[2.6,2],bounce:.42,cap:[1,2],chord:.06,mix:{horn:5,jump:4,split:0,wall:0},open:[['horn',0],['jump',7]]},
  {id:'foundry',beats:88,hurt:4,level:[1.95,1.25],bounce:.5,cap:[2,3],chord:.26,mix:{horn:3,jump:2,split:4,wall:3},open:[['horn',0],['jump',0],['split',2],['wall',9]]},
  {id:'crypt',beats:88,hurt:4,level:[1.8,1.2],bounce:.52,cap:[2,3],chord:.26,mix:{horn:2,jump:4,split:3,wall:3},open:[['horn',0],['jump',0],['split',0],['wall',0]]}
 ],HEAL=25; // vida que se recupera al cruzar la puerta

 ROOMS.forEach((m,i)=>m.i=i);
 const HARD=ROOMS.map(m=>({...m,hard:true,hurt:m.hurt+1,bounce:m.bounce+.12,level:m.level.map(v=>v-.35)}));

 // Reparte enemigos sobre los golpes reales de la batería. Reserva los huecos donde vuelve cada rebote
 function buildChart(onsets,seed,floor,easy,spins,hall,known,guest=[]){
  const END=hall?hall.beats:BEATS,r=rng(seed+1),busy=new Map(),out=[],strong=new Map(onsets.map(o=>[o[0],o]));
  const at=s=>busy.get(s)||busy.set(s,new Set()).get(s),free=(s,l)=>s<END*2-1&&!at(s).has(l)&&!at(s-1).has(l)&&!at(s+1).has(l);
  const maxAt=2;let last=-1,bounceUntil=[],wormEnd=-9,lastGuest=-9;
  // Hueco reservado para la bola de la palanca, justo cuando para el último rodillo
  if(spins)for(const sp of spins)if(sp.lane>=0){const q=(sp.start-6)*2;at(q).add(sp.lane);out.push({b:q/2,l:sp.lane,type:'lever',plates:0,to:sp.lane,spin:-1});}
  for(const[s,w,k]of onsets){
   const bar=s/8,p=s/(END*2),chorus=bar>=17&&bar<21||bar>=26&&bar<30||bar>=41;
   if(s>=END*2-2)break;
   // Densidad: sube por fases y respira tras cada estribillo
   const spin=spins&&spins.find(q=>q.phrase===Math.floor(bar/4)),atk=spin?spin.attack:null,horde=atk==='skull'||atk==='jackpot';let extra=false;
   const base=hall?hall.level[0]+(hall.level[1]-hall.level[0])*p+(easy?.6:0):easy?(bar<8?2.6:chorus?1.6:2.4):bar<2?2.2:chorus?.6:bar<17?1.95-bar*.03:bar<30?1.9:1.2-p*.7;
   const level=atk?base-(horde?(easy?.6:1):atk==='coin'?.7:0):base;
   if(w<level&&r()>.2)continue;extra=horde&&w<base;
   if(at(s).size>=maxAt)continue;
   // Graves a la mano izquierda, agudos a la derecha, con algo de mezcla
   let lanes=k==='R'?[2,3]:[0,1];if(r()<.28)lanes=lanes.map(l=>3-l);if(r()<.5)lanes.reverse();lanes=lanes.concat([0,1,2,3].filter(l=>!lanes.includes(l)));
   const place=(allowBounce)=>{
    const l=lanes.find(q=>free(s,q)&&(q!==last||r()<.2))??lanes.find(q=>free(s,q));if(l==null)return false;
    let type='horn',plates=0,to=l;
    // Invitados: en su presentación salen solos y seguidos; después, salpicados
    // Nadie se queda sin salir: al que falta se le da prioridad
    const seen=t=>out.reduce((a,n)=>a+(n.type===t&&!n.part),0),intro=guest.find(q=>q.intro&&bar>=q.from&&(bar<q.from+2||seen(q.type)<2)),due=guest.find(q=>bar>=q.from+3&&!seen(q.type)),pool=intro?[intro]:due?[due]:guest.filter(q=>bar>=q.from);
    if(pool.length&&allowBounce&&!extra&&atk!=='coin'&&s-lastGuest>(intro?3:7)&&r()<(intro||due?.85:easy?.16:.24)){
     const g=pool[Math.floor(r()*pool.length)].type,room=(n)=>{for(let i=1;i<=n;i++)if(at(s+i).size>=maxAt||!free(s+i,l))return false;return true;};
     let ok=false;
     if(g==='bomb'){at(s).add(l);out.push({b:s/2,l,type:g,plates:0,to:l,spin:spin?spin.i:-1});ok=true;}
     if(g==='worm'){const n=r()<.6||easy?4:6;if(s>=wormEnd&&room(n)){for(let i=0;i<=n;i++)at(s+i).add(l);out.push({b:s/2,l,type:g,plates:0,to:l,len:n/2,spin:spin?spin.i:-1});wormEnd=s+n+2;ok=true;}}
     // Mientras cae el trío no hay nada más que pulsar
     if(g==='trio'){const gap=easy?.5:.25,n=gap*4;if(at(s).size===0&&room(n)&&[...Array(n)].every((_,i)=>at(s+i+1).size===0)){for(let i=0;i<=n;i++)at(s+i).add(l).add(-1);for(let i=0;i<3;i++)out.push({b:s/2+i*gap,l,type:g,plates:0,to:l,part:i,gap,group:s,spin:spin?spin.i:-1});ok=true;}}
     if(ok){lastGuest=s;last=l;return true;}
    }
    if(intro)allowBounce=false;
    bounceUntil=bounceUntil.filter(b=>b>s);const cap=hall?(easy?1:hall.cap[p<.4?0:1]):(bar<6?1:bar<17?2:easy?2:3)+(atk==='gem'?1:0);
    if(atk==='coin')type='coin';
    else if(allowBounce&&!extra&&bar>=1.5&&bounceUntil.length<cap&&r()<(easy?.3:hall?hall.bounce:.46)*(atk==='gem'?1.8:atk==='eye'?1.3:1)){
     // Cada truco se presenta solo antes de mezclarse
     const open=(hall?hall.open:known?[['horn',0],['jump',0],['split',0],['wall',0]]:[['horn',0],['jump',6],['split',12],['wall',18]]).filter(q=>bar>=q[1]),mix=hall?hall.mix:FLOORS[floor].mix,fresh=open[open.length-1];
     let pick;if(fresh[1]>0&&bar-fresh[1]<2)pick=fresh[0];else{let z=r()*open.reduce((a,q)=>a+mix[q[0]],0);pick=open.find(q=>(z-=mix[q[0]])<=0)[0];}
     if(atk==='eye'&&bar>=6&&r()<.6)pick='jump'; // la mirada los cambia de carril
     if(atk==='gem'&&bar>=18&&r()<.4)pick='wall';
     const near=[l-1,l+1].filter(q=>q>=0&&q<4&&at(s+2).size<maxAt&&free(s+2,q)),f=FOES[pick];
     const room=n=>{for(let i=1;i<=n;i++)if(at(s+i*2).size>=maxAt||!free(s+i*2,l))return false;return true;};
     if(f.trick==='jump'&&near.length){type=pick;plates=1;to=near[Math.floor(r()*near.length)];}
     else if(f.trick==='split'&&near.length&&at(s+2).size===0&&room(1)){type=pick;plates=1;to=near[Math.floor(r()*near.length)];}
     else if(f.trick==='none'&&room(f.plates)){type=pick;plates=f.plates;}
    }
    at(s).add(l);if(plates){if(type==='split'){at(s+2).add(l);at(s+2).add(to);}else for(let i=1;i<=plates;i++)at(s+i*2).add(to);bounceUntil.push(s+plates*2);}
    out.push(spins?{b:s/2,l,type,plates,to,spin:spin?spin.i:-1,extra:extra||!allowBounce&&horde}:{b:s/2,l,type,plates,to});last=l;return true;};
   place(true);
   // Dobles en los golpes fuertes cuando la sala aprieta
   const chord=hall?(easy?0:hall.chord*(.4+p)):easy?(chorus?.12:0):chorus?.36:bar<8?0:.08+p*.24,pair=chord+(horde?(easy?.1:.2):0);
   if(at(s).size<maxAt&&(k==='D'||w>=2)&&r()<pair)place(false);
  }
  return spins?out.sort((a,b)=>a.b-b.b):out;
 }

 function createGame({alts,onsets,seed=1,floor=0,easy=false,slot=false,room=-1,hard=false,known=false,guests:guest=[],hp:life=HP,combo=0,best=combo,charge=[0,0,0,0],team=null,perks=null,coach=false,meal=null}){
  let id=0;const spins=slot?slotSpins(seed):null,hp=(slot?(perks?SLOT.relicHp:team?SLOT.teamHp:SLOT.hp):BOSS_HP)*(easy?.4:1),rm=(hard?HARD:ROOMS)[room]||null,chart=(coach?[]:buildChart(onsets,seed,floor,easy,spins,rm,known,guest)).map(n=>({...n,id:id++,max:n.plates,state:'live',from:null}));
  return{beat:-4,chart,foes:chart.slice(),nextId:id,seed,floor,easy,room:rm,beats:coach?1e9:rm?rm.beats:BEATS,coach:coach?{i:0,tries:0,wave:false,ok:null,at:-9}:null,hp:life,maxHp:HP,fasts:0,kills:0,kinds:{},alts:alts||{},meal:meal||{},lastEmpty:[-9,-9,-9,-9],boss:hp,maxBoss:hp,spins,jams:0,coins:0,combo,best,team,perks,streak:0,double:false,bowls:0,procs:{},shield:perks&&perks.spikes!=null?1+(perks.spikes>1):0,blocks:0,held:[null,null,null,null],spared:-1,charge:charge.slice(),fires:[0,0,0,0],hits:0,perfects:0,misses:0,empties:0,dealt:0,hitDealt:0,muted:false,over:null,events:[],pending:[],errors:[]};
 }
 const win=g=>(g.easy?.17:.135)*BPM/60,fine=g=>(g.easy?.08:.055)*BPM/60;
 // Zona larga: se puede golpear hasta medio tiempo antes. Pega menos que hacerlo en la línea
 const early=g=>g.easy?.6:.5;
 const mult=g=>1+Math.min(4,Math.floor(g.combo/15))*.25;
 const emit=(g,t,d={})=>g.events.push({t,beat:g.beat,...d});
 const visible=(g,f)=>f.state==='live'&&f.b-g.beat<APPROACH&&f.b-g.beat>-win(g);
 function hurtBoss(g,d){if(g.over||g.room)return;g.boss=Math.max(0,g.boss-d);g.dealt+=d;if(g.boss<=0)end(g,'won');}
 function end(g,why){if(g.over)return;g.over=why;emit(g,'end',{why});}
 // Una reliquia hace su efecto
 const proc=(g,id,d={})=>{g.procs[id]=(g.procs[id]||0)+1;emit(g,'perk',{id,...d});};
 const offbeat=f=>{const b=f.group!=null?f.group/2:f.b;return Math.abs(b%1)>.25;};
 // Carga que da un golpe: Rápido vale la mitad, salvo con Manos rápidas
 function gain(g,l,f,fast){let c=fast&&!perk(g,'fast')?.5:1;const o=perk(g,'off'),h=perk(g,'last');
  if(fast&&c===1)proc(g,'fast',{l});if(o){if(offbeat(f)){c*=o;proc(g,'off',{l});}else c*=.8;}if(h&&g.hp<h){c*=2;proc(g,'last',{l});}
  g.charge[l]+=c;if(!g.over&&g.charge[l]>=need(g,l)){g.charge[l]=0;shoot(g,l);}}
 function flawless(g,l){const n=perk(g,'streak');if(n&&!g.double&&++g.streak>=n){g.streak=0;g.double=true;proc(g,'streak',{l});}}
 function kill(g,f,by){f.state='dead';g.kills++;g.kinds[f.type]=(g.kinds[f.type]||0)+1;if(f.type==='coin'){g.coins++;g.hp=Math.min(g.maxHp,g.hp+SLOT.coinHeal);}emit(g,'kill',{f,by,l:f.l});if(f.type==='bomb'&&!f.dud)blast(g,f);
  const n=perk(g,'bowl');if(n&&by==='hit'&&++g.bowls>=n){const o=g.foes.filter(o=>o!==f&&target(g,o)&&Math.abs(o.l-f.l)===1).sort((a,b)=>a.b-b.b)[0];if(o){g.bowls=0;proc(g,'bowl',{l:f.l,from:f,f:o});zap(g,o,'bowl');hurtBoss(g,5);}}}
 // La bomba alcanza a los carriles vecinos hasta dos tiempos y medio más atrás. Puede encadenar otras bombas
 function blast(g,f){const q=g.foes.filter(o=>o!==f&&target(g,o)&&Math.abs(o.l-f.l)<=1&&Math.abs(o.b-f.b)<=2.5);emit(g,'blast',{f,l:f.l,n:q.length});q.forEach(o=>zap(g,o,'bomb'));hurtBoss(g,DMG.shotFoe*(1+q.length));}

 // Trabar la palanca: el último rodillo falla y la frase que viene pierde fuerza
 function jam(g,b){const sp=g.spins.find(q=>q.start-6===b);if(!sp||sp.jam)return;sp.jam=true;g.jams++;let n=0;
  if(sp.attack==='skull'||sp.attack==='jackpot')g.foes=g.foes.filter(f=>!(f.spin===sp.i&&f.extra));
  else for(const f of g.foes)if(f.spin===sp.i&&f.plates&&n++%2===0){f.plates=0;f.max=0;f.to=f.l;}
  emit(g,'jam',{sp});hurtBoss(g,SLOT.jam);}
 // Las armas no tocan la bola: ese golpe es del jugador
 const target=(g,f)=>visible(g,f)&&f.type!=='lever';
 // Un punto de daño de arma: quita una placa o mata
 function zap(g,f,by){if(f.state!=='live')return false;if(f.plates>0){f.plates--;if(f.plates===0&&f.type!=='wall')f.to=f.l;emit(g,'crack',{f,by});return true;}kill(g,f,by);return true;}
 // Retrasa a un enemigo. Si cae encima de otro, chocan
 function shove(g,f,beats){const to=f.b+beats,other=g.foes.find(o=>o!==f&&o.state==='live'&&o.l===f.l&&Math.abs(o.b-to)<.4);
  if(other){emit(g,'crash',{f,other});kill(g,f,'ice');zap(g,other,'ice');return;}
  f.from={b0:g.beat,p0:(f.b-g.beat)/APPROACH,l:f.l,b1:Math.min(to,g.beat+1)};f.b=to;emit(g,'shove',{f});}
 const need=(g,l)=>g.team?HEROES[g.team[l].id].need+(g.alts.warrior&&g.team[l].id==='warrior'?4:0)-(g.meal.need||0):WEAPONS[l].need;
 // Ataque de un héroe. echo: la copia del legendario, que pega la mitad al jefe
 function cast(g,l,{id,rar},echo=false,twin=false){
  if(g.over)return;const v=HEROES[id].val[Math.min(1,rar)],alt=!!g.alts[id],all=g.foes.filter(f=>target(g,f)).sort((a,b)=>a.b-b.b||a.l-b.l),live=f=>f.state==='live',ev={l,id,rar,echo,twin,alt,targets:[]};let hit=[],extra=0;
  // alt: el otro ataque de la Herrería. Cambia la forma, no la fuerza
  if(id==='archer'){hit=all.filter(f=>f.l===l);if(alt){const n=k=>all.filter(f=>f.l===k).length,k=[l-1,l+1].filter(k=>k>=0&&k<4).sort((a,b)=>n(b)-n(a))[0];ev.l2=k;hit=hit.slice(0,3).concat(all.filter(f=>f.l===k).slice(0,3));}}
  if(id==='bard'){hit=[0,1,2,3].map(k=>all.find(f=>f.l===k)).filter(Boolean);if(!echo)for(let k=0;k<4;k++)if(alt?k===(l+1)%4:k!==l)g.charge[k]=Math.max(g.charge[k],Math.min(need(g,k)-1,g.charge[k]+(alt?v*3:v)));}
  if(id==='mage'){for(const c of all){const q=all.filter(f=>alt?f.l===c.l&&Math.abs(f.b-c.b)<=v*2:Math.abs(f.l-c.l)<=1&&Math.abs(f.b-c.b)<=v);if(q.length>hit.length){hit=q;ev.at={l:c.l,b:c.b};}}}
  if(id==='necro')hit=all.slice().sort((a,b)=>b.plates-a.plates||a.b-b.b).slice(0,v+alt);
  if(id==='rogue')hit=alt?all.slice(-v-1).reverse():all.slice(0,v);
  if(id==='bomber')hit=[];
  if(id==='warrior'){hit=all.filter(f=>f.b-g.beat<APPROACH*(alt?.2:.45));if(!echo)g.shield=Math.min(MAXSHIELD,g.shield+v+alt);}
  if(id==='paladin'){hit=all.filter(f=>f.plates>0);if(alt&&!echo)g.shield=Math.min(MAXSHIELD,g.shield+1+Math.min(1,rar));}
  ev.targets=hit.slice();emit(g,'shot',ev);
  if(id==='rogue')hit.forEach((f,i)=>emit(g,'arc',{from:l,prev:hit[i-1],f}));
  if(!alt&&(id==='paladin'&&!echo||id==='necro'))g.hp=Math.min(g.maxHp,g.hp+(id==='necro'?1.5*hit.length:v));
  for(const f of hit){if(id==='necro'){if(live(f))kill(g,f,id);}else{zap(g,f,id);if((id==='archer'&&rar||id==='mage'&&alt)&&live(f))zap(g,f,id);}}
  if(id==='bomber'){ev.b=g.beat+1;g.pending.push({b:g.beat+1,run(){const q=g.foes.filter(f=>target(g,f)&&(alt?f.b-g.beat<(rar?3.2:2.4):f.b-g.beat>v));emit(g,'boom',{l,echo,from:v,near:alt});q.forEach(f=>zap(g,f,id));hurtBoss(g,DMG.shotFoe*q.length);}});extra=1;}
  if(!echo)g.hp=Math.min(g.maxHp,g.hp+2);hurtBoss(g,(DMG.shot+5*Math.min(1,rar))/(echo?2:1)+DMG.shotFoe*(hit.length+extra));
  if(rar>1&&!echo&&!twin)g.pending.push({b:g.beat+1,run:()=>cast(g,l,{id,rar},true)});
 }
 function shoot(g,l){
  if(g.team){const h=g.team[l],e=perk(g,'echo'),k=(l+1)%4;g.fires[l]++;cast(g,l,h);
   if(g.double&&!g.over){g.double=false;g.pending.push({b:g.beat+.5,run:()=>cast(g,l,h,false,true)});}
   if(e&&!g.over){g.charge[k]=Math.max(g.charge[k],Math.min(need(g,k)-1,g.charge[k]+e));proc(g,'echo',{l,to:k});}return;}
  const w=WEAPONS[l],lane=g.foes.filter(f=>f.l===l&&target(g,f));let n=0;g.fires[l]++;emit(g,'shot',{l,id:w.id,targets:lane.slice()});
  lane.forEach(f=>{if(zap(g,f,w.id))n++;});const left=lane.filter(f=>f.state==='live');
  if(w.id==='fire')left.forEach(f=>g.pending.push({b:g.beat+1,f}));
  if(w.id==='ice')left.sort((a,b)=>b.b-a.b).forEach(f=>shove(g,f,2));
  if(w.id==='bolt')for(let k=0;k<4;k++){if(k===l)continue;const f=g.foes.filter(q=>q.l===k&&target(g,q)).sort((a,b)=>a.b-b.b)[0];if(f){emit(g,'arc',{from:l,f});if(zap(g,f,'bolt'))n++;}}
  if(w.id==='wind')g.foes.filter(f=>f.l!==l&&target(g,f)&&f.b-g.beat<APPROACH*.45).forEach(f=>{if(zap(g,f,'wind'))n++;});
  g.hp=Math.min(g.maxHp,g.hp+3);hurtBoss(g,DMG.shot+DMG.shotFoe*n);
 }
 function press(g,l,beat=g.beat){
  if(g.over)return null;
  let f=null;for(const q of g.foes)if(q.state==='live'&&q.l===l&&beat-q.b<win(g)&&q.b-beat<(q.type==='lever'?win(g):early(g))&&(!f||q.b<f.b))f=q;
  if(!f){if(g.combo>0)emit(g,'break');g.combo=0;g.streak=0;g.empties++;
   // Aporrear cuesta vida: dos golpes al aire seguidos en el mismo carril
   const spam=beat-g.lastEmpty[l]<1;g.lastEmpty[l]=beat;emit(g,'empty',{l,spam});if(spam&&!g.coach){g.hp=Math.max(0,g.hp-2);if(g.hp<=0)end(g,'dead');}return null;}
  const err=beat-f.b,perfect=Math.abs(err)<fine(g),fast=err<=-win(g),p=Math.max(0,-err)/APPROACH;if(fast)g.fasts++;else g.errors.push(err*60/BPM);
  g.combo++;g.best=Math.max(g.best,g.combo);g.hits++;if(perfect){g.perfects++;flawless(g,l);}g.muted=false;
  const d=(perfect?DMG.perfect:fast&&!perk(g,'fast')?DMG.fast:DMG.good)*mult(g);g.hitDealt+=d;
  emit(g,'hit',{f,l,perfect,fast,p,err,d,plate:f.plates>0});
  if(f.plates>0){
   const from={b0:beat,p0:p,l:f.l,b1:f.b+1,up:1};
   if(f.type==='split'){const t={...f,id:g.nextId++,plates:0,max:0,l:f.to,b:f.b+1,from:{...from},small:true};g.foes.push(t);f.small=true;}
   else if(f.type==='jump')f.l=f.to;
   f.plates--;f.b+=1;f.from=from;emit(g,'bounce',{f});
  }else if(f.type==='worm'){f.state='held';f.end=f.b+f.len;g.held[l]=f;}
  else {f.hitP=p;f.dud=fast;kill(g,f,'hit');}
  if(f.type==='lever'&&perfect)jam(g,f.b);
  hurtBoss(g,d);
  gain(g,l,f,fast); // golpear en la línea carga el doble
  return perfect?'perfect':fast?'fast':'good';
 }
 // Soltar la tecla: solo importa con un gusano agarrado. Medio tiempo antes de la cola aún vale; antes, se escapa
 function release(g,l,beat=g.beat){const f=g.held[l];if(!f||g.over)return null;const err=beat-f.end;if(err<-early(g)){g.held[l]=null;f.state='missed';fail(g,f,.5);return'drop';}return tail(g,f,err);}
 function tail(g,f,err,auto=false){const l=f.l,perfect=!auto&&Math.abs(err)<fine(g),fast=err<=-win(g);g.held[l]=null;f.hitP=0;
  g.combo++;g.best=Math.max(g.best,g.combo);g.hits++;if(perfect){g.perfects++;flawless(g,l);}if(fast)g.fasts++;
  const d=2*(perfect?DMG.perfect:fast?DMG.fast:DMG.good)*mult(g);g.hitDealt+=d;emit(g,'tail',{f,l,perfect,fast,d});kill(g,f,'hit');hurtBoss(g,d);
  gain(g,l,{b:f.end},fast);return perfect?'perfect':fast?'fast':'good';}
 // Un enemigo se escapa. El escudo de la guerrera perdona: ni vida ni combo (el trío entero cuenta como uno)
 function fail(g,f,k=1){
  if(f.group!=null&&g.spared===f.group)return;
  if(g.shield>0){g.shield--;g.blocks++;if(f.group!=null)g.spared=f.group;emit(g,'block',{f,l:f.l});const s=perk(g,'spikes');if(s){const q=g.foes.filter(o=>target(g,o)&&o.b-g.beat<APPROACH*.6);proc(g,'spikes',{l:f.l});q.forEach(o=>{for(let i=0;i<s;i++)zap(g,o,'spikes');});hurtBoss(g,12*s+DMG.shotFoe*q.length);}return;}
  g.misses++;g.combo=0;g.streak=0;g.muted=true;if(!g.coach)g.hp=Math.max(0,g.hp-(g.room?g.room.hurt:HURT)*(g.easy?.5:1)*(g.meal.hurt||1)*(perk(g,'fast')||1)*k*(f.type==='bomb'?2:f.type==='trio'?.4:1));emit(g,'miss',{f,l:f.l});if(g.hp<=0)end(g,'dead');}
 // Tutorial: cada lección es una tanda de monstruos [carril, tiempo, placas]. No quita vida, y si sale mal se repite.
 // Al tercer intento sigue igual: nadie se queda atascado
 const LESSONS=[
  {id:'hit',need:3,foes:[[0,0],[1,2],[2,4],[3,6]]},
  {id:'plate',need:2,foes:[[1,0,1],[2,4,1]]},
  {id:'off',need:3,foes:[[0,0],[1,1.5],[2,3],[3,4.5]]},
  {id:'hero',fire:0,foes:[[0,0],[0,1],[0,2],[0,4],[0,5],[0,6]]},
  {id:'all',need:0,foes:[[0,0],[2,1],[1,2,1],[3,4],[2,5.5],[0,6],[1,7]]}];
 function teach(g){const c=g.coach;if(g.foes.some(f=>f.state==='live')||g.pending.length)return;
  if(c.wave){const w=LESSONS[c.i],ok=w.fire!=null?g.fires[w.fire]>c.fires:g.kills-c.kills>=w.need;c.ok=ok;c.at=g.beat;c.wave=false;
   if(ok||++c.tries>=3){if(!ok)c.ok=null;c.i++;c.tries=0;}emit(g,'lesson',{ok});if(c.i>=LESSONS.length)return end(g,'won');}
  // La tanda entra en un tiempo par, con margen para leer
  const w=LESSONS[c.i],b=Math.ceil((g.beat+(g.beat<0?7:5.5))/2)*2;c.wave=true;c.kills=g.kills;c.fires=w.fire!=null?g.fires[w.fire]:0;c.empties=g.empties;
  g.charge=g.charge.map((v,l)=>w.fire===l?need(g,l)-3:0);
  for(const[l,at,plates=0]of w.foes)g.foes.push({id:g.nextId++,b:b+at,l,to:l,type:'horn',plates,max:plates,state:'live',from:null});}
 function step(g,beat){
  if(g.over)return;g.beat=beat;if(g.coach){teach(g);if(g.over)return;}
  g.pending=g.pending.filter(p=>{if(p.b>beat)return true;if(p.run){p.run();return false;}if(p.f.state==='live'){emit(g,'burn',{f:p.f});zap(g,p.f,'fire');}return false;});
  if(g.spins)for(const sp of g.spins){if(sp.stage===0&&beat>=spinAt(sp)){sp.stage=1;emit(g,'spin',{sp});}
   while(sp.stage>0&&sp.stage<4&&beat>=stopAt(sp,sp.stage-1)+(sp.stage===3?win(g):0)){emit(g,'reel',{sp,i:sp.stage-1});sp.stage++;}
   if(sp.stage===4&&beat>=sp.start-.5){sp.stage=5;emit(g,'attack',{sp});}}
  // Perder una moneda o la bola no castiga: solo se escapa el premio
  for(const f of g.foes)if(f.state==='live'&&beat-f.b>win(g)&&(f.type==='coin'||f.type==='lever'))f.state='gone';
  for(const f of g.foes)if(f.state==='live'&&beat-f.b>win(g)){f.state='missed';fail(g,f);if(g.over)return;}
  // Quien aguanta de más no pierde nada: el gusano se completa solo
  for(const f of g.held)if(f&&beat-f.end>win(g)){tail(g,f,0,true);if(g.over)return;}
  if(g.foes.length>60)g.foes=g.foes.filter(f=>f.state==='live'||f.state==='held');
  if(beat>=g.beats+(g.room?0:1))end(g,g.room?'won':'time');
 }
 // Cuántos golpes normales de este jugador faltaban para ganar
 const missing=g=>Math.max(1,Math.ceil(g.boss/Math.max(2,g.hits?g.hitDealt/g.hits:2)));
 // Tirada en curso y ataque activo en un momento dado
 const attackAt=(g,beat)=>g.spins&&g.spins.find(q=>beat>=q.start-5&&beat<q.start+PHRASE-5)||null,spinning=(g,beat)=>g.spins&&g.spins.find(q=>beat>=spinAt(q)&&beat<q.start-5)||null;
 return{LESSONS,makeMap,exits,prizeCards,take,fight,STOPS,HARD,PERKS,perk,perkCards,offbeat,GUESTS,guests,guestsFor,release,HEROES,TEAM,loot,need,ROOMS,HEAL,early,win,SLOT,PHRASE,slotSpins,spinAt,stopAt,attackAt,spinning,BPM,BEATS,APPROACH,FOES,WEAPONS,FLOORS,BOSS_HP,buildChart,createGame,press,step,visible,mult,missing,rng};
})();
if(typeof module!=='undefined')module.exports=RULES;
