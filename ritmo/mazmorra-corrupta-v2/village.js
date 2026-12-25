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
 const fresh=()=>({gold:0,parts:{horn:0,leg:0,goo:0,plate:0,spark:0},rest:{},lv:{tavern:0,altar:0,forge:0,stage:0},own:{},team:R.TEAM.map(h=>h.id),relic:'luck',alts:{},song:'plain',visits:0,clients:[],fame:0,mkt:{},pals:{},offers:[],quest:null,done:0,meal:null,bond:{},told:{},skin:{},open:[],at:0});
 const load=t=>{const f=fresh();if(!t)return f;const o={...f,...t,open:t.open||(t.visits||Object.values(t.lv||{}).some(n=>n)?STEPS.slice():[]),parts:{...f.parts,...t.parts},lv:{...f.lv,...t.lv}};if(o.clients.some(c=>!c.k))o.clients=clients(o);if(!o.offers.length)o.offers=offers(o);return o;};
 // ---------- Apertura poco a poco: una novedad por visita, y solo si se jugó desde la anterior ----------
 // Quien ya tenía aldea antes de esto (guardado sin open) la conserva entera
 const STEPS=['start','board','altar','pot','tales','forge','stage'],opened=(t,id)=>id==='gate'||id==='stall'||id==='tavern'||t.open.includes(id)||(t.lv[id]||0)>0;
 const fits=(t,id)=>id==='pot'?t.lv.tavern>0:id==='tales'?t.lv.tavern>0&&WARES.tavern.some(w=>hearts(t,w[0])>0):true;
 const pending=t=>!t.open.includes('start')?'start':t.visits>t.at?STEPS.find(id=>!t.open.includes(id)&&fits(t,id))||null:null;
 // La primera vez deja lo justo para reparar la Taberna y algo que vender, aunque se haya perdido enseguida
 function unlock(t){const id=pending(t);if(!id)return null;t.open.push(id);t.at=t.visits;if(id==='start'){t.gold=Math.max(t.gold,25);t.parts.horn=Math.max(t.parts.horn,2);t.parts.leg=Math.max(t.parts.leg,2);t.clients=clients({...t,parts:{...t.parts,horn:0}});}return id;}
 // Botín de la partida: también suma si se pierde. kinds = monstruos caídos de cada tipo
 // meal: el plato de esa bajada; start: con quién se empezó; best: mejor combo
 function haul(t,{kinds,rooms=0,hard=0,won=false,best=0,start=t.team,meal=null}){
  const M=MEALS[meal]||{},quest=advance(t,{kinds,rooms,hard,won,best,start});for(const id of start)t.bond[id]=(t.bond[id]||0)+1+rooms;
  const o={gold:Math.round(Object.entries(kinds).reduce((a,[k,n])=>a+(k==='lever'?0:k==='coin'?n:n*.15),0)+rooms*8+hard*12+(won?40:0)),parts:{},quest};o.gold=Math.round(o.gold*(M.gold||1)*(M.loot||1));
  for(const[k,p]of Object.entries(FROM)){t.rest[p]=(t.rest[p]||0)+Math.round((kinds[k]||0)*(M.loot||1));}
  for(const p of PARTS){const n=Math.floor((t.rest[p]||0)/EACH[p]);t.rest[p]=(t.rest[p]||0)-n*EACH[p];if(n)o.parts[p]=n;t.parts[p]+=n;}
  t.gold+=o.gold;t.visits++;market(t);t.clients=clients(t);t.offers=offers(t);return o;}
 const cost=c=>c||{},lacks=(t,c)=>Object.keys(cost(c)).filter(k=>(k==='gold'?t.gold:t.parts[k])<c[k]),can=(t,c)=>!lacks(t,c).length;
 function pay(t,c){if(!can(t,c))return false;for(const k in cost(c))k==='gold'?t.gold-=c[k]:t.parts[k]-=c[k];return true;}
 const next=(t,b)=>BUILD[b]&&BUILD[b][t.lv[b]]||null;
 function build(t,b){const c=next(t,b);if(!c||!pay(t,c))return false;t.lv[b]++;return true;}
 const ware=(b,id)=>WARES[b].find(w=>w[0]===id),has=(t,b,id)=>{const w=ware(b,id);return t.lv[b]>=w[1]&&(!w[2]||!!t.own[b+':'+id]);};
 function buy(t,b,id){const w=ware(b,id);if(has(t,b,id)||t.lv[b]<w[1]||!pay(t,w[2]))return false;t.own[b+':'+id]=1;return true;}
 // Usar: el héroe entra en su tecla, la reliquia se lleva puesta, el ataque se cambia y la música suena
 const using=(t,b,id)=>b==='tavern'?t.team.includes(id):b==='altar'?t.relic===id:b==='forge'?!!t.alts[id]:t.song===id;
 function use(t,b,id){if(!has(t,b,id))return false;if(b==='tavern')t.team[R.HEROES[id].l]=id;if(b==='altar')t.relic=id;if(b==='forge')t.alts[id]=!t.alts[id];if(b==='stage')t.song=id;return true;}
 // ---------- Puesto: regateo ----------
 // Cuatro clientes fijos, cada uno con su pieza favorita. max es lo más que paga hoy; se intuye por su cara
 const REG=['lila','bruno','sor','olaf'],LIKES={lila:'goo',bruno:'horn',sor:'spark',olaf:'leg'};
 function clients(t){const r=R.rng(t.visits*97+13),left={...t.parts},o=[],who=REG.slice();for(let i=0;i<3;i++){const k=PARTS.filter(p=>left[p]>0);if(!k.length)break;
  const id=who.splice(Math.floor(r()*who.length),1)[0],fav=left[LIKES[id]]>0&&r()<.65,p=fav?LIKES[id]:k[Math.floor(r()*k.length)],n=1+Math.floor(r()*Math.min(3,left[p]));left[p]-=n;
  const mood=.75+r()*.65,like=p===LIKES[id]?1.3:1;o.push({id,part:p,n,like:like>1,mood:mood<.95?0:mood<1.2?1:2,k:mood*like,left:3,say:Math.floor(r()*2)});}return o;}
 const base=(t,c)=>PRICE[c.part]*c.n*(t.mkt[c.part]||1),budget=(t,c)=>Math.max(1,Math.round(base(t,c)*c.k*(1+.04*Math.min(5,t.pals[c.id]||0)))),range=(t,c)=>[Math.max(1,Math.round(base(t,c)*.4)),Math.round(base(t,c)*2.2)+1];
 // Cara del cliente ante un precio: 0 encantado, 1 bien, 2 duda, 3 ni hablar. En la duda puede decir que sí o que no
 const face=(t,c,p)=>{const q=p/budget(t,c);return q<=.68?0:q<=.9?1:q<=1.14?2:3;};
 // Pedir de más gasta su paciencia; al tercer no se marcha y la pieza se queda
 function offer(t,p){const c=t.clients[0];if(!c||t.parts[c.part]<c.n)return null;const f=face(t,c,p),ok=p<=budget(t,c);
  if(ok){t.parts[c.part]-=c.n;t.gold+=p;t.fame++;t.clients.shift();if(f<2)t.pals[c.id]=Math.min(9,(t.pals[c.id]||0)+1);t.mkt[c.part]=Math.max(.6,(t.mkt[c.part]||1)-.05*c.n);return{ok,gold:p,c,face:f};}
  c.left-=f===3?2:1;const gone=c.left<=0;if(gone)t.clients.shift();return{ok,gone,c,face:f};}
 const pass=t=>t.clients.shift()||null;
 // Entre partidas los precios vuelven poco a poco a lo normal, con algo de suerte
 function market(t){const r=R.rng(t.visits*61+7);for(const p of PARTS)t.mkt[p]=Math.round(Math.max(.6,Math.min(1.5,1+((t.mkt[p]||1)-1)*.5+(r()-.5)*.36))*100)/100;}
 // ---------- Tablón de encargos: tres pedidos por visita y uno en marcha ----------
 const FOEN={horn:40,jump:22,split:16,wall:14};
 function offers(t){const r=R.rng(t.visits*131+29),up=Math.min(1,(t.done||0)*.08),pick=a=>a[Math.floor(r()*a.length)],k=pick(t.visits<3?['horn','jump']:Object.keys(FOEN)),hero=pick(WARES.tavern.map(w=>w[0]).filter(id=>has(t,'tavern',id)).concat(t.team));
  const easy=[{kind:'kill',type:k,n:Math.round(FOEN[k]*(1+up)/5)*5},{kind:'hero',id:hero,n:2}],mid=[{kind:'combo',n:up<.4?30:50},{kind:'rooms',n:2},{kind:'hard',n:1}],high=[{kind:'rooms',n:3},{kind:'combo',n:up<.4?70:110},{kind:'boss',n:1}];
  const by=Math.floor(r()*4);let was='';return[[easy,30],[mid,50],[high,95]].map(([a,g],i)=>{const q=pick(a.filter(o=>o.kind!==was));was=q.kind;return{...q,gold:Math.round(g*(1+up*.6)/5)*5,part:i?pick(i>1?['plate','spark']:['leg','goo']):'horn',pn:1+(i>1),by:(by+i)%4,got:0};});}
 const accept=(t,i)=>{if(!t.offers[i])return false;t.quest={...t.offers[i],slot:i};return true;};
 // kill y hero se suman entre partidas; lo demás hay que lograrlo en una sola
 function advance(t,o){const q=t.quest;if(!q)return null;const v={kill:o.kinds[q.type]||0,hero:(o.start||[]).includes(q.id)?o.rooms:0,combo:o.best||0,rooms:o.rooms,hard:o.hard,boss:o.won?1:0}[q.kind];
  q.got=Math.min(q.n,q.kind==='kill'||q.kind==='hero'?q.got+v:Math.max(q.got,v));const ok=q.got>=q.n,e={...q,ok};if(ok){t.gold+=q.gold;t.parts[q.part]+=q.pn;t.quest=null;t.done=(t.done||0)+1;}else if(q.kind!=='kill'&&q.kind!=='hero')q.got=0;if(t.quest)t.quest.slot=-1;return e;}
 // ---------- Cocina: un plato dura una bajada, con algo bueno y algo malo ----------
 const MEALS={spicy:{cost:{leg:2},loot:1.6,hard:true},sweet:{cost:{goo:2},hurt:.5,gold:.5},fizzy:{cost:{spark:1},need:1,hp:60},bone:{cost:{horn:3},luck:1,hp:75}};
 function cook(t,id){if(!t.lv.tavern||!opened(t,'pot')||t.meal||!pay(t,MEALS[id].cost))return false;t.meal=id;return true;}
 // ---------- Historias: la amistad crece al bajar juntos ----------
 const BOND=[2,7,14],GIFT=[{gold:25},{skin:1},{gold:60,spark:1}];
 const hearts=(t,id)=>BOND.filter(n=>(t.bond[id]||0)>=n).length,tale=(t,id)=>opened(t,'tales')&&hearts(t,id)>(t.told[id]||0)?t.told[id]||0:-1;
 function tell(t,id){const i=tale(t,id);if(i<0)return null;t.told[id]=i+1;const g=GIFT[i];if(g.gold)t.gold+=g.gold;if(g.spark)t.parts.spark+=g.spark;if(g.skin)t.skin[id]=true;return{i,gift:g};}
 const dress=(t,id)=>{if((t.told[id]||0)<2)return false;t.skin[id]=!t.skin[id];return true;};
 const total=t=>Object.values(t.lv).reduce((a,b)=>a+b,0),level=(t,b)=>b==='stall'?total(t)>3?2:1:b==='gate'?1:t.lv[b];
 // Lo que se lleva a la mazmorra
 const setup=t=>({team:t.team.map(id=>({id,rar:0})),alts:{...t.alts},relic:t.lv.altar&&t.relic!=='luck'?t.relic:null,song:t.lv.stage?t.song:'plain',meal:t.meal});
 // ¿Hay algo nuevo que se pueda pagar? Para el aviso sobre el edificio
 const ready=(t,b)=>!opened(t,b)?false:b==='stall'?t.clients.some(c=>t.parts[c.part]>=c.n):b==='gate'?false:!!(next(t,b)&&can(t,next(t,b)))||t.lv[b]>0&&WARES[b].some(w=>w[2]&&!has(t,b,w[0])&&t.lv[b]>=w[1]&&can(t,w[2]));
 return{STEPS,opened,pending,unlock,PARTS,SPOTS,BUILD,WARES,PRICE,fresh,load,haul,lacks,can,next,build,has,buy,using,use,clients,LIKES,base,range,face,offer,pass,offers,accept,MEALS,cook,BOND,hearts,tale,tell,dress,total,level,setup,ready};
})();
if(typeof module!=='undefined')module.exports=VILLAGE;
