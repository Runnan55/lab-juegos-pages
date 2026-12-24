// Reglas de la aldea: moneda, edificios, compras y ventas. Sin dibujo ni sonido
const VILLAGE=(()=>{
 const R=typeof RULES!=='undefined'?RULES:require('./rules.js');
 // Piezas que sueltan los monstruos. Los invitados dejan chispas, que son las raras
 const PARTS=['horn','leg','goo','plate','spark'],FROM={horn:'horn',jump:'leg',split:'goo',wall:'plate',worm:'spark',trio:'spark',bomb:'spark'},EACH={horn:25,leg:8,goo:7,plate:8,spark:15},PRICE={horn:6,leg:7,goo:9,plate:13,spark:16};
 // Cada edificio empieza en ruinas (0). Al repararlo (1) funciona; al mejorarlo (2) trae el resto de cosas
 const SPOTS=['tavern','altar','gate','stage','forge','stall'],BUILD={
  tavern:[{gold:25,horn:2},{gold:150,plate:3,horn:6}],
  altar:[{gold:50,leg:3},{gold:170,goo:4,spark:2}],
  forge:[{gold:70,horn:3,leg:2},{gold:200,plate:4,spark:2}],
  stage:[{gold:60,goo:3},{gold:180,leg:6,spark:3}]
 };
 // Lo que ofrece cada uno: nivel que pide y precio. Sin precio, viene con el edificio
 const WARES={
  tavern:[['archer',1],['mage',1],['rogue',1],['warrior',1],['bard',1,{gold:60}],['necro',1,{gold:80,goo:2}],['bomber',2,{gold:120,spark:2}],['paladin',2,{gold:140,plate:3}]],
  altar:[['luck',1],['streak',1],['echo',1,{gold:40}],['bowl',1,{gold:60,horn:3}],['off',1,{gold:60,leg:3}],['fast',2,{gold:90,leg:4}],['last',2,{gold:90,goo:4}],['spikes',2,{gold:120,plate:3}]],
  forge:[['archer',1,{gold:50,horn:3}],['mage',1,{gold:60,goo:2}],['rogue',1,{gold:60,leg:3}],['warrior',1,{gold:70,plate:2}],['bard',2,{gold:90,leg:4}],['necro',2,{gold:90,goo:4}],['bomber',2,{gold:100,spark:2}],['paladin',2,{gold:100,plate:3}]],
  stage:[['plain',1],['radio',1,{gold:60}],['cave',2,{gold:120,spark:1}]]
 };
 const fresh=()=>({gold:0,parts:{horn:0,leg:0,goo:0,plate:0,spark:0},rest:{},lv:{tavern:0,altar:0,forge:0,stage:0},own:{},team:R.TEAM.map(h=>h.id),relic:'luck',alts:{},song:'plain',visits:0,clients:[],fame:0});
 const load=t=>{const f=fresh();return t?{...f,...t,parts:{...f.parts,...t.parts},lv:{...f.lv,...t.lv}}:f;};
 // Botín de la partida: también suma si se pierde. kinds = monstruos caídos de cada tipo
 function haul(t,{kinds,rooms=0,hard=0,won=false}){
  const o={gold:Math.round(Object.entries(kinds).reduce((a,[k,n])=>a+(k==='lever'?0:k==='coin'?n:n*.15),0)+rooms*8+hard*12+(won?40:0)),parts:{}};
  for(const[k,p]of Object.entries(FROM)){t.rest[p]=(t.rest[p]||0)+(kinds[k]||0);}
  for(const p of PARTS){const n=Math.floor((t.rest[p]||0)/EACH[p]);t.rest[p]=(t.rest[p]||0)-n*EACH[p];if(n)o.parts[p]=n;t.parts[p]+=n;}
  t.gold+=o.gold;t.visits++;t.clients=clients(t);return o;}
 const cost=c=>c||{},lacks=(t,c)=>Object.keys(cost(c)).filter(k=>(k==='gold'?t.gold:t.parts[k])<c[k]),can=(t,c)=>!lacks(t,c).length;
 function pay(t,c){if(!can(t,c))return false;for(const k in cost(c))k==='gold'?t.gold-=c[k]:t.parts[k]-=c[k];return true;}
 const next=(t,b)=>BUILD[b]&&BUILD[b][t.lv[b]]||null;
 function build(t,b){const c=next(t,b);if(!c||!pay(t,c))return false;t.lv[b]++;return true;}
 const ware=(b,id)=>WARES[b].find(w=>w[0]===id),has=(t,b,id)=>{const w=ware(b,id);return t.lv[b]>=w[1]&&(!w[2]||!!t.own[b+':'+id]);};
 function buy(t,b,id){const w=ware(b,id);if(has(t,b,id)||t.lv[b]<w[1]||!pay(t,w[2]))return false;t.own[b+':'+id]=1;return true;}
 // Usar: el héroe entra en su tecla, la reliquia se lleva puesta, el ataque se cambia y la música suena
 const using=(t,b,id)=>b==='tavern'?t.team.includes(id):b==='altar'?t.relic===id:b==='forge'?!!t.alts[id]:t.song===id;
 function use(t,b,id){if(!has(t,b,id))return false;if(b==='tavern')t.team[R.HEROES[id].l]=id;if(b==='altar')t.relic=id;if(b==='forge')t.alts[id]=!t.alts[id];if(b==='stage')t.song=id;return true;}
 // Clientes del puesto: hasta tres por visita, solo piden lo que tienes. mood: 0 va justo, 1 normal, 2 con prisa
 function clients(t){const r=R.rng(t.visits*97+13),left={...t.parts},o=[];for(let i=0;i<3;i++){const k=PARTS.filter(p=>left[p]>0);if(!k.length)break;const p=k[Math.floor(r()*k.length)],n=1+Math.floor(r()*Math.min(3,left[p]));left[p]-=n;const z=r();o.push({part:p,n,mood:z<.3?0:z<.7?1:2,who:Math.floor(r()*4),say:Math.floor(r()*2)});}return o;}
 const prices=c=>[.7,1,1.5].map(k=>Math.max(1,Math.round(PRICE[c.part]*c.n*k)));
 // Pedir más de lo que puede pagar lo espanta: no hay venta, pero la pieza se queda
 function sell(t,tier){const c=t.clients[0];if(!c||t.parts[c.part]<c.n)return null;t.clients.shift();const ok=tier<=c.mood,gold=prices(c)[tier];if(ok){t.parts[c.part]-=c.n;t.gold+=gold;t.fame++;}return{ok,gold,c};}
 const total=t=>Object.values(t.lv).reduce((a,b)=>a+b,0),level=(t,b)=>b==='stall'?total(t)>3?2:1:b==='gate'?1:t.lv[b];
 // Lo que se lleva a la mazmorra
 const setup=t=>({team:t.team.map(id=>({id,rar:0})),alts:{...t.alts},relic:t.lv.altar&&t.relic!=='luck'?t.relic:null,song:t.lv.stage?t.song:'plain'});
 // ¿Hay algo nuevo que se pueda pagar? Para el aviso sobre el edificio
 const ready=(t,b)=>b==='stall'?t.clients.some(c=>t.parts[c.part]>=c.n):b==='gate'?false:!!(next(t,b)&&can(t,next(t,b)))||t.lv[b]>0&&WARES[b].some(w=>w[2]&&!has(t,b,w[0])&&t.lv[b]>=w[1]&&can(t,w[2]));
 return{PARTS,SPOTS,BUILD,WARES,PRICE,fresh,load,haul,lacks,can,next,build,has,buy,using,use,clients,prices,sell,total,level,setup,ready};
})();
if(typeof module!=='undefined')module.exports=VILLAGE;
