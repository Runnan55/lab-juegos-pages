// Dibujo de la sala: arte a 320x180 y solo la letra al doble de fina. Coordenadas siempre en 320x180
const RENDER=(()=>{
 const TAU=Math.PI*2,BW=320,BH=180,INK='#f0e8d0',DARK='#241a26',FOE='#b5383c',GOLD='#e8ac48',KEYS='DFJK';
 const EL=['#cc7434','#4470b4','#e8ac48','#548c58'],LIT=['#f8c070','#9cd8f0','#fce49c','#a8d078'],LOW=['#8c4438','#344880','#a8683c','#345c54'];
 const FLOOR=['Ruinas','Forja','Raíces'];
 const LW=34,HY=134,TOP=45,END=164,WX0=50,WY0=12,WW=220,WH=152; // carril en la línea de golpe; ventana de la batalla
 const mix=(a,b,m)=>a+(b-a)*m,cl=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=cl(x);return x*x*(3-2*x);},mod=(a,n)=>((a%n)+n)%n,R=Math.round;
 const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),blend=(a,b,m)=>{a=hex(a);b=hex(b);return'#'+a.map((v,i)=>R(mix(v,b[i],m)).toString(16).padStart(2,'0')).join('');};
 let cv,out,buf,g,img={},ready=false,dpr=1,scale=1,S;const tint=new Map(),bgs=[];
 function init(c){cv=c;out=cv.getContext('2d');buf=document.createElement('canvas');buf.width=640;buf.height=360;g=buf.getContext('2d');g.imageSmoothingEnabled=false;
  // En pantallas estrechas se recorta la máquina, nunca la batalla
  const fit=()=>{dpr=devicePixelRatio||1;cv.width=R(innerWidth*dpr);cv.height=R(innerHeight*dpr);const w=cv.width/cv.height<1.3?232:BW;scale=Math.min(cv.width/w,cv.height/BH)/2;};addEventListener('resize',fit);fit();
  let left=7;for(const k of['sheet','frame','bg','bg1','bg2','bg3','town']){const i=new Image();i.onload=()=>{img[k]=i;if(!--left){for(const col of[null,'#a8582c','#584878']){const b=document.createElement('canvas');b.width=BW;b.height=BH;const x=b.getContext('2d');x.drawImage(img.bg,0,0);if(col){x.globalCompositeOperation='color';x.globalAlpha=.34;x.fillStyle=col;x.fillRect(0,0,BW,BH);x.globalCompositeOperation='multiply';x.globalAlpha=.12;x.fillRect(0,0,BW,BH);}bgs.push(b);}ready=true;RENDER.onready&&RENDER.onready();}};i.src=ATLAS[k];}}
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),Math.max(1,R(w)),Math.max(1,R(h)));};
 // Silueta de un color: destello del golpe y borde de los blindados
 function flat(n,c){const id=n+c;let t=tint.get(id);if(t)return t;const q=ATLAS.pos[n];t=document.createElement('canvas');t.width=q[2];t.height=q[3];const x=t.getContext('2d');x.drawImage(img.sheet,q[0],q[1],q[2],q[3],0,0,q[2],q[3]);x.globalCompositeOperation='source-in';x.fillStyle=c;x.fillRect(0,0,q[2],q[3]);tint.set(id,t);return t;}
 // x centro, y pies. Los tamaños ya vienen dibujados: nunca se estira un sprite
 function spr(n,x,y,o={}){const q=ATLAS.pos[n],w=q[2],h=q[3];g.save();g.translate(R(x),R(y));if(o.rot){g.translate(0,-(h>>1));g.rotate(R(o.rot/(Math.PI/2))*Math.PI/2);g.translate(0,h>>1);}if(o.flip)g.scale(-1,1);const X=-(w>>1),Y=-h+1;
  if(o.edge)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])g.drawImage(flat(n,o.edge),X+a,Y+b);
  if(o.flat)g.drawImage(flat(n,o.flat),X,Y);else g.drawImage(img.sheet,q[0],q[1],w,h,X,Y,w,h);g.restore();return h;}
 const level=k=>{let b=0;ATLAS.sizes.forEach((s,i)=>{if(Math.abs(s-k)<Math.abs(ATLAS.sizes[b]-k))b=i;});return b;};
 // ---------- Letra de 5x7, el doble de fina que el dibujo ----------
 const F={};('0 3E5149453E|1 00427F4000|2 4261514946|3 2141454B31|4 1814127F10|5 2745454539|6 3C4A494930|7 0171090503|8 3649494936|9 064949291E|: 0036360000|? 0201510906|A 7E1111117E|B 7F49494936|C 3E41414122|D 7F4141221C|E 7F49494941|F 7F09090901|G 3E4149497A|H 7F0808087F|I 00417F4100|J 2040413F01|K 7F08142241|L 7F40404040|M 7F020C027F|N 7F0408107F|O 3E4141413E|P 7F09090906|Q 3E4151215E|R 7F09192946|S 4649494931|T 01017F0101|U 3F4040403F|Ú 3C4042413C|V 1F2040201F|W 3F4038403F|X 6314081463|Y 0708700807|Z 6151494543|a 2054545478|b 7F48444438|c 3844444420|d 384444487F|e 3854545418|f 087E090102|g 18A4A4A47C|h 7F08040478|i 00447D4000|j 4080847D00|k 7F10284400|l 00417F4000|m 7C04180478|n 7C08040478|o 3844444438|p FC24242418|q 18242424FC|r 7C08040408|s 4854545420|t 043F444020|u 3C4040207C|v 1C2040201C|w 3C4030403C|x 4428102844|y 1CA0A0A07C|z 4464544C44|! 00005F0000|% 2313086462|- 0808080808|. 0060600000|, 0050300000|/ 2010080402|+ 08083E0808|¡ 00007D0000|¿ 3048454020|á 2054565578|é 3854565518|í 00447E4100|ó 3844464538|ú 3C4042217C|ñ 7E09050A78').split('|').forEach(s=>{const h=s.slice(2),c=[0,2,4,6,8].map(i=>parseInt(h.slice(i,i+2),16));while(c.length&&!c[0])c.shift();while(c.length&&!c[c.length-1])c.pop();F[s[0]]=c;});
 const tw=(s,u=1)=>{let w=-u;for(const c of String(s))w+=((F[c]||[0,0]).length+1)*u;return w/2;};
 function text(s,x,y,c,o={}){s=String(s);const u=o.u||1,w=tw(s,u)*2,x0=R(o.al==='l'?x*2:o.al==='r'?x*2-w:x*2-w/2),y0=R(y*2-3.5*u);g.save();g.setTransform(1,0,0,1,0,0);
  const paint=(dx,dy,col)=>{g.fillStyle=col;let X=x0+dx;for(const ch of s){const f=F[ch]||[0,0];f.forEach((b,i)=>{for(let j=0;j<8;j++)if(b>>j&1)g.fillRect(X+i*u,y0+j*u+dy,u,u);});X+=(f.length+1)*u;}};
  if(o.line)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]])paint(a*(u>1?2:1),b*(u>1?2:1),o.line);paint(0,0,c);g.restore();return w/2;}
 // ---------- Estado ----------
 const fresh=calm=>({calm,parts:[],fly:[],fx:[],nums:[],press:[0,0,0,0],flash:[0,0,0,0],hop:[0,0,0,0],atk:[0,0,0,0],judge:[null,null,null,null],bossHit:0,shake:0,dim:0,gray:0,hurt:0,tip:null,seen:{},time:0,win:0,pop:0,reel:null,laugh:0,loot:[],banner:null,power:0,atk2:null,room:-1,clear:0,ghost:[0,0,0,0],guard:0,relic:{},team:RULES.TEAM});
 S=fresh(false);const reset=(calm,keep)=>{const seen=S.seen;S=fresh(calm);if(keep)S.seen=seen;}; // los trucos ya enseñados no se repiten en la sala siguiente
 const ROOM=['Celdas','Fundición','Cripta','Bóveda'];
 // ---------- Cámara: la misma autopista de la sala original ----------
 let WX=0;const zf=p=>1/(1+3*p);
 // Contra el Tragón la pista casi no gira, salvo cuando salen los ojos: entonces gira cada dos tiempos
 function warpAt(beat){const e=S.spins&&RULES.attackAt(S.spins,beat);
  if(e&&(e.attack==='eye'||e.attack==='jackpot')){const u=beat-e.start+5,m=Math.floor(u/2),w=i=>i<1||i>7?0:(i%2?1:-1)*(e.jam?.45:1),amp=(e.attack==='eye'?52:38)*(S.calm?.25:1);return mix(w(m),w(m+1),ease(mod(u,2)-1))*amp;}
  const bar=beat/4;if(bar<5)return 0;const n=Math.floor(bar),k=ease((mod(beat,4)-3)/.8),f=i=>[0,1,-1,.5,-.6,0,-1,.8][mod(i,8)],a=(bar<17?33:bar<30?43:53)*(S.calm?.25:1)*(S.spins?.35:S.room===0?.6:1),v=mix(f(n),f(n+1),k)*a*(n===5?k:1);
  // Entra y sale de las curvas sin saltos
  if(!S.spins)return v;let g=1;for(const q of S.spins.spins)if(q.attack==='eye'||q.attack==='jackpot'){const a0=q.start-5,b0=a0+RULES.PHRASE;if(beat<a0)g=Math.min(g,cl(a0-beat));if(beat>=b0)g=Math.min(g,cl(beat-b0));}return v*g;}
 const sh=(l,p)=>{const z=zf(p),k=(1-z)*(1-z);return[160+(l-2)*LW*z+WX*k,HY+119*(z-1)-Math.abs(WX)*.06*k,z];},at=(l,p)=>sh(l+.5,p);
 const heroAt=l=>{const a=sh(l+.5,-.058+ease((S.clear-.7)/1.3)*.3);return[a[0],a[1]-1];},bossAt=()=>[sh(2,1)[0],64];
 function pose(f,beat){let p=(f.b-beat)/RULES.APPROACH,l=f.l,up=0,u=1;const m=f.from;if(m&&beat<m.b1){u=cl((beat-m.b0)/(m.b1-m.b0));if(m.up){p=Math.sin(u*Math.PI)*.27;l=mix(m.l,f.l,ease(u));up=Math.sin(u*Math.PI)*8;}else p=mix(m.p0,p,ease(u));}p=Math.max(-.045,p);const a=at(l,p);return{x:a[0],y:a[1]-up,g:a[1],z:a[2],p,u,back:!!(m&&m.up&&beat<m.b1)};}
 const puff=(x,y,n,c,v=35)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,s=v*(.4+Math.random()*.6);S.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7-13,k:1,c:i%4?c:'#fcfcf4',r:1+(Math.random()*1.6|0)});}};
 // Nombres y qué hace cada héroe: [común, lo que suma ser raro]. El legendario repite el ataque
 const NAME={archer:'Arquero',bard:'Bardo',mage:'Mago',necro:'Nigromante',rogue:'Pícaro',bomber:'Bombardero',warrior:'Guerrera',paladin:'Paladín'};
 const DOES={archer:['Atraviesa su carril','Atraviesa y rompe 2 placas'],bard:['Carga a los demás','Carga mucho a los demás'],mage:['Explota en 3 carriles','Gran explosión en 3 carriles'],necro:['Elimina a 2 y cura','Elimina a 3 y cura'],rogue:['Salta entre 4','Salta entre 6'],bomber:['Revienta lo lejano','Revienta casi todo'],warrior:['Barre y da escudo','Barre y da 2 escudos'],paladin:['Cura y quita placas','Cura mucho y quita placas']};
 const RARE=[['Común','#847058','#a89478'],['Raro','#344880','#4470b4'],['Legendario','#a8683c','#e8ac48']];
 const heroName=(h,f)=>h.id+f+(h.rar?'r'+h.rar:'');
 const TIPS={horn:'Con placa: vuelve',jump:'Cambia de carril',split:'Vuelve en dos',wall:'Aguanta tres',worm:'Mantén hasta la cola',trio:'Tres golpes rápidos',bomb:'A tiempo: revienta'};
 // Invitados de la partida
 // Reliquias: nombre y qué hacen según el valor de su rareza
 const RELIC={streak:['Racha perfecta',v=>`${v} Perfectos: ataque doble`],fast:['Manos rápidas',v=>v>1?`Rápido carga todo. Fallar x${v}`:'Rápido carga todo, sin castigo'],off:['Contratiempo',v=>`Violetas cargan x${v}`],last:['Última vida',v=>`Menos de ${v} de vida: carga doble`],bowl:['Bolos',v=>`Cada ${v} caídos, uno golpea a otro`],echo:['Eco',v=>`Al atacar, la siguiente carga +${v}`],spikes:['Púas',v=>`${v>2?'Dos escudos':'Un escudo'} por sala: pincha x${v}`]};
 const wrap=(s,m)=>{const L=[];let q='';for(const v of s.split(' ')){if(tw(q+' '+v)>m&&q){L.push(q);q=v;}else q=q?q+' '+v:v;}L.push(q);return L;};
 const pic=(n,x,y)=>{const d=ATLAS.pos[n];g.drawImage(img.sheet,d[0],d[1],d[2],d[3],R(x-d[2]/2),R(y-d[3]/2),d[2],d[3]);};
 // Reliquias que llevas, arriba a la derecha: laten al hacer efecto y brillan si están listas
 function relicBar(perks,G,t){Object.entries(perks||{}).slice(-4).forEach(([id,rar],i,a)=>{const k=S.relic[id]||0,on=G&&(id==='streak'&&G.double||id==='last'&&G.hp<RULES.PERKS.last[rar]),x=a.length>3?278+i*11:279+i*14,y=6-(k>.6?1:0);rect(x,y,13,13,DARK);rect(x+1,y+1,11,11,k>.7||on&&mod(t,1)<.5?'#fcfcf4':RARE[rar][2]);rect(x+2,y+2,9,9,'#3a2c44');pic('q_'+id,x+6.5,y+6.5);});}
 const GUEST={worm:'Gusano',trio:'Trío',bomb:'Bomba'};
 // Ataques del Tragón: símbolo, nombre corto y color que toma toda la sala
 const ATTACK={skull:{s:'skull',n:'Oleada',c:'#de6a4a'},eye:{s:'eye',n:'Curvas',c:'#b890d8'},gem:{s:'gem',n:'Blindados',c:'#78acdc'},coin:{s:'coin',n:'¡Monedas!',c:'#fce49c'},jackpot:{s:'seven',n:'¡Premio gordo!',c:'#f8c070'}};
 const lootAt=(x,y,n,v)=>{for(let i=0;i<n;i++)S.loot.push({x,y,vx:(Math.random()-.5)*v*1.7,vy:-v*(.5+Math.random()*.7),k:1.6,big:Math.random()<.6});};
 function events(G){S.room=(G.room?G.room.i:-1);for(const e of G.events){const f=e.f;
   if(e.t==='spin')S.reel={sp:e.sp,stop:0,done:0};
   if(e.t==='reel'){S.reel={sp:e.sp,stop:e.i+1,done:0};S.shake=Math.max(S.shake,.4);const b=bossAt();puff(b[0]-25+e.i*25,b[1]-30,5,GOLD,40);if(e.i===2){const a=ATTACK[e.sp.attack];S.power=1;S.banner={s:e.sp.jam?'¡Trabada!':a.n,c:e.sp.jam?'#9cd8f0':a.c,k:1};if(!e.sp.jam)S.shake=1;}}
   if(e.t==='attack')S.reel=null;
   if(e.t==='jam'){const b=bossAt(),[x,y]=at(e.sp.lane,0);S.bossHit=1;S.shake=1;S.fx.push({t:'arc',x,y:y-8,x2:b[0]+49,y2:b[1]-20,k:1});lootAt(b[0],b[1]-10,12,75);S.nums.push({x:b[0]-62,y:34,s:RULES.SLOT.jam,k:1.4,c:'#9cd8f0',u:3});}
   if(e.t==='end'&&e.why!=='won')S.laugh=.001;
   if(e.t==='hit'){const[x,y]=at(e.l,e.p),boss=S.room<0;S.hop[e.l]=1;S.flash[e.l]=1;S.pop=1;S.shake=Math.max(S.shake,.25);S.bossHit=Math.max(S.bossHit,.4);S.fx.push({t:'slash',x,y:y-10,k:1,l:e.l,big:e.perfect});puff(x,y-8,e.perfect?8:5,e.plate?'#c4ccd0':LIT[e.l],50);S.judge[e.l]=e.perfect?(S.relic.streak===1?{s:'¡Doble listo!',k:1.5,c:GOLD}:null):{s:e.fast?'Rápido':e.err<0?'Pronto':'Tarde',k:1,c:e.fast?'#9cd8f0':null};if(boss)S.nums.push({x:x+(Math.random()-.5)*8,y:y-27,s:R(e.d),k:1,c:e.perfect?GOLD:INK,u:e.perfect?2:1});}
   if(e.t==='kill'&&(f.type==='coin'||f.type==='lever')){const q=e.by==='hit'?{x:at(e.l,f.hitP)[0],y:at(e.l,f.hitP)[1]}:pose(f,e.beat);puff(q.x,q.y-8,6,f.type==='coin'?GOLD:'#9cd8f0',55);if(f.type==='coin')S.loot.push({x:q.x,y:q.y-8,home:1,k:1,big:true});}
   else if(e.t==='kill'){const q=e.by==='hit'?{x:at(e.l,f.hitP)[0],y:at(e.l,f.hitP)[1],z:zf(f.hitP)}:pose(f,e.beat),s=q.x+(Math.random()-.5)*10<160?-1:1;S.fly.push({x:q.x,y:q.y,n:f.type+'0_'+level(q.z*(f.small?.75:1)),vx:s*(105+Math.random()*60),vy:-75-Math.random()*45,rot:0,vr:s*(9+Math.random()*6),k:1});if(e.by!=='hit')puff(q.x,q.y-10*q.z,5,LIT[RULES.HEROES[e.by]?RULES.HEROES[e.by].l:0]||'#efe9d0',40);}
   if(e.t==='crack'){const q=pose(f,e.beat);puff(q.x,q.y-22*q.z,7,'#c4ccd0',55);}
   if(e.t==='shot'){const L=1-(e.echo?.45:0),spot=f=>{const q=pose(f,e.beat);return{x:q.x,y:q.y,g:q.g,z:q.z};};S.atk[e.l]=e.echo?S.atk[e.l]:1;if(e.echo)S.ghost[e.l]=1;S.dim=Math.max(S.dim,L);S.shake=Math.max(S.shake,.9*L);S.fx=S.fx.filter(q=>q.t!=='shot'||q.l!==e.l);S.fx.push({t:'shot',l:e.l,k:1,id:e.id,echo:e.echo,rar:e.rar,at:e.at&&{l:e.at.l,p:(e.at.b-e.beat)/RULES.APPROACH},l2:e.l2,pts:e.targets.map(spot)});
    if(e.id==='warrior'&&!e.echo)S.guard=1;if(e.id==='bard'&&!e.echo)for(let l=0;l<4;l++)if(l!==e.l)S.fx.push({t:'note',l:e.l,to:l,k:1});
    if(S.room<0){S.bossHit=1;const b=bossAt();puff(b[0],b[1]-20,e.echo?5:10,GOLD,70);S.nums.push({x:b[0]+(S.side=-(S.side||1))*62,y:34,s:R((12+5*Math.min(1,e.rar))/(e.echo?2:1)+3*e.targets.length),k:1.4,c:LIT[e.l],u:3});}}
   if(e.t==='tail'){const[x,y]=at(e.l,0);S.hop[e.l]=1;S.flash[e.l]=1;S.pop=1;S.shake=Math.max(S.shake,.4);S.fx.push({t:'slash',x,y:y-10,k:1,l:e.l,big:true});puff(x,y-8,12,e.perfect?GOLD:LIT[e.l],70);S.judge[e.l]={s:e.perfect?'¡Entero!':'¡Bien!',k:1,c:GOLD};if(S.room<0){S.bossHit=1;S.nums.push({x,y:y-27,s:R(e.d),k:1,c:GOLD,u:2});}}
   if(e.t==='blast'){const p=f.hitP??Math.max(0,(f.b-e.beat)/RULES.APPROACH),q=at(e.l,p);S.shake=1;S.dim=Math.max(S.dim,.4);S.fx.push({t:'blast',l:e.l,k:1,p});puff(q[0],q[1]-8,16,GOLD,90);puff(q[0],q[1]-8,10,'#de6a4a',60);}
   if(e.t==='boom'){S.shake=1;S.dim=Math.max(S.dim,.5);S.fx.push({t:'boom',l:e.l,k:1,p:e.from/RULES.APPROACH,near:e.near});for(let i=0;i<4;i++){const[x,y]=at(i,e.near?.2:.7);puff(x,y,4,i%2?GOLD:'#de6a4a',60);}}
   if(e.t==='perk'){const[x,y]=at(e.l||0,0);S.relic[e.id]=1;
   if(e.id==='streak'){for(let l=0;l<4;l++){const h=heroAt(l);puff(h[0],h[1]-12,4,GOLD,45);}}
   if(e.id==='echo')S.fx.push({t:'note',l:e.l,to:e.to,k:1});
   if(e.id==='spikes'){S.shake=1;S.fx.push({t:'spikes',k:1});for(let l=0;l<4;l++){const q=at(l,.25);puff(q[0],q[1]-6,5,'#c4ccd0',80);}}
   if(e.id==='bowl'){const v=S.fly[S.fly.length-1],q=pose(f,e.beat);if(v){v.vx=(q.x-v.x)/.15;v.vy=(q.y-v.y)/.15-10;v.vr*=2;}S.shake=Math.max(S.shake,.5);S.fx.push({t:'slash',x:q.x,y:q.y-8*q.z,k:1,l:e.l,big:true});}}
  if(e.t==='shot'&&e.twin){S.judge[e.l]={s:'¡Doble!',k:1.2,c:GOLD};const h=heroAt(e.l);puff(h[0],h[1]-12,12,GOLD,80);}
  if(e.t==='block'){const[x,y]=at(e.l,0);S.guard=1;puff(x,y-6,9,'#c4ccd0',60);S.judge[e.l]={s:'¡Escudo!',k:1.2,c:'#a8d078'};}
   if(e.t==='arc'){const a=e.prev?pose(e.prev,e.beat):{x:at(e.from,0)[0],y:at(e.from,0)[1],z:1},q=pose(e.f,e.beat);S.fx.push({t:'arc',x:a.x,y:a.y-9*a.z,x2:q.x,y2:q.y-9*q.z,k:1},{t:'slash',x:q.x,y:q.y-8*q.z,k:1,l:e.from,big:false});}
   if(e.t==='burn'||e.t==='crash'){const q=pose(f,e.beat);puff(q.x,q.y-8*q.z,8,e.t==='burn'?LIT[0]:LIT[1]);}
   if(e.t==='miss'){const[x,y]=at(e.l,-.03);S.hurt=1;S.shake=.8;S.judge[e.l]={s:'Fallo',k:1.1,c:'#ff9a86'};puff(x,y-6,9,FOE,50);}
   if(e.t==='end'&&e.why==='won'&&S.room>=0){S.clear=.001;S.shake=.8;for(let l=0;l<4;l++){S.hop[l]=1;const[x,y]=heroAt(l);puff(x,y-10,7,LIT[l],60);}}
   else if(e.t==='end'&&e.why==='won'){S.win=.001;S.shake=1.4;const b=bossAt();for(let i=0;i<40;i++)puff(b[0],b[1]-22,1,i%2?GOLD:FOE,120);}
  }G.events.length=0;}
 function update(G,dt,beat){S.time+=dt;const dn=(k,v)=>S[k]=Math.max(0,S[k]-dt*v);dn('bossHit',4);dn('shake',4);dn('dim',1.8);dn('hurt',2.4);dn('pop',7);dn('power',.9);dn('guard',2.2);if(S.laugh)S.laugh+=dt;if(S.clear)S.clear+=dt;if(S.banner&&(S.banner.k-=dt*.75)<=0)S.banner=null;
  // El Tragón revienta: primero tiembla y escupe, después suelta todo el botín
  if(S.win){const a=S.win;S.win+=dt;const b=bossAt();if(a<1.3){if(Math.floor(a*9)!==Math.floor(S.win*9)){S.bossHit=1;S.shake=Math.max(S.shake,.6);lootAt(b[0]+(Math.random()-.5)*50,b[1]-8,4,80);}}else if(a-dt<1.3){S.shake=1.8;lootAt(b[0],b[1]-20,46,150);for(let i=0;i<50;i++)puff(b[0]+(Math.random()-.5)*60,b[1]-25,1,i%2?GOLD:'#64405c',130);}}
  for(const c of S.loot){if(c.home){const q=1-c.k;c.k-=dt*2.4;c.x=mix(c.x,24,cl(q*.35));c.y=mix(c.y,113,cl(q*.35));}else{c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=210*dt;c.k-=dt;}}S.loot=S.loot.filter(c=>c.k>0&&c.y<190).slice(-90);S.gray=mix(S.gray,G&&G.muted&&!G.over?1:0,cl(dt*(G&&G.muted?14:9)));
  for(let l=0;l<4;l++){for(const[k,v]of[['press',7],['flash',4.5],['hop',5.5],['atk',1.9],['ghost',2]])S[k][l]=Math.max(0,S[k][l]-dt*v);const j=S.judge[l];if(j&&(j.k-=dt*2.2)<=0)S.judge[l]=null;}
  for(const p of S.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=95*dt;p.k-=dt*2.3;}S.parts=S.parts.filter(p=>p.k>0).slice(-160);
  for(const f of S.fly){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=260*dt;f.rot+=f.vr*dt;f.k-=dt*1.15;}S.fly=S.fly.filter(f=>f.k>0);
  if(G)for(const f of G.held)if(f){S.press[f.l]=1;S.hop[f.l]=Math.max(S.hop[f.l],.3);if(Math.random()<dt*26){const[x,y]=at(f.l,0);puff(x+(Math.random()-.5)*16,y-5,1,Math.random()<.5?GOLD:LIT[f.l],55);}}
  for(const f of S.fx)f.k-=dt*({slash:6,shot:1.9,arc:3,note:1.7,boom:1.9,blast:2.6,spikes:2}[f.t]);S.fx=S.fx.filter(f=>f.k>0);for(const n of S.nums){n.y-=dt*15;n.k-=dt*1.9;}S.nums=S.nums.filter(n=>n.k>0).slice(-10);
  for(const k in S.relic)S.relic[k]=Math.max(0,S.relic[k]-dt*3.5);
  if(S.tip&&(S.tip.t-=dt)<=0)S.tip=null;if(G&&!G.over)for(const f of G.foes)if(f.state==='live'&&(f.plates>0||GUEST[f.type])&&f.b-beat<4&&!S.tip&&!S.seen[f.type]){S.seen[f.type]=1;if(GUEST[f.type])S.banner={s:'¡'+GUEST[f.type]+'!',c:GOLD,k:1};if(TIPS[f.type])S.tip={n:f.type,s:TIPS[f.type],t:4};}
  if(G&&!G.over&&!S.tip&&!S.seen.lever&&G.foes.some(f=>f.type==='lever'&&f.state==='live'&&f.b-beat<4)){S.seen.lever=1;S.tip={n:'lever',s:'Perfecto: la traba',t:4};}
  S.atk2=G&&RULES.attackAt(G,beat);}
 // ---------- Pista: cuatro rodillos claros con separadores oscuros ----------
 const TONE=['#c4bcb4','#b8aeaa'],RAIL='#3c3048',PADH=7;
 // Tablero: cada casilla dura un tiempo y baja con la música. Con ?filas=0 se ve la pista lisa de antes, para comparar
 const ROWS=!/[?&]filas=0/.test(location.search),OFF='#a04cd0';
 const LANE=TONE.map(t=>EL.map(c=>[0,1,2,3,4].map(k=>[blend(t,c,k*.18),blend(blend(t,'#84788a',ROWS?.8:.16),c,k*.18)])));
 // Zona de golpe: desde donde ya se puede pulsar hasta la línea
 let reach=.1;
 function zone(l,on){const top=R(HY+119*(zf(reach)-1));for(let y=top;y<HY-PADH;y++){const z=(y-HY)/119+1,k=(1-z)*(1-z),cx=160+WX*k,a=R(cx+(l-2)*LW*z)+2,c=R(cx+(l-1)*LW*z)-2;if(y===top||y===top+1)rect(a,y,c-a,1,y===top?DARK:EL[l]);else{g.globalAlpha=on?.62:.3;rect(a+2,y,c-a-4,1,LIT[l]);g.globalAlpha=1;rect(a,y,2,1,EL[l]);rect(c-2,y,2,1,EL[l]);}}}
 function road(t){const A=RULES.APPROACH,lit=[0,1,2,3].map(l=>Math.min(4,R(Math.max(S.flash[l]*4,S.press[l]*2.4,S.atk[l]*3))));
  for(let y=TOP;y<END;y++){let z=(y-HY)/119+1;if(WX){const k=(1-z)*(1-z);z=(y+Math.abs(WX)*.06*k-HY)/119+1;}const k=(1-z)*(1-z),cx=160+WX*k,w=LW*z,p=(1/z-1)/3,b=Math.floor(p*A+t+40),x0=R(cx-2*w),x4=R(cx+2*w),e=Math.max(2,R(6*z)),s=z>.55?2:1;
   // Borde: la misma madera ciruela de la máquina
   g.fillStyle=DARK;g.fillRect(x0-e-1,y,x4-x0+e*2+2,1);g.fillStyle='#543c54';g.fillRect(x0-e,y,e-1,1);g.fillRect(x4+1,y,e-1,1);g.fillStyle=S.atk2&&(mod(p*A+t,1)<.5||S.power>.2)?ATTACK[S.atk2.attack].c:'#846878';g.fillRect(x0-e,y,S.atk2?s:1,1);g.fillRect(x4+1,y,S.atk2?s:1,1);
   for(let l=0;l<4;l++){const a=R(cx+(l-2)*w),c=R(cx+(l-1)*w);g.fillStyle=LANE[ROWS?0:l%2][l][lit[l]][mod(ROWS?b+l:b,2)];g.fillRect(a,y,c-a,1);g.fillStyle='#e0d8cc';g.fillRect(a+(l?s>1?1:0:0),y,1,1);}
   if(mod(p*A+t,1)<(ROWS?.035/Math.max(z,.3):.06)){g.fillStyle=ROWS?(mod(b,4)===0?'#3c3048':'#6c5c70'):'#9c8c94';g.fillRect(x0,y,x4-x0,1);}
   g.fillStyle=RAIL;for(let l=1;l<4;l++)g.fillRect(R(cx+(l-2)*w)-1,y,s,1);
   // Sombra del jefe en dos escalones, sin degradado
   const q=y<TOP+12?.45:y<TOP+20?.22:0;if(q){g.globalAlpha=q;g.fillStyle='#3c3048';g.fillRect(x0,y,x4-x0,1);g.globalAlpha=1;}}
  const u=mod(t,1)<.22?1:0;for(let l=0;l<4;l++){const on=S.press[l]>.1,hot=on||S.flash[l]>.3;zone(l,on);for(let y=HY-PADH;y<=HY+PADH;y++){const z=(y-HY)/119+1,w=LW*z,a=R(160+(l-2)*w)+2,c=R(160+(l-1)*w)-2,e=Math.abs(y-HY);if(e===PADH){rect(a+1,y,c-a-2,1,DARK);continue;}rect(a,y,1,1,DARK);rect(c-1,y,1,1,DARK);if(e===PADH-1||hot)rect(a+1,y,c-a-2,1,e===PADH-1&&y<HY||on&&e>4?LIT[l]:EL[l]);else{rect(a+1,y,1,1,LIT[l]);rect(c-2,y,1,1,LOW[l]);}}}
  rect(160-2*LW-4,HY-1-u,4*LW+8,3+u*2,DARK);rect(160-2*LW-3,HY-u,4*LW+6,1+u*2,'#fcfcf4');}
 // ---------- Personajes ----------
 const shadow=(x,y,w)=>{const o=g.globalAlpha;g.globalAlpha=o*.38;rect(x-w/2+1,y-1,w-2,1,'#302430');rect(x-w/2,y,w,2,'#302430');rect(x-w/2+1,y+2,w-2,1,'#302430');g.globalAlpha=o;};
 // Disco bajo cada monstruo: oscuro si cae en el tiempo; violeta y con borde claro si cae a contratiempo
 function mark(x,y,w,off){w=Math.max(6,R(w));if(!off)return shadow(x,y,w);const h=w>18?3:w>10?2:1;for(let i=-h;i<=h;i++){const q=R(Math.sqrt(1-i*i/((h+.6)*(h+.6)))*w/2);rect(x-q-1,y+i,q*2+2,1,'#fcfcf4');rect(x-q,y+i,q*2,1,OFF);}}
 function plate(x,y,w){rect(x-w/2-1,y-1,w+2,5,DARK);rect(x-w/2,y,w,3,'#84889c');rect(x-w/2,y,w,2,'#c4ccd0');rect(x-w/2,y,R(w*.4),1,'#fcfcf4');}
 // Gusano: anillos de la cola a la cabeza. Agarrado, la cabeza se queda en la línea y el cuerpo va entrando
 function worm(f,beat,t){const A=RULES.APPROACH,held=f.state==='held',p0=held?0:Math.max(-.045,(f.b-beat)/A),p1=(f.b+f.len-beat)/A;if(p0>1.02)return;
  const n=Math.max(0,Math.ceil((p1-p0)*A/.17)),w=p=>Math.sin((p*A+beat)*Math.PI)*.09;g.globalAlpha=1;
  for(let i=n;i>0;i--){const p=mix(p0,p1,i/n);if(p>1||p<p0+.012)continue;const q=at(f.l+w(p),p),s=level(q[2]*(i===n?1:.95));if(i===n&&mod(f.b+f.len,1)>.25&&ROWS)mark(q[0],q[1],20*q[2],true);spr((i===n?'tail':'ring')+(held&&(i+Math.floor(t*4))%3===0?1:0)+'_'+s,q[0],q[1],{edge:held&&(i+Math.floor(t*8))%4===0?'#fce49c':null});}
  const q=at(f.l,p0),s=q[2];if(ROWS&&!held&&mod(f.b,1)>.25)mark(q[0],q[1],24*s,true);else shadow(q[0],q[1],22*s);g.globalAlpha=p0>.98?.5:1;spr('worm'+(mod(held?t*2:t,1)<.5?0:1)+'_'+level(s),q[0],q[1],{edge:held?'#fce49c':null});g.globalAlpha=1;}
 function foe(f,beat,t){if(f.type==='worm')return worm(f,beat,t);const q=pose(f,beat);if(q.p>1.02)return;const s=q.z*(f.small?.75:1),n=f.type+(mod(f.type==='coin'?t*2:t,1)<.5?0:1)+'_'+level(s),m=ATLAS.pos[n],hop=R(Math.abs(Math.sin((t+f.l*.25)*Math.PI))*2.4*q.z);g.globalAlpha=q.p>.98?.5:1;if(ROWS&&mod(f.group!=null?f.b-f.part*(f.gap||0):f.b,1)>.25)mark(q.x,q.g,m[2]*.95,true);else shadow(q.x,q.g,m[2]*.8);
  const h=spr(n,q.x,q.y-hop,{flat:q.back&&q.u<.13?'#fcfcf4':null});
  // Chispa de la mecha: se ve desde el fondo y parpadea más rápido al acercarse
  if(f.type==='bomb'){const y=q.y-hop-h+1,b=mod(t*(q.p<.35?4:2),1)<.5;rect(q.x-1,y-1,3,3,b?'#fce49c':GOLD);if(b){rect(q.x,y-3,1,7,'#fcfcf4');rect(q.x-3,y,7,1,'#fcfcf4');}}
  for(let k=0;k<f.plates;k++)plate(q.x,q.y-hop-h-k*4+(s>.6?1:0),Math.max(6,R(16*s)));
  if(f.plates&&(f.type==='jump'||f.type==='split')&&f.to!==f.l){const d=f.to>f.l?1:-1,b=mod(t*2,1)<.5?1:0;for(const c of f.type==='split'?[-1,1]:[d])spr('arrow',q.x+c*(m[2]/2+3+b),q.y-hop-h/2+3,{flip:c<0});}g.globalAlpha=1;}
 function hero(l,G,t){const[x,y]=heroAt(l),a=S.atk[l],hop=R(S.hop[l]*4+(a>.55?4:0)),full=G&&RULES.need(G,l)-G.charge[l]<=2,h=S.team[l],n=heroName(h,a>.35||S.press[l]>.45?2:mod(t+l*.25,1)<.5?0:1);shadow(x,y,20);
  // Copia del legendario: sale a un lado, repite el gesto y se deshace
  if(S.ghost[l]>0){const q=S.ghost[l],d=R(9+(1-q)*7);g.globalAlpha=q>.5?.75:.4;spr(heroName(h,2),x-d,y-5,{flat:mod(S.time*14,2)<1?'#58c4c8':null});spr(heroName(h,2),x+d,y-5,{flat:mod(S.time*14,2)<1?null:'#a84878'});g.globalAlpha=1;}
  spr(n,x,y-hop,{flat:a>.92?'#fcfcf4':null,edge:a>0||full&&mod(t,.5)<.25?LIT[l]:null});}
 const REEL=['eye','coin','skull','gem'];
 // El Tragón. Con S.spins (partida) los rodillos enseñan la tirada; en los menús solo parpadea
 function boss(t,hp){const[x,y]=bossAt(),b=mod(t,1)<.5?0:1,low=hp<.4,sp=S.spins&&RULES.spinning(S.spins,t),A=S.atk2,at0=S.atk2&&t<S.atk2.start+.01&&S.atk2;
  // Entrada: cae del techo en la cuenta atrás. Muerte: tiembla, revienta y se hunde
  const fall=S.spins&&t<-2.8?-(Math.max(0,1-(t+4)/1.2)**2)*90:0,land=S.spins&&t>=-2.8&&t<-2.1?R(3*Math.sin((t+2.8)*9)):0,dead=S.win>1.3,sink=dead?(S.win-1.3)**2*75:0;
  const j=(low&&mod(t,1)<.2?1:0)+(S.win&&!dead?R(Math.sin(S.time*70)*2):0)+(S.laugh?R(Math.sin(S.time*30)):0),X=R(x)+j,Y=R(y+b-S.bossHit+fall+land+sink-(S.laugh?Math.abs(Math.sin(S.time*12))*3:0)),T=Y-50,hurt=S.bossHit>.5||S.win>0,look=Math.abs(WX)>6?Math.sign(WX):0;
  // Palanca: baja en el primer tiempo del giro; trabada se queda abajo. La bola brilla mientras la nota está en la pista
  const u=sp?t-RULES.spinAt(sp):9,jam=S.reel&&S.reel.sp.jam||at0&&at0.jam,k=jam||S.win?1:u<.8?ease(u*3):u<1.2?1-ease((u-.8)/.4):0,by=T+R(mix(8,36,k)),hot=sp&&sp.lane>=0&&!sp.jam&&mod(t,.5)<.25;
  rect(X+46,T+20,7,9,DARK);rect(X+46,T+21,6,7,'#a8683c');rect(X+46,T+21,6,2,'#fce49c');rect(X+48,Math.min(by,T+22),4,Math.abs(T+24-by)+1,DARK);rect(X+49,Math.min(by,T+22),2,Math.abs(T+24-by)+1,'#c4ccd0');rect(X+46,by-3,8,7,DARK);rect(X+47,by-4,6,9,DARK);const kc=jam||hot?['#4470b4','#9cd8f0']:[FOE,'#de6a4a'];rect(X+47,by-2,6,5,kc[0]);rect(X+48,by-3,4,7,kc[0]);rect(X+48,by-2,2,2,kc[1]);
  for(let i=0;i<3;i++){const rx=X-35+i*25,ry=T+11,stop=sp?S.reel&&S.reel.sp===sp?S.reel.stop:0:3,spin=sp&&i>=stop,shown=sp||at0,on=shown&&!spin;g.save();g.beginPath();g.rect(rx,ry,20,14);g.clip();
   const a=(sp||A)&&ATTACK[(sp||A).attack],flash=on&&S.power>.1&&mod(S.time*9,1)<.5;rect(rx,ry,20,14,flash?'#fcfcf4':on?blend('#c4bcb4',a.c,.45):low&&!spin?'#e0b0a0':'#c4bcb4');
   if(spin){const o=mod(S.time*110+i*9,56);for(let m=0;m<3;m++){const d=ATLAS.pos['s_'+REEL[mod(m-Math.floor(o/14),4)]];g.drawImage(img.sheet,d[0],d[1],d[2],d[3],rx+10-(d[2]>>1),R(ry+m*14+mod(o,14)-12),d[2],d[3]);}}
   else{let name;if(S.win)name='hurt';else if(S.laugh)name=i===1?'skull':'shut';else if(on)name=i===2&&(sp||at0).jam?'hurt':a.s;else name=i===1&&!low?(A?a.s:'coin'):hurt?'hurt':mod(t,4)>3.7?'shut':'eye';
    const d=ATLAS.pos['s_'+name],e=name==='eye'||name==='shut';g.drawImage(img.sheet,d[0],d[1],d[2],d[3],rx+10-(d[2]>>1)+(name==='eye'?look*2:0),ry+(e?4:3),d[2],d[3]);}
   rect(rx,ry,20,1,'#84788a');g.restore();}
  const wh=S.bossHit>.85||dead&&S.win<1.4;spr('boss',X,Y,{flat:wh?'#fce8d0':null,edge:low?GOLD:null});
  // Bombillas: alternas a tiempo, a la carrera durante el giro y el premio gordo; se funden con el daño
  const run=sp||A&&A.attack==='jackpot';if(!wh)for(let i=0;i<9;i++){const o=(i-4)*8,on=run?mod(i-Math.floor(t*8),3)===0:(i+Math.floor(t))%2===0&&!(low&&mod(i*5+Math.floor(t*4),7)<3);rect(X+o-1,T+3+(Math.abs(i-4)>>1),2,2,on?'#fcfcf4':'#a8683c');}
  if(hp<.7){const c=[[-30,30],[24,6],[-12,8]];c.slice(0,low?3:1).forEach(([a,d],i)=>{if((Math.floor(t*4)+i)%4)return;rect(X+a,T+d,9,2,'#58c4c8');rect(X+a+4,T+d+3,7,1,'#a84878');});}}
 // Salas normales vivas: ojos en las celdas y fuego en la fundición, siempre a tempo
 function hall(i,t){const b=Math.floor(t);
  if(i===0){for(const[x,y,n]of[[69,38,0],[78,50,3],[243,46,1],[253,36,4]]){if((b+n)%6===0||mod(t+n*.3,4)>3.8)continue;const m=(b+n)%4<2?0:1;rect(x+m,y,2,2,'#fce49c');rect(x+5+m,y,2,2,'#fce49c');}
   for(const[x,y]of[[104,40],[216,40]]){const f=Math.floor(t*4+x)%2;g.globalAlpha=.13;rect(x-9,y-8,19,20,'#78acdc');g.globalAlpha=1;rect(x-1,y+3,3,6,'#6c5460');rect(x-2,y-2,5,5,'#4470b4');rect(x-1+f,y-5,3,7,'#4470b4');rect(x-1,y-1,3,4,'#9cd8f0');}
   const d=mod(t*.5,1);if(d<.5)rect(78,20+d*2*62,1,3,'#78a8bc');else if(d<.6)rect(75,84,7,1,'#a8d0dc');}
  else if(i===2){for(const[x,y]of[[78,80],[232,84],[54,132],[262,140]])for(const[a,h]of[[0,4],[3,1],[7,2],[10,4]]){const f=Math.floor(t*4+a+x)%2;rect(x+a,y+h-3-f,1,3+f,'#e8ac48');rect(x+a,y+h-2,1,2,'#fce49c');}
   for(const[x,n]of[[78,0],[238,3]]){const o=(b+n)%6;if(o<2){rect(x,36,2,2,'#a8d078');rect(x+3,36,2,2,'#a8d078');}}
   for(let n=0;n<7;n++){const u=mod(t*.09+n*.29,1),x=118+n*14+Math.sin(t*.7+n*2)*5,y=60-u*38;if(u<.85){g.globalAlpha=.5*(1-u);rect(x-1,y,3,3,'#a8d078');rect(x,y+3,1,2,'#548c58');g.globalAlpha=1;}}
   g.globalAlpha=.16;for(let n=0;n<6;n++){const y=70+n*17,x=48+mod(n*83+t*(5+n),260)-30;rect(x,y,46+n*4,2,'#c4dcc0');rect(x+8,y+2,30,1,'#c4dcc0');}g.globalAlpha=1;}
  else{const p=1-mod(t,1);g.globalAlpha=.1+.16*p;rect(104,40,112,24,'#fce49c');g.globalAlpha=1;for(let n=0;n<16;n++){const u=mod(t*.22+n*.137,1),x=(n%2?212:108)+Math.sin(n*9+t)*7+(n%2?1:-1)*(n*5%34);if(u<.8)rect(x,64-u*52,1,u<.4?2:1,u<.4?'#fce49c':'#e88c38');}
   for(const s of[-1,1])for(let n=0;n<6;n++){const y=66+mod(n*19+t*14,108),z=1+(y-134)/119;rect(160+s*97*z-1,y,Math.max(1,R(4*z)),1,'#fcfcf4');}}
  // Sala superada: la puerta del fondo se abre y deja ver la luz de la siguiente
  if(S.clear){const r=48*ease(S.clear/.6);for(let y=0;y<r;y++){const w=Math.sqrt(r*r-y*y);rect(160-w,64-y,w*2,1,'#e88c38');rect(160-w*.75,64-y*.8,w*1.5,1,'#fcd878');}}}
 // Cierre y apertura en círculo entre salas
 function iris(r){if(r>=150)return;for(let y=WY0;y<WY0+WH;y++){const d=Math.abs(y-64),w=d<r?Math.sqrt(r*r-d*d):0;rect(WX0,y,Math.max(1,160-w-WX0),1,DARK);rect(160+w,y,WX0+WW-160-w,1,DARK);}}
 // Bóveda viva: antorchas y destellos del oro, siempre a tempo
 function vault(t){const A=S.atk2&&S.atk2.attack!=='coin'?S.atk2:null,fc=A?[blend(ATTACK[A.attack].c,'#3c3048',.35),ATTACK[A.attack].c]:['#cc7434','#f0a454'];
  if(S.atk2&&(S.atk2.attack==='coin'||S.atk2.attack==='jackpot'))for(let i=0;i<14;i++){const x=(i*61)%2?54+(i*23)%58:208+(i*31)%56,y=12+mod(i*37+S.time*70,150);rect(x,y,3,mod(i+Math.floor(t*4),2)?3:1,GOLD);rect(x,y,2,1,'#fce49c');}
  for(const x of[63,256]){const f=Math.floor(t*4)%2;g.globalAlpha=.12;rect(x-9,18,19,20,fc[1]);rect(x-6,14,13,26,fc[1]);g.globalAlpha=1;rect(x-2,26,5,6,fc[0]);rect(x-1+f,23,3,8,fc[0]);rect(x-1,27,3,5,'#fce49c');}
  [[96,63],[222,60],[60,82],[262,84],[92,103],[230,98],[74,140],[254,150],[82,72],[208,74]].forEach(([x,y],i)=>{if((Math.floor(t)+i*3)%5||mod(t,1)>.4)return;rect(x,y-1,1,3,'#fcfcf4');rect(x-1,y,3,1,'#fcfcf4');});}
 // ---------- Ataque cargado: uno a la vez, llena su rodillo ----------
 const band=(l0,l1,y,c)=>{const z=(y-HY)/119+1;if(z<=.24)return;const cx=160+WX*(1-z)*(1-z),a=R(cx+(l0-2)*LW*z),b=R(cx+(l1-2)*LW*z);if(b>a){g.fillStyle=c;g.fillRect(a,y,b-a,1);}};
 function beam(l,wide,y0,c,wob){for(let y=R(y0);y<HY+10;y++){const q=wob?((y*7+(S.time*18|0)*5)%5-2)*.018:0;wide.forEach((w,i)=>w>0&&band(l+.5-w+q,l+.5+w+q,y,c[i]));}}
 // Mancha redonda tumbada sobre la pista: centro en el carril u y profundidad p
 function disc(u,p,rl,rp,col){for(let y=TOP;y<HY+10;y++){const z=(y-HY)/119+1,q=((1/z-1)/3-p)/rp;if(q<-1||q>1)continue;const w=Math.sqrt(1-q*q)*rl;band(Math.max(0,u-w),Math.min(4,u+w),y,col);}}
 function shot(e){const a=1-e.k,l=e.l,k=e.k,c=[LOW[l],EL[l],LIT[l],'#fcfcf4'],w=k>.4?1:k>.2?.6:.25;if(e.echo)g.globalAlpha=.7;
  if(e.id==='archer'){const p=cl(a*3.4),q=at(l,p),z=q[2];beam(l,[.42*w,.3*w,.13*w],q[1],[LOW[0],EL[0],LIT[0]],1);for(let i=0;i<8;i++){const r=(i+.5)/8;if(r>p)continue;const f=at(l,r),h=R((9+(i*7+(S.time*14|0))%4*2)*f[2]*w),X=f[0]+((i%2)*2-1)*8*f[2];for(let j=0;j<h;j++){const v=Math.max(1,R((1-j/h)*7*f[2]));rect(X-v/2,f[1]-j,v,1,j<h*.35?LIT[0]:j<h*.7?EL[0]:LOW[0]);}}
   if(p<1){const u=Math.max(1,R(2*z));for(let j=0;j<4;j++)rect(q[0]-j-.5,q[1]-6+j,j*2+1,1,'#fcfcf4');rect(q[0]-.5,q[1]-2,u,R(14*z),'#fcfcf4');}}
  // Mago: explosión con cristales donde había más enemigos
  if(e.id==='mage'){const o=e.at||{l:1,p:.4},u=o.l+.5,r=ease(a*3.2),R0=e.rar?1.75:1.5,rp=e.rar?.4:.24;if(a<.7){disc(u,o.p,R0*r,rp*r,c[0]);disc(u,o.p,R0*.8*r,rp*.8*r,k>.75?c[3]:c[1]);if(k>.55)disc(u,o.p,R0*.45*r,rp*.45*r,k>.75?c[3]:c[2]);}
   for(let i=0;i<12;i++){const q=i/12*TAU,x=u+Math.cos(q)*R0*.8*r,pp=o.p+Math.sin(q)*rp*.8*r;if(x<.1||x>3.9||pp<0)continue;const m=sh(x,pp),z=m[2],h=R((11+i*5%7)*z*w*r),v=Math.max(1,R(2.6*z));if(h<2)continue;rect(m[0]-v-1,m[1]-h,v*2+2,h+1,DARK);rect(m[0]-v,m[1]-h+1,v*2,h-1,c[1]);rect(m[0]-v,m[1]-h+1,v,h-1,c[2]);rect(m[0]-v+1,m[1]-h-1,Math.max(1,v),2,c[3]);}}
  // Nigromante: columnas de sombra y calaveras que suben
  if(e.id==='necro')for(const q of e.pts){const v=Math.max(2,R(8*q.z*w)),h=R(70*ease(a*4));rect(q.x-v-1,q.g-h,v*2+2,h,'#1c1428');rect(q.x-v+1,q.g-h,v*2-2,h,c[0]);for(let i=0;i<5;i++)rect(q.x-v+2+(i*5)%(v*2-2),q.g-mod(i*17+S.time*90,Math.max(1,h)),1,5,c[2]);const d=ATLAS.pos.s_skull;g.drawImage(img.sheet,d[0],d[1],d[2],d[3],R(q.x-d[2]/2),R(q.g-14-a*46),d[2],d[3]);}
  // Paladín: la pista se ilumina y un haz cae sobre cada placa
  if(e.id==='paladin'){if(k>.45){g.globalAlpha=.3;beam(1.5,[2,1.2],TOP,['#a8d078','#fce49c']);g.globalAlpha=1;}for(const q of e.pts){const v=Math.max(2,R(9*q.z*w));rect(q.x-v,WY0,v*2,q.g-WY0,c[1]);rect(q.x-v+1,WY0,v*2-2,q.g-WY0,'#fce49c');rect(q.x-v/2,WY0,v,q.g-WY0,'#fcfcf4');}const m=heroAt(l),y=m[1]-34-a*10;rect(m[0]-2,y-6,5,13,DARK);rect(m[0]-6,y-3,13,5,DARK);rect(m[0]-1,y-5,3,11,'#fce49c');rect(m[0]-5,y-2,11,3,'#fce49c');}
  if(e.id==='warrior'||e.id==='bard'){const p=cl(a*1.7)*.75;for(let r=2;r>=0;r--){const pp=p-r*.06;if(pp<0)continue;for(let i=0;i<=80;i++){const u=i/80,o=Math.sin(u*Math.PI),q=sh(u*4,pp+o*.05),h=R((r?5:e.id==='bard'?6:12)*o*q[2]*w);if(h<1)continue;const v=Math.ceil(2.4*q[2]);if(!r)rect(q[0],q[1]-h-1,v,h+3,DARK);rect(q[0],q[1]-h,v,h+1,r?c[0]:c[1]);if(!r){rect(q[0],q[1]-h,v,Math.ceil(h*.6),c[2]);rect(q[0],q[1]-h,v,Math.max(1,h*.2),c[3]);}}}}g.globalAlpha=1;}
 // Bombardero: la bomba vuela por encima de todos y revienta un tiempo después
 function bomb(e){const a=1-e.k,l=e.l;if(e.id==='bomber'&&a<.99){const m=heroAt(l),b=[sh(2,.62)[0],sh(2,.62)[1]],u=cl(a*.87),x=mix(m[0],b[0],u),y=mix(m[1]-16,b[1],u)-Math.sin(u*Math.PI)*46,z=mix(1,.6,u),v=R(6*z);if(u<.99){rect(x-v,y-v+1,v*2,v*2-2,DARK);rect(x-v+1,y-v,v*2-2,v*2,DARK);rect(x-v+1,y-v+1,v*2-2,v*2-2,'#54405c');rect(x-v+2,y-v+2,2,2,'#fcfcf4');rect(x+1,y-v-3,2,3,'#9c6444');rect(x+1,y-v-5,3,3,mod(S.time*16,2)<1?'#fce49c':'#de6a4a');}}}
 function fxs(){for(const e of S.fx){if(e.t==='shot')bomb(e);if(e.t==='blast'){const a=1-e.k,r=ease(a*2.6),u=e.l+.5,p=e.p+.1;if(a<.8){disc(u,p,1.55*r,.34*r,'#8c4438');disc(u,p,1.25*r,.27*r,'#de6a4a');if(a<.5){disc(u,p,.9*r,.19*r,'#f8c070');disc(u,p,.5*r,.1*r,'#fcfcf4');}}}if(e.t==='spikes'){const a=1-e.k;for(const p of[.6,.36,.14]){const L=at(0,p),Q=at(3,p),w=(Q[0]-L[0])/3,h=R(w*.62*ease((a-p*.25)*7)*(1-cl((a-.55)*3)));if(h>1)for(let i=0;i<8;i++){const x=R(L[0]+w*(i/2-.25)),y=R(L[1]);for(let j=-1;j<h;j++){const q=Math.max(0,R((1-j/h)*w*.17));rect(x-q-1,y-j,q*2+3,1,DARK);if(j>=0&&j<h-1){rect(x-q,y-j,q+1,1,'#f4f4ec');if(q)rect(x+1,y-j,q,1,'#84889c');}}}}}if(e.t==='boom'){const Y=e.near?.24:.68,a=1-e.k,r=ease(a*3);if(a<.75){disc(2,Y,2.6*r,(.7-e.p*.55)*r,'#8c4438');disc(2,Y,2.3*r,(.6-e.p*.5)*r,e.k>.8?'#fcfcf4':'#de6a4a');if(e.k>.5)disc(2,Y,1.7*r,(.42-e.p*.3)*r,e.k>.75?'#fcfcf4':'#fce49c');for(let i=0;i<7;i++){const q=sh(.3+i*.57,(e.near?.05:.4)+(i*3%5)*(e.near?.07:.12)),v=R((5+i%3*2)*(1-a*.6)*q[2]*2);rect(q[0]-v,q[1]-a*22-v,v*2,v*2-1,i%2?'#a8683c':'#6c5460');rect(q[0]-v+1,q[1]-a*22-v,v,v,i%2?GOLD:'#a89478');}}}
   if(e.t==='note'){const u=ease(1-e.k),A=heroAt(e.l),B=heroAt(e.to),x=mix(A[0],B[0],u),y=mix(A[1],B[1],u)-20-Math.sin(u*Math.PI)*16;rect(x-3,y-1,5,4,DARK);rect(x+1,y-7,3,9,DARK);rect(x-2,y,3,2,LIT[e.to]);rect(x+2,y-6,1,8,LIT[e.to]);rect(x+3,y-6,2,2,LIT[e.to]);}
   if(e.t==='slash'){const a=1-e.k,r=(e.big?11:8)+a*(e.big?11:7),w=e.k>.5?2:1;for(let i=0;i<8;i++){const q=i/8*TAU+.4;for(let j=R(r*(.45+a*.4));j<r;j++)rect(e.x+Math.cos(q)*j,e.y+Math.sin(q)*j*.8,w,w,i%2&&e.big?GOLD:'#fcfcf4');}}
   if(e.t==='arc'){let X=e.x,Y=e.y;for(let i=1;i<=6;i++){const q=i/6,j=i<6?((i*37+(S.time*20|0)*13)%9-4):0,nx=mix(e.x,e.x2,q)+j,ny=mix(e.y,e.y2,q)-Math.sin(q*Math.PI)*8,n=Math.ceil(Math.hypot(nx-X,ny-Y));for(let m=0;m<n;m++)rect(mix(X,nx,m/n)-1,mix(Y,ny,m/n)-1,3,3,LOW[2]);for(let m=0;m<n;m++)rect(mix(X,nx,m/n),mix(Y,ny,m/n),1,1,'#fcfcf4');X=nx;Y=ny;}}}}
 // ---------- Datos: en la máquina, fuera de la batalla ----------
 // ---------- Tutorial ----------
 const LESSON={hit:['Pulsa su tecla','Justo cuando pise la línea'],plate:['Con placa, vuelve','Dale otra vez'],off:['Disco violeta','Cae entre dos golpes'],hero:['Llena la barra','Tu héroe ataca solo'],all:['¡Todo junto!','Sin monstruo, no pulses']};
 function coach(G,beat){const c=G.coach,w=RULES.LESSONS[c.i];if(!w||G.over)return;const[a,b]=LESSON[w.id],since=beat-c.at,ok=c.ok&&since<1.6,no=c.ok===false&&since<4,wild=G.empties-c.empties>1,s=ok?'¡Bien!':a,d=ok?'':no?'¡Casi! Otra vez':wild?'Sin monstruo, no pulses':b,W=Math.max(tw(s,2),tw(d))/2+8;
  g.globalAlpha=.85;rect(160-W,18,W*2,d?25:16,DARK);g.globalAlpha=1;text(s,160,26,ok?'#a8d078':GOLD,{u:2});if(d)text(d,160,37,no?'#ff9a86':wild?'#ff9a86':INK);
  // La tecla viaja encima del monstruo y se enciende cuando toca pulsar
  for(const f of G.foes){if(f.state!=='live')continue;const q=pose(f,beat);if(q.p>.7)continue;if(w.id==='hero'&&G.fires[0]===c.fires&&f.b-beat>2.2)continue;const h=ATLAS.pos[f.type+'0_'+level(q.z)][3],now=Math.abs(f.b-beat)<.3,x=R(q.x),y=R(q.y-h-f.plates*4-8);rect(x-5,y-5,11,11,DARK);rect(x-4,y-4,9,9,now?'#fcfcf4':f.b-beat<1.2?GOLD:'#6c5460');text(KEYS[f.l],x+.5,y+.5,now||f.b-beat<1.2?DARK:INK);}
  if(w.id==='hero'&&G.fires[0]===c.fires){const x=R(sh(.5,-.058)[0])-15,c=mod(beat,1)<.5?GOLD:'#fcfcf4';for(const[a,b,w,h]of[[-2,-3,34,2],[-2,13,34,2],[-2,-3,2,18],[30,-3,2,18]])rect(x+a,165+b,w,h,c);}}
 function hud(G,beat){const h=G.boss/G.maxBoss,rm=S.room;relicBar(G.perks,G,beat);
  if(rm<0){rect(104,7,112,2,'#542030');rect(104,7,112*h,2,S.bossHit>.6?'#f4b8a0':FOE);rect(104,7,112*h,1,'#de6a4a');for(let i=1;i<8;i++)rect(104+14*i,7,1,2,DARK);rect(104,11,112*cl(beat/RULES.BEATS),1,'#a89ca0');}
  else{const q=G.coach?G.coach.i/RULES.LESSONS.length:cl(beat/G.beats),x=104+R(106*q);rect(104,7,112,2,'#40303f');rect(104,7,x-104,2,'#a8683c');rect(104,7,x-104,1,GOLD);rect(209,3,9,9,DARK);rect(210,4,7,8,'#a8683c');rect(211,5,5,7,S.clear?'#fce49c':'#543c54');rect(214,8,1,1,GOLD);rect(x-2,5,5,6,DARK);rect(x-1,6,3,4,'#fcfcf4');}
  for(let l=0;l<4;l++){const x=R(sh(l+.5,-.058)[0])-15,need=RULES.need(G,l),ch=G.charge[l],on=S.press[l]>.2,y=on?165:164,cw=24/need;rect(x-1,y-1,32,16,DARK);rect(x,y,30,14,need-ch<=2?EL[l]:'#6c5460');rect(x+1,y+1,28,12,on?LOW[l]:'#543c54');rect(x+1,y+1,28,1,on?EL[l]:'#6c5460');text(KEYS[l],x+15,y+5.5,on?'#fcfcf4':INK,{line:DARK});rect(x+2,y+9,26,3,DARK);for(let i=0;i<Math.floor(ch);i++)rect(x+3+i*cw,y+10,Math.max(1,cw-(cw>=2?1:0)),1,LIT[l]);}
  // Contador de combo como un número de rodillo
  const c=G.combo,m=RULES.mult(G);text(c,24,64-R(S.pop*2),c>19?'#8c3c50':'#48304c',{u:c>99?3:4});text('combo',24,76,'#6c5460');if(m>1)text('x'+m,24,84,'#8c4438',{u:1});
  spr('heart',24,113);const hp=mix(G.hp,Math.min(G.maxHp,G.hp+RULES.HEAL),S.clear?ease((S.clear-.5)/.8):0)/G.maxHp;if(S.clear>.5&&!G.coach)text('+'+RULES.HEAL,29,108,'#a8d078',{al:'l'});for(let i=0;i<(G.shield||0);i++){const x=12+(i%2)*21+(i>1?-1:0),y=i>1?104:109,on=S.guard>.5;rect(x-1,y-1,5,6,DARK);rect(x,y,3,3,on?'#fcfcf4':'#8cb464');rect(x+1,y+3,1,1,'#548c58');}rect(11,115,26,4,DARK);rect(12,116,24*hp,2,S.hurt>.4?'#f4e4d8':hp<.3&&mod(beat,1)<.5?'#de6a4a':FOE);
  if(G.coach){text('Tutorial',24,141,GOLD);text(Math.min(RULES.LESSONS.length,G.coach.i+1)+'/'+RULES.LESSONS.length,24,152,'#c0b8b0');spr('horn0_0',296,82);text('Esc:',296,122,'#c0b8b0');text('saltar',296,133,GOLD);return;}
  text('Sala '+(rm<0?4:rm+1)+'/4',24,141,GOLD);text(G.room&&G.room.hard?'¡Difícil!':ROOM[rm<0?3:rm],24,152,G.room&&G.room.hard?'#de6a4a':'#c0b8b0');
  // Rodillo de la derecha: el truco del enemigo nuevo
  if(S.tip){spr(S.tip.n+'0_0',296,82);const w=S.tip.s.split(' '),L=[];let q='';for(const v of w){if(tw(q+' '+v)>27&&q){L.push(q);q=v;}else q=q?q+' '+v:v;}L.push(q);L.forEach((v,i)=>text(v,296,131+(i-(L.length-1)/2)*8,'#d8d0c4'));}else if(S.atk2){const a=ATTACK[S.atk2.attack],d=ATLAS.pos['s_'+a.s];g.drawImage(img.sheet,d[0],d[1],d[2],d[3],296-(d[2]>>1),62,d[2],d[3]);text(a.n.replace(/[¡!]/g,'').split(' ')[0],296,82,'#48304c');text('Tragón',296,122,'#c0b8b0');text(Math.ceil(h*100)+'%',296,133,h<.4?'#e8ac48':'#de6a4a',{u:2});}else{text('Mejor',296,64,'#6c5460');text(G.best,296,75,'#48304c',{u:2});if(rm>=0){text('Aguanta',296,122,'#c0b8b0');text(Math.max(0,Math.ceil((G.beats-Math.max(0,beat))*60/RULES.BPM)),296,134,GOLD,{u:3});}else{text('Tragón',296,122,'#c0b8b0');text(Math.ceil(h*100)+'%',296,133,h<.4?'#e8ac48':'#de6a4a',{u:2});}}}
 const coin=c=>{const d=mod(c.k*7,1);if(c.big)spr('coin'+(d<.5?0:1)+'_4',c.x,c.y+4);else{rect(c.x-2,c.y-2,4,4,DARK);rect(c.x-1,c.y-1,2,2,d<.5?'#fce49c':GOLD);}};
 function scene(fl,rm=-1){g.setTransform(2,0,0,2,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.drawImage(rm<0?bgs[fl]:img['bg'+(rm+1)],0,0);}
 const clip=fn=>{g.save();g.beginPath();g.rect(WX0,WY0,WW,WH);g.clip();fn();g.restore();};
 function finish(){if(S.gray>.02&&!S.lesson){g.save();g.globalCompositeOperation='saturation';g.globalAlpha=S.gray*.9;g.fillStyle='#777';g.fillRect(0,0,BW,BH);g.restore();}
  const j=S.shake*(S.calm?.25:1)*2,f=wide?Math.min(cv.width/BW,cv.height/BH)/2:scale,z=f>=1&&f-Math.floor(f)<.02?Math.floor(f):f;view=z;out.setTransform(1,0,0,1,0,0);out.fillStyle='#302430';out.fillRect(0,0,cv.width,cv.height);out.imageSmoothingEnabled=scale<1;out.drawImage(buf,R((cv.width-640*z)/2+R(Math.sin(S.time*90)*j)*2*z),R((cv.height-360*z)/2+R(Math.cos(S.time*73)*j*.6)*2*z),R(640*z),R(360*z));}
 function game(G,beat){if(!ready)return;const t=beat;S.spins=G.spins?G:null;S.room=(G.room?G.room.i:-1);S.lesson=!!G.coach;S.team=G.team||RULES.TEAM;reach=RULES.early(G)/RULES.APPROACH;WX=G.coach?0:warpAt(Math.min(beat,G.beats));scene(G.floor,S.room);clip(()=>{if(S.room>=0)hall(S.room,t);else{vault(t);if(S.win<2.4)boss(t,G.boss/G.maxBoss);}road(t);
   if(S.dim>.05){g.globalAlpha=S.dim>.5?.3:.15;rect(0,0,BW,BH,'#241a26');g.globalAlpha=1;}
   for(const e of S.fx)if(e.t==='shot'){shot(e);if(e.l2!=null)shot({...e,l:e.l2});} // debajo de los monstruos: quien sobrevive se sigue viendo
   if(!S.win)for(const f of G.foes.filter(f=>f.state==='live'||f.state==='held').sort((a,b)=>b.b-a.b))foe(f,beat,t);
   fxs();for(let l=0;l<4;l++)hero(l,G,t);
   for(const f of S.fly){g.globalAlpha=f.k>.5?1:.5;spr(f.n,f.x,f.y,{rot:f.rot,flat:f.k>.92?'#fcfcf4':null});}g.globalAlpha=1;for(const c of S.loot)if(!c.home)coin(c);for(const p of S.parts){const r=p.k>.4?p.r:1;rect(p.x,p.y,r,r,p.c);}if(S.clear>1.2)iris(150*(1-ease((S.clear-1.2)/.8)));else if(beat<-3.2&&!G.over)iris(150*ease((beat+4)/.8));});
  g.drawImage(img.frame,0,0);
  hud(G,beat);if(G.coach)coach(G,beat);for(const c of S.loot)if(c.home)coin(c);
  if(S.banner){const q=S.banner,z=q.k>.93?4:3;text(q.s,S.room<0?bossAt()[0]:160,S.room<0?78:27,q.c,{u:z,line:DARK});}
  for(const n of S.nums)text(n.s,n.x,n.y,n.c,{u:n.u,line:DARK});for(let l=0;l<4;l++){const j=S.judge[l];if(j)text(j.s,at(l,0)[0],HY-12-R((1-j.k)*4),j.c||INK,{line:DARK});}
  if(beat<0&&!G.over&&!G.coach){const n=Math.ceil(-beat);text(n>3?ROOM[S.room<0?3:S.room]:n,160,92,GOLD,{u:n>3?5:8,line:DARK});}if(G.over)text({won:S.room>=0?S.clear<1.15?G.coach?'¡A jugar!':'¡Superada!':'':S.win>1.3?'¡Botín!':'',dead:'Caíste',time:'Se escapó'}[G.over],160,86,G.over==='won'?GOLD:INK,{u:5,line:DARK});finish();}
 // ---------- Pantallas en pergamino ----------
 function paper(x,y,w,h){rect(x-1,y-1,w+2,h+3,DARK);rect(x,y,w,h,'#d8d4b4');rect(x,y+h-2,w,2,'#a89478');rect(x+w-1,y,1,h,'#a89478');for(const Y of[y-3,y+h-2]){rect(x-5,Y-1,w+10,7,DARK);rect(x-4,Y,w+8,5,'#ece8cc');rect(x-4,Y+3,w+8,2,'#a89478');for(const X of[x-6,x+w+3]){rect(X-1,Y-1,5,7,DARK);rect(X,Y,3,5,'#8c3c50');rect(X,Y,1,5,'#b5383c');}}}
 const opt=(k,s,x,y,on,ink='#48304c')=>{const b=on&&mod(S.time*1.65,1)<.5?1:0;rect(x-5,y-5+b,10,10-b,DARK);rect(x-4,y-4+b,8,7-b,on?FOE:'#6c5460');if(!b)rect(x-4,y+2,8,1,on?'#7a2440':'#40303f');text(k,x,y-.5+b,INK);text(s,x+8,y,ink,{al:'l'});};
 function base(fl,rm=-1){WX=0;S.lesson=false;S.room=rm;S.clear=0;reach=.1;S.gray=0;S.shake=0;S.spins=null;S.atk2=null;S.laugh=0;S.win=0;scene(fl,rm);clip(()=>{if(rm>=0)hall(rm,S.time*1.65);else{vault(S.time*1.65);boss(S.time*1.65,1);}road(S.time*1.65);});}
 function menu(o){if(!ready)return;const t=S.time*1.65;base(o.floor);for(let l=0;l<4;l++)hero(l,null,t);g.drawImage(img.frame,0,0);text('Mazmorra Corrupta',160,8,INK);paper(112,72,96,60);opt('J',o.loading?'Cargando':o.sub?'Volver':'Jugar',123,83,1);if(!o.sub){opt('F','Fácil: '+(o.easy?'sí':'no'),123,96,0);opt('K','Tutorial',123,109,0);opt('D','Ajustes',123,122,0);}else{opt('D','Menos movimiento: '+(o.calm?'sí':'no'),123,96,0);opt('K','Volumen: '+R(o.volume*10),123,109,0);}
  spr('horn0_0',24,86);spr('jump0_0',296,84);text('Mazmorra',24,109,'#c0b8b0');text('Corrupta',24,116,'#de6a4a');text('3 paradas',24,141,'#c0b8b0');text('y El Tragón',24,152,GOLD);for(let l=0;l<4;l++)text(KEYS[l],heroAt(l)[0],171,INK,{u:2,line:DARK});finish();}
 // ---------- Entre salas ----------
 const KIND={normal:['Sala'],hard:['Difícil'],rest:['Descanso'],chest:['Tesoro'],mystery:['Sorpresa']},PRIZE={hero:'Héroe',relic:'Reliquia'};
 function backdrop(st,o,title){const t=S.time*1.65;S.team=o.run.team;S.lesson=false;S.room=st;WX=0;S.gray=0;S.shake=0;S.spins=null;S.atk2=null;S.clear=0;scene(0,st);clip(()=>{hall(st,t);road(t);for(let l=0;l<4;l++)hero(l,null,t);g.globalAlpha=.62;rect(0,0,BW,BH,DARK);g.globalAlpha=1;});g.drawImage(img.frame,0,0);text(title,160,8,INK);return t;}
 // Los laterales son iguales en cartas y mapa: parada, vida, equipo y quién viene
 function sides(o,t,a,b){
  for(let l=0;l<4;l++){const x=R(sh(l+.5,-.058)[0])-15,h=o.run.team[l];rect(x-1,163,32,16,DARK);rect(x,164,30,14,RARE[h.rar][2]);rect(x+1,165,28,12,'#543c54');text(KEYS[l],x+15,171,INK,{line:DARK});}
  text('Parada',24,64,'#6c5460');text(Math.max(1,Math.min(4,o.stage+(o.map?2:1)))+'/4',24,75,'#48304c',{u:2});spr('heart',24,113);S.hpShow=mix(S.hpShow??o.run.hp,o.run.hp,.12);const hp=S.hpShow/100;rect(11,115,26,4,DARK);rect(12,116,24*hp,2,hp<.3?'#de6a4a':FOE);text(R(o.run.hp),33,110,'#c0b8b0');
  text(a,24,141,'#c0b8b0');text(b,24,152,GOLD);
  if(o.guest){spr(o.guest+(mod(t,1)<.5?0:1)+'_0',296,82);text('Te espera:',296,122,'#c0b8b0');text(GUEST[o.guest],296,133,GOLD);}else{pic('k_boss',296,72);text('Al final:',296,122,'#c0b8b0');text('El Tragón',296,133,GOLD);}relicBar(o.run.perks,null,t);}
 const CARD={hero:['Botín de la sala','Elige un héroe'],relic:['Botín de la sala','Elige una reliquia'],start:['Antes de entrar','Elige una reliquia'],rest:['Descanso','Respira un momento'],chest:['Tesoro corrupto','Todo tiene un precio']};
 // Tres cartas de cualquier tipo: héroe, reliquia o cura. La elegida se queda y las otras caen
 function cards(o){if(!ready)return;const st=cl2(o.stage),T=CARD[o.kind],t=backdrop(st,o,T[0]),n=o.cards.length;
  text(o.pick<0?T[1]:o.pick<n?'¡Hecho!':'Seguimos igual',160,24,GOLD,{u:2,line:DARK});
  o.cards.forEach((c,i)=>{const on=o.pick===i,off=o.pick>=0&&!on,x=160+(i-(n-1)/2)*71,y=R(34+(1-ease((o.age-i*.12)/.35))*-150+(off?ease(o.out*2.2)*150:0)+(on?-2:0)),rr=c.heal?['Hoguera','#7a2440','#de6a4a']:RARE[c.rar],fl=on&&o.out<.12,jump=on?R(Math.abs(Math.sin(o.out*12))*5):0;clip(()=>{
    rect(x-32,y-1,65,107,DARK);rect(x-31,y,63,105,fl?'#fcfcf4':'#d8d4b4');rect(x-31,y+103,63,2,'#a89478');rect(x-31,y,63,11,rr[1]);rect(x-31,y,63,2,rr[2]);text(rr[0],x+.5,y+6.5,INK);
    const flat=c.heal||c.relic;rect(x-21,y+15,43,36,DARK);rect(x-20,y+16,41,34,flat?'#3a2c44':LOW[c.l]);rect(x-20,y+16,41,flat?28:24,flat?'#543c54':EL[c.l]);if(c.rar)for(let k=0;k<6;k++)if((k+Math.floor(t*2))%3===0)rect(x-17+k*7,y+20+(k*11)%17,1,3,'#fcfcf4');
    let name,tag,ink,L;
    if(c.heal){pic('k_rest',x+.5,y+33-jump+(mod(t,1)<.5?0:1));name='Curarse';tag='+'+c.heal+' de vida';ink='#345c54';L=['Ahora tienes',R(o.was?o.was.hp:o.run.hp)+' de 100'];}
    else if(c.relic){pic('r_'+c.id,x+.5,y+32-jump+(on||mod(t+i*.3,2)>=1?0:1));name=RELIC[c.id][0];tag=c.toll?'Cuesta '+c.toll+' de vida':c.up?'¡Mejora!':'Nueva';ink=c.toll||!c.up?'#8c3c50':'#345c54';L=wrap(RELIC[c.id][1](RULES.PERKS[c.id][c.rar]),58);}
    else{shadow(x,y+46,20);spr(heroName(c,on||mod(t+i*.3,2)>1.5?2:mod(t+i*.3,1)<.5?0:1),x,y+46-jump,{flat:fl?'#fcfcf4':null});name=NAME[c.id];tag=c.swap?'Por '+NAME[(o.was||o.run).team[c.l].id]:'Más fuerte';ink=c.swap?'#8c3c50':'#345c54';L=wrap(o.run.alts&&o.run.alts[c.id]?ALT[c.id][1]:DOES[c.id][Math.min(1,c.rar)],58);if(c.rar>1)L.push('y su copia repite');}
    text(name,x+.5,y+58,'#48304c');text(tag,x+.5,y+66,ink);L.forEach((v,k)=>text(v,x+.5,y+76+k*7,'#6c5460'));});
   if(!off){const b=o.pick<0&&mod(t,1)<.5?1:0;rect(x-7,y+100+b,15,13-b,DARK);rect(x-6,y+101+b,13,10-b,FOE);text(KEYS[i],x+.5,y+106+b,INK,{u:2});}});
  if(o.pick<0)opt('K',o.kind==='chest'?'No, gracias':'Seguir sin nada',134,157,0,INK);
  sides(o,t,'Después:','El mapa');if(o.pick>=0)clip(()=>iris(170*(1-ease((o.out-.55)/.5))));finish();}
 const cl2=v=>Math.max(0,Math.min(2,v));
 // Mapa: se sube desde abajo hacia el Tragón, con las mismas columnas que las teclas D, F y J
 const NX=i=>104+i*56,NY=[138,104,69,35],spot=(st,i)=>st===0||st===3?[160,NY[st]]:[NX(i),NY[st]];
 function map(o){if(!ready)return;const t=backdrop(cl2(o.stage),o,o.stage>=0&&o.stage<2?'Elige el camino':o.stage<0?'El camino de hoy':'Solo queda uno'),ex=o.exits,on=o.pick>=0,go=on?ease(o.out/.7):0,next=o.stage+1;
  clip(()=>{paper(62,17,196,139);
   const line=(a,b,live,done)=>{const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/5);for(let k=1;k<n;k++){const q=k/n;if(live&&!on&&mod(k-Math.floor(t*4),4)===0)continue;const x=mix(a[0],b[0],q),y=mix(a[1],b[1],q);rect(x-1,y-1,done||live?3:2,done||live?3:2,done?'#8c3c50':live?'#48304c':'#b8ac90');}};
   const been=st=>st<=o.stage?o.path[st]:-1;
   for(let st=0;st<3;st++)for(let i=0;i<o.map[st].length;i++){const to=st===2?[0]:RULES.exits(o.map,st,i);for(const j of to){const done=been(st)===i&&(been(st+1)===j&&st+1<=o.stage),live=st===o.stage&&been(st)===i&&(!on||o.pick===j||st===2);if(st<=o.stage&&!done&&been(st)!==i||st<o.stage&&!done)continue;line(spot(st,i),spot(st+1,j),live,done);}}
   for(let st=0;st<4;st++)(st===3?[{kind:'boss'}]:o.map[st]).forEach((n,i)=>{const[x,y]=spot(st,i),can=st===next&&(st===3||st===0||ex.includes(i)),was=been(st)===i,dead=st<=o.stage&&!was||st===next&&!can,me=on&&can&&(st===3||st===0||o.pick===i),b=can&&!on&&mod(t,1)<.5?1:0;
    // Una sorpresa se descubre al llegar
    const open=n.real&&(was||me&&o.out>.75),v=open?n.real:n,ico='k_'+v.kind;
    if(dead)g.globalAlpha=.3;
    if(st===3)pic(ico,x,y-1+b);else{rect(x-11,y-11+b,23,23,DARK);rect(x-10,y-10+b,21,21,me?'#fcfcf4':can?GOLD:was?'#8c3c50':'#a89478');rect(x-9,y-9+b,19,19,v.kind==='hard'?'#7a4a54':v.kind==='rest'?'#54705c':v.kind==='chest'?'#544870':v.kind==='mystery'?'#3a2c44':'#847078');pic(ico,x+.5,y+.5+b);
     if(v.prize&&!was)pic('p_'+v.prize,x+15,y+5+b);}
    g.globalAlpha=1;if(can&&!on&&st>0&&st<3){rect(x-19,y-8+b,9,11-b,DARK);rect(x-18,y-7+b,7,8-b,FOE);text(KEYS[i],x-14.5,y-3+b,INK);}
    if(can&&st<3){const s=open?'¡'+KIND[v.kind][0]+'!':KIND[n.kind][0]+(n.prize?': '+PRIZE[n.prize]:''),w=tw(s),X=st?x:x+26+w/2,Y=st?y+17:y+(n.prize?-5:0);rect(X-w/2-2,Y-4,w+4,8,'#d8d4b4');text(s,X,Y,open?'#8c3c50':'#48304c');}
    if(st===3&&can){text('El Tragón',x+38,y,'#8c3c50');}});
   // La ficha del grupo camina hasta la parada elegida
   const A=o.stage<0?[136,NY[0]+8]:spot(o.stage,o.path[o.stage]),B=on?spot(next,o.pick):A,x=mix(A[0],B[0],go),y=mix(A[1],B[1],go)-(on&&go<1?Math.abs(Math.sin(go*12))*4:0);pic('t_party',x-(o.stage<0&&!on?0:7),y-11-(mod(t,1)<.5?1:0));});
  sides(o,t,'Pulsa',o.stage===2||o.stage<0?'una tecla':ex.map(i=>KEYS[i]).join(' o '));if(on)clip(()=>iris(170*(1-ease((o.out-1)/.45))));finish();}

 // ---------- Aldea: se ve entera y se entra en cada sitio con clic o con D F J K ----------
 const POS={altar:[78,104],stage:[243,104],gate:[160,90],tavern:[52,158],stall:[160,156],forge:[268,158]},ROW=['tavern','altar','gate','stall','stage','forge'];
 const PLACE={tavern:'Taberna',altar:'Reliquiario',gate:'Mazmorra',stall:'Puesto',stage:'Escenario',forge:'Herrería'},WHAT={tavern:'Elige a tus héroes',altar:'Elige tu reliquia inicial',stage:'Cambia el sonido',forge:'Cambia sus ataques'},THING={gold:'Oro',horn:'Cuerno',leg:'Pata',goo:'Baba',plate:'Chapa',spark:'Chispa'};
 const ALT={archer:['Flecha doble','Dos carriles, tres en cada uno'],bard:['Solo','Carga mucho a la siguiente'],mage:['Meteoro','Un carril, rompe 2 placas'],necro:['Pacto','Elimina a uno más, sin curar'],rogue:['Emboscada','Salta entre los 5 más lejanos'],bomber:['Mecha corta','Revienta lo cercano'],warrior:['Muralla','2 escudos, pero tarda más'],paladin:['Juramento','Da escudo en vez de curar']};
 const TUNE={plain:['Normal','Tu canción, limpia'],radio:['Radio vieja','Suena a radio antigua'],cave:['Gruta','Suena con eco']};
 // Cada vecino habla a su manera; la frase cambia con cada visita
 const SAY={tavern:['Siéntate, héroe','La sopa está casi viva','Aquí nadie paga las rondas','¿Y ese chichón?'],altar:['La grieta susurra...','Algo brilla ahí abajo','No toques eso. Bueno, toca','Soñé con dientes de oro'],forge:['Si no pesa, no sirve','Traeme chapa de la buena','¡Más fuego!','Eso lo arreglo a golpes'],stage:['¡Un, dos, tres y...!','El Tragón desafina','Esta va por los caídos','¿Bailas o peleas?'],stall:['Todo tiene un precio','¿Traes algo bueno?','Cuernos, los mejores','No fío, pero sonrío']};
 const ASK=[['Ando corto de oro...','Solo tengo calderilla'],['¿Cuánto pides?','Me interesa'],['¡Lo necesito ya!','¡Pago lo que sea!']];
 let hot=[],wide=false,view=null;const spot2=(id,x,y,w,h)=>hot.push([id,x,y,w,h]);
 const hit=(px,py)=>{const z=view||scale,x=(px*dpr-cv.width/2)/(z*2)+160,y=(py*dpr-cv.height/2)/(z*2)+90;for(let i=hot.length-1;i>=0;i--){const[id,a,b,w,h]=hot[i];if(x>=a&&x<a+w&&y>=b&&y<b+h)return id;}return null;};
 const button=(k,s,x,y,w,on,id,off)=>{const b=on&&mod(S.time*1.65,1)<.5?1:0;rect(x,y,w,13,DARK);rect(x+1,y+1,w-2,11,off?'#6c5460':on?'#548c58':'#84788a');rect(x+1,y+1,w-2,1,off?'#847078':on?'#a8d078':'#a89ca0');rect(x+3,y+2+b,9,9-b,DARK);rect(x+4,y+3+b,7,7-b,on&&!off?FOE:'#40303f');text(k,x+7.5,y+6.5+b*.5,INK);text(s,x+15,y+6.5,off?'#c0b8b0':INK,{al:'l'});if(id)spot2(id,x,y,w,13);};
 // Precio en iconos; en rojo lo que falta
 function price(c,x,y,T,al='c'){const L=Object.entries(c||{}),W=L.reduce((a,[,n])=>a+13+tw(n)+3,-3);let X=al==='l'?x:x-W/2;for(const[k,n]of L){const have=k==='gold'?T.gold:T.parts[k];pic('i_'+k,X+5,y);text(n,X+11.5,y+.5,have<n?'#b5383c':'#48304c',{al:'l'});X+=13+tw(n)+3;}}
 const bubble=(s,x,y,tail)=>{const w=tw(s)+8,X=Math.max(3,Math.min(317-w,x-w/2));rect(X-1,y-1,w+2,13,DARK);rect(X,y,w,11,'#ece8cc');rect(X,y+10,w,1,'#a89478');text(s,X+w/2,y+5.5,'#48304c');if(tail==null)return;rect(tail-2,y+12,5,1,DARK);rect(tail-1,y+11,3,2,'#ece8cc');rect(tail-1,y+13,2,1,DARK);};
 const lv=(T,b)=>VILLAGE.level(T,b),NEAR={tavern:[-23,4],altar:[27,3],forge:[-37,3],stage:[-3,-11],stall:[0,-15]};
 function land(o,t){const T=o.town,on=o.inside||o.sel;g.drawImage(img.town,0,0);
  // La grieta de la puerta late con la música
  for(let i=0;i<9;i++){const u=mod(t*.25+i*.37,1),x=160+Math.sin(i*2.4+t*.4)*(5+i*1.6);if(u<.8)rect(x,86-u*30,u<.4?2:1,u<.4?2:1,i%3?'#58c4c8':'#a84878');}
  if(on==='gate'){const c=mod(t,1)<.5?GOLD:'#fce49c';for(let a=0;a<=20;a++){const q=Math.PI*a/20;rect(160-Math.cos(q)*27,64-Math.sin(q)*27,2,2,c);}rect(133,64,2,26,c);rect(187,64,2,26,c);}
  const back=(b)=>{const[x,y]=POS[b],n=lv(T,b);shadow(x,y,b==='stage'||b==='altar'?50:68);const fresh=o.born===b&&o.bornAge<.5;spr('b_'+b+n,x,y-(fresh?R(Math.abs(Math.sin(o.bornAge*12))*4):0),{edge:on===b?(mod(t,1)<.5?GOLD:'#fce49c'):null,flat:fresh&&o.bornAge<.12?'#fcfcf4':null});
   if(n&&b!=='stage'){const[a,c]=NEAR[b];if(b==='stall'){g.save();g.beginPath();g.rect(x-30,y-46,60,30);g.clip();spr('n_stall_'+(mod(t,1)<.5?0:1),x,y-13);g.restore();}else spr('n_'+b+'_'+(mod(t+.3,1)<.5?0:1),x+a,y+c);}
   if(b==='stage'&&n)spr('n_stage_'+(mod(t,1)<.5?0:1),x,y-11-(mod(t,2)<.25?2:0));};
  back('altar');back('stage');
  // Humo de las chimeneas y luz de los faroles
  for(const[b,x,y]of[['tavern',60,95],['forge',287,98]])if(lv(T,b)>(b==='tavern'?1:0))for(let i=0;i<4;i++){const u=mod(t*.18+i/4,1);g.globalAlpha=.5*(1-u);const r=2+u*4;rect(x-r/2+Math.sin(u*5+i)*3,y-u*24,r,r,'#8c84a0');g.globalAlpha=1;}
  back('tavern');back('forge');
  // Los reclutados se juntan alrededor del fuego
  // El equipo se sienta al fuego; los demás reclutas pasean por la plaza
  const crew=VILLAGE.WARES.tavern.map(w=>w[0]).filter(id=>VILLAGE.has(T,'tavern',id)),stand=(id,x,y,i)=>{shadow(x,y,14);spr(id+(mod(t+i*.23,1)<.5?0:1),x,y);},rest=crew.filter(id=>!T.team.includes(id));
  if(T.lv.tavern){const F=[[99,143],[123,141],[95,163],[127,163]];T.team.forEach((id,i)=>i<2&&stand(id,...F[i],i));g.globalAlpha=.16;rect(94,148,34,10,'#fcd860');g.globalAlpha=1;spr('fire'+Math.floor(mod(t*4,4)),111,156);T.team.forEach((id,i)=>i>1&&stand(id,...F[i],i));}
  back('stall');if(T.lv.tavern)rest.forEach((id,i)=>stand(id,...[[208,163],[198,145],[185,163],[217,134]][i],i+4));
  // Más vecinos cuanto más crece
  [[222,120],[108,126]].forEach(([x,y],i)=>{if(VILLAGE.total(T)>i*3+1){const u=Math.sin(t*.3+i*2)*9;shadow(x+u,y,13);spr('c_'+i+'_'+(mod(t*2,1)<.5?0:1),x+u,y,{flip:Math.cos(t*.3+i*2)<0});}});
  // Hilera de faroles entre el escenario y la herrería, cuando la aldea ya va bien
  if(VILLAGE.total(T)>5)for(let i=0;i<9;i++){const u=i/8,x=mix(110,210,u),y=100+Math.sin(u*Math.PI)*7;rect(x,y,2,3,mod(t+i*.5,2)<1?'#fce49c':GOLD);rect(x,y-1,2,1,DARK);}
  for(const p of S.parts){const r=p.k>.4?p.r:1;rect(p.x,p.y,r,r,p.c);}}
 function purse(T,o){let x=4;const L=[['gold',T.gold],...VILLAGE.PARTS.map(k=>[k,T.parts[k]])],W=L.reduce((a,[,n])=>a+15+tw(n)+4,2);rect(2,2,W+2,14,DARK);rect(3,3,W,12,'#543c54');rect(3,3,W,1,'#6c5460');for(const[k,n]of L){pic('i_'+k,x+6,9);text(n,x+13,9.5,k==='gold'?'#fce49c':INK,{al:'l'});x+=15+tw(n)+4;}}
 function town(o){if(!ready)return;const t=S.time*1.65,T=o.town,z=ease(o.zoom);hot=[];wide=true;S.gray=0;S.shake=0;
  g.setTransform(2,0,0,2,0,0);g.globalAlpha=1;rect(0,0,BW,BH,'#302430');
  if(z>0&&o.last){const[bx,by]=POS[o.last],cx=bx,cy=by-(o.last==='stall'?20:28),k=1+z;g.setTransform(2*k,0,0,2*k,R(2*(mix(cx,57,z)-cx*k)),R(2*(mix(cy,86,z)-cy*k)));}
  land(o,t);g.setTransform(2,0,0,2,0,0);
  if(z>.95&&o.inside)inside(o,t);else if(!o.inside&&z<.05)outside(o,t);
  purse(T,o);if(o.leave>0){const r=190*(1-ease(o.leave/.7));for(let y=0;y<BH;y++){const d=Math.abs(y-72),w=d<r?Math.sqrt(r*r-d*d):0;rect(0,y,Math.max(1,160-w),1,DARK);rect(160+w,y,Math.max(1,160-w),1,DARK);}}finish();wide=false;}
 function outside(o,t){const T=o.town;
  for(const b of ROW){const[x,y]=POS[b],s=ATLAS.pos['b_'+b+lv(T,b)]||[0,0,54,54];spot2('go:'+b,x-s[2]/2,y-s[3],s[2],s[3]+4);
   if(b!=='gate'&&b!==o.sel&&VILLAGE.ready(T,b)){const Y=y-s[3]-9-(mod(t,1)<.5?1:0);rect(x-4,Y-5,9,11,DARK);rect(x-3,Y-4,7,9,GOLD);rect(x-3,Y-4,7,1,'#fce49c');text('!',x+.5,Y+.5,'#48304c',{u:1});}}
  // Cartel del sitio elegido
  const b=o.sel,[x,y]=POS[b],n=lv(T,b),name=PLACE[b],c=VILLAGE.next(T,b),sub=b==='gate'?'Bajar con tu equipo':b==='stall'?T.clients.length?T.clients.length+(T.clients.length>1?' clientes esperan':' cliente espera'):'Vuelve tras la próxima partida':n?WHAT[b]:'En ruinas',w=Math.max(tw(name,2),tw(sub),n||!c?0:50)+12,h=n||!c?22:34,X=Math.max(8,Math.min(312-w,x-w/2)),Y=b==='gate'?20:y>120?R(y-ATLAS.pos['b_'+b+n][3]-h-5):y+3;
  rect(X-1,Y-1,w+2,h+2,DARK);rect(X,Y,w,h,'#d8d4b4');rect(X,Y+h-2,w,2,'#a89478');text(name,X+w/2,Y+7,n?'#48304c':'#8c3c50',{u:2});text(sub,X+w/2,Y+16.5,'#6c5460');if(!n&&c)price(c,X+w/2,Y+26,T);
  if(o.talk&&o.talkAge<5&&o.talk!==b&&!(POS[o.talk][0]<130&&x<130||POS[o.talk][0]>190&&x>190)){const[a,q]=POS[o.talk],N=NEAR[o.talk];bubble(o.line,a+N[0],q+N[1]-(o.talk==='stall'?32:36),a+N[0]);}
  button('D','',4,164,14,0,'key:0');button('F','Mover',18,164,40,0,'key:1');const lead=b==='gate';button('J',b==='gate'?'¡Bajar!':n?'Entrar':'Reparar',118,164,84,!lead||true,'key:2',!n&&!VILLAGE.can(T,c));if(!lead)button('K','Mazmorra',256,164,60,0,'key:3');
  rect(288,2,30,13,DARK);rect(289,3,28,11,'#543c54');text('Menú',303,8.5,INK);spot2('menu',286,0,34,17);}
 const stars=(n,x,y)=>{for(let i=0;i<2;i++){rect(x+i*9,y,7,7,DARK);rect(x+1+i*9,y+1,5,5,i<n?GOLD:'#847078');if(i<n)rect(x+1+i*9,y+1,5,1,'#fce49c');}};
 function icon(b,id,x,y,t,flat){if(b==='altar')return pic(id==='luck'?'i_luck':'r_'+id,x,y);if(b==='stage')return pic('i_'+id,x,y);spr(id+(flat?'0':mod(t,1)<.5?0:1)+'',x,y+12,{flat:flat?'#40303f':null});}
 function inside(o,t){const T=o.town,b=o.inside,n=lv(T,b);rect(116,0,204,BH,DARK);rect(118,0,202,BH,'#302430');spot2('key:3',0,18,116,162);
  const say=b==='stall'&&T.clients[0]&&!o.deal?null:o.line;if(say&&b!=='stall'&&n)bubble(say,57,146);
  paper(128,22,182,134);text(PLACE[b],134,33,'#48304c',{u:2,al:'l'});if(b==='stall')return stallIn(o,t);stars(T.lv[b],286,29);rect(133,41,172,1,'#a89478');
  const c=VILLAGE.next(T,b);
  if(!n){text('En ruinas',219,62,'#8c3c50',{u:2});text(WHAT[b],219,76,'#6c5460');text('Para repararlo:',219,94,'#847058');price(c,219,107,T);button('J',VILLAGE.can(T,c)?'Reparar':'Te falta material',172,122,94,1,'key:2',!VILLAGE.can(T,c));button('K','Volver',256,164,58,0,'key:3');return;}
  const L=o.list,W=VILLAGE.WARES[b];
  L.forEach((id,i)=>{const on=o.item===i;if(id==='up'){return;}const x=134+(i%4)*43,y=44+Math.floor(i/4)*31,w=W.find(q=>q[0]===id),own=VILLAGE.has(T,b,id),shut=n<w[1],use=own&&VILLAGE.using(T,b,id),col=use?'#548c58':own?'#847078':'#5c4c60';
   rect(x-1,y-1,41,31,on?(mod(t,1)<.5?GOLD:'#fcfcf4'):DARK);if(on)rect(x-2,y-2,43,33,DARK),rect(x-1,y-1,41,31,mod(t,1)<.5?GOLD:'#fce49c');rect(x,y,39,29,col);rect(x,y,39,1,shade2(col));icon(b,id,x+19.5,y+14,t+i*.2,shut);
   if(use){rect(x+30,y+1,8,8,DARK);rect(x+31,y+2,6,6,'#a8d078');rect(x+32,y+5,1,1,DARK);rect(x+33,y+6,1,1,DARK);rect(x+34,y+4,1,2,DARK);rect(x+35,y+3,1,1,DARK);}
   if(shut){rect(x+15,y+10,10,10,DARK);rect(x+16,y+14,8,5,GOLD);rect(x+18,y+11,4,3,'#c4ccd0');rect(x+19,y+12,2,2,DARK);}
   if((b==='tavern'||b==='forge')){rect(x+1,y+1,7,8,DARK);text(KEYS[RULES.HEROES[id].l],x+4.5,y+5,LIT[RULES.HEROES[id].l]);}
   spot2('item:'+i,x-1,y-1,41,31);});
  // Ficha de lo elegido
  const id=L[o.item],y0=L.length>5?107:81;let title,does,act='',off=false,cost=null;
  if(id==='up'){title='Mejorar '+PLACE[b].toLowerCase();does=b==='stage'?'Trae otro sonido':b==='tavern'?'Llegan dos héroes más':b==='altar'?'Trae tres reliquias más':'Cuatro ataques más';cost=c;act=VILLAGE.can(T,c)?'Mejorar':'Te falta material';off=!VILLAGE.can(T,c);}
  else{const w=W.find(q=>q[0]===id),own=VILLAGE.has(T,b,id),use=VILLAGE.using(T,b,id);
   if(b==='tavern'){title=NAME[id];does=T.alts[id]?ALT[id][1]:DOES[id][0];}if(b==='altar'){title=id==='luck'?'A la suerte':RELIC[id][0];does=id==='luck'?'Tres al azar antes de bajar':RELIC[id][1](RULES.PERKS[id][0]);}if(b==='forge'){title=ALT[id][0]+' ('.slice(0,0);does=NAME[id]+': '+ALT[id][1].toLowerCase();}if(b==='stage'){title=TUNE[id][0];does=TUNE[id][1];}
   if(n<w[1]){act='Mejora el edificio';off=true;}else if(!own){cost=w[2];off=!VILLAGE.can(T,cost);act=off?'Te falta material':b==='tavern'?'Reclutar':'Comprar';}else if(use&&b!=='forge'){act=b==='tavern'?'En tu equipo':'Elegido';off=true;}else act=b==='tavern'?'Al equipo: tecla '+KEYS[RULES.HEROES[id].l]:b==='forge'?use?'Volver al normal':'Usar este ataque':'Elegir';}
  text(title,134,y0+3,id==='up'?'#345c54':'#48304c',{al:'l',u:1});text(does,134,y0+12,'#6c5460',{al:'l'});if(cost)price(cost,134,y0+24,T,'l');
  button('J',act,212,y0+17,92,1,'key:2',off);
  if(c){const i=L.indexOf('up'),on=o.item===i,yy=145;rect(133,yy-5,172,1,'#a89478');rect(134,yy-3,170,11,on?(mod(t,1)<.5?GOLD:'#fce49c'):'#a89478');rect(135,yy-2,168,9,on?'#ece8cc':'#c0b89c');text('Mejorar edificio',140,yy+2.5,'#345c54',{al:'l'});price(c,226,yy+2,T,'l');spot2('item:'+i,134,yy-4,170,13);}
  button('D','',124,164,14,0,'key:0');button('F','Mover',138,164,42,0,'key:1');button('K','Volver',256,164,58,0,'key:3');}
 const shade2=c=>blend(c,'#fcfcf4',.25);
 // El puesto: el cliente dice cómo anda de dinero y tú eliges el precio
 function stallIn(o,t){const T=o.town,d=o.deal,c=d?d.c:T.clients[0];rect(133,41,172,1,'#a89478');
  if(!c){text('Hoy no viene nadie más',219,74,'#6c5460');text('Vuelve tras la próxima partida',219,86,'#847058');spr('n_stall_'+(mod(t,1)<.5?0:1),219,120);bubble(o.line,57,146);button('K','Volver',256,164,58,0,'key:3');return;}
  const who=['c_0','c_1','n_tavern','n_altar'][c.who],out=d?ease((d.age-.7)/.5)*-60:0;rect(134,46,56,60,DARK);rect(135,47,54,58,'#4c8088');rect(135,47,54,14,'#3f6a74');rect(135,92,54,13,'#94684c');rect(135,92,54,1,'#d89c60');g.save();g.beginPath();g.rect(135,47,54,45);g.clip();spr(who+'_'+(mod(t*(c.mood>1?2:1),1)<.5?0:1),162+out,(c.who<2?91:95)-(d&&d.ok&&d.age<.6?R(Math.abs(Math.sin(d.age*14))*5):0));g.restore();
  if(c.mood>1&&!d&&mod(t*2,1)<.5)for(const x of[147,176])rect(x,62,2,3,'#9cd8f0');
  text(d?d.ok?'¡Trato hecho!':'¡Eso es un robo!':ASK[c.mood][c.say],249,53,d?d.ok?'#345c54':'#b5383c':'#48304c');text(d?'':'Quiere '+c.n+' de:',249,68,'#847058');
  if(d){text(d.ok?'+'+d.gold+' de oro':'Se fue sin comprar',249,84,d.ok?'#a8683c':'#6c5460',{u:d.ok?2:1});return;}
  for(let i=0;i<c.n;i++)pic('i_'+c.part,249+(i-(c.n-1)/2)*13,79);text(THING[c.part],249,90,'#48304c');text('Tienes '+T.parts[c.part],249,99,'#847058');
  const P=VILLAGE.prices(c);['Barato','Justo','Caro'].forEach((s,i)=>{const x=134+i*58;rect(x,112,54,30,DARK);rect(x+1,113,52,28,['#4470b4','#548c58','#a8683c'][i]);rect(x+1,113,52,1,['#78acdc','#a8d078','#e8ac48'][i]);const b=mod(t,1)<.5?1:0;rect(x+3,115+b,10,10-b,DARK);rect(x+4,116+b,8,8-b,FOE);text(KEYS[i],x+8,120+b*.5,INK);text(s,x+33,120,INK);pic('i_gold',x+20,133);text(P[i],x+28,133.5,'#fce49c',{al:'l',u:2});spot2('key:'+i,x,112,54,30);});
  text('Si pides de más, se va',219,149,'#847058');button('K','Volver',256,164,58,0,'key:3');}
 // Lo que traes a la aldea, en los paneles de la máquina
 function spoils(h){if(!h)return;text('Traes',24,54,'#6c5460');pic('i_gold',17,69);text('+'+h.gold,23,69.5,'#8c4438',{al:'l'});text('para la',24,141,'#c0b8b0');text('aldea',24,152,GOLD);const L=Object.entries(h.parts);L.forEach(([k,n],i)=>{pic('i_'+k,288,53+i*9-(L.length>4?1:0));text('+'+n,295,53.5+i*9-(L.length>4?1:0),'#48304c',{al:'l'});});if(!L.length)text('Sin piezas',296,69,'#847058');text('Piezas',296,122,'#c0b8b0');text('de hoy',296,133,GOLD);}

 // Final de la partida: el recorrido, dónde caíste y lo que te espera
 function resultRun(o){const a=o.age,won=o.why==='won',f=ease(a/.9),bs=o.stage>2;base(0,bs?-1:o.stage);g.globalAlpha=.4;clip(()=>rect(0,0,BW,BH,DARK));g.globalAlpha=1;g.drawImage(img.frame,0,0);paper(98,28,124,122);spoils(o.haul);
  text(won?'¡Tragón vencido!':o.why==='dead'?'Caíste':'Se escapó',160,42,won?'#8c4438':'#8c3c50',{u:2});
  text(won?'Perfectos '+o.perfect+'%   Combo '+o.best:bs?o.missing<=60?'Te faltaron '+o.missing+' golpes':'Le quitaste el '+R((1-o.left)*100)+'%':'Te faltaron '+o.secs+' segundos',160,54,'#48304c');
  // Recorrido: la línea avanza hasta donde llegaste
  const X=[115,145,175,205],y=74,end=won||bs?205:mix(X[o.stage],X[o.stage+1],1-o.left);rect(115,y-1,90,3,DARK);rect(115,y,90,1,'#847058');rect(115,y-1,(end-115)*f,3,won?GOLD:FOE);
  X.forEach((x,i)=>{const done=won||i<o.stage,here=!won&&i===o.stage;rect(x-8,y-8,17,17,DARK);rect(x-7,y-7,15,15,done?'#548c58':here?'#8c3c50':'#847058');rect(x-7,y-7,15,1,done?'#a8d078':here?'#de6a4a':'#a89478');if(done){for(let j=0;j<4;j++)rect(x-4+j,y+j-1,2,2,INK);for(let j=0;j<6;j++)rect(x-1+j,y+2-j,2,2,INK);}else text(here?'X':i+1,x+.5,y+.5,INK,{u:2});text(i>2?'Tragón':o.stops[i]?KIND[o.stops[i]][0]:'?',x,y+14,here?'#8c3c50':'#48304c');});
  if(a>.5){if(won)text('La próxima, otro mapa',160,102,'#345c54');else{const n=['split','jump','coin',null][o.stage];if(n){const s=n+'0_'+(n==='coin'?0:1),h=ATLAS.pos[s];g.drawImage(img.sheet,h[0],h[1],h[2],h[3],114,R(104-h[3]/2),h[2],h[3]);text('Te espera:',138,100,'#847058',{al:'l'});text(['La Fundición','La Cripta','El Tragón'][o.stage],138,108,'#8c3c50',{al:'l'});}else text('¡Estuviste en la puerta!',160,102,'#847058');}
   text(o.record?'¡Nuevo récord! '+o.pct+'%':'Tu récord: '+o.bestPct+'%',160,117,o.record?'#345c54':'#847058');}
  opt('J',won?'Otra vez':'Revancha',112,128,!o.call);opt('D',o.haul?'Ir a la aldea':'Menú',112,140,!!o.call);if(o.offerEasy)opt('F','Probar fácil',166,128,0);finish();}
 function result(o){if(!ready)return;if(o.run)return resultRun(o);const a=o.age,won=o.why==='won',f=won?0:mix(1,o.left,ease(a/.9));base(o.floor);g.globalAlpha=.4;clip(()=>rect(0,0,BW,BH,'#241a26'));g.globalAlpha=1;g.drawImage(img.frame,0,0);paper(98,28,124,122);text(won?'¡Tragón vencido!':o.why==='dead'?'Caíste':'Se escapó',160,42,won?'#8c4438':'#8c3c50',{u:2});rect(114,51,92,4,DARK);rect(115,52,90*f,2,FOE);
  text(won?'Perfectos '+o.perfect+'%   Combo '+o.best:o.missing<=60?'Te faltaron '+o.missing+' golpes':'Le quitaste el '+R((1-o.left)*100)+'%',160,61,'#48304c');if(!won)text(o.record?'¡Nuevo récord!':'Tu récord: '+o.bestPct+'%',160,68,o.record?'#345c54':'#847058');
  if(a>.5){rect(110,75,32,34,DARK);rect(111,76,30,32,'#c0b8b0');rect(111,76,30,2,'#84788a');spr(o.feature+'0_0',126,104);text(o.fresh?'¡Nuevo piso!':'Otro piso',148,82,'#847058',{al:'l'});text(FLOOR[o.next],148,92,'#48304c',{al:'l',u:2});text({horn:'Más cornudos',jump:'Más saltones',split:'Más divisores'}[o.feature],148,102,'#8c3c50',{al:'l'});}
  opt('J',won?'Otra vez':'Revancha',112,121,1);opt('K','Ir a '+FLOOR[o.next],166,121,0);opt('D','Menú',112,135,0);if(o.offerEasy)opt('F','Probar fácil',166,135,0);finish();}
 function pause(tuto){if(!ready)return;g.setTransform(2,0,0,2,0,0);g.globalAlpha=.5;rect(0,0,BW,BH,DARK);g.globalAlpha=1;paper(122,62,76,tuto?62:50);text('Pausa',160,76,'#48304c',{u:2});opt('J','Seguir',138,90,1);opt('D','Menú',138,103,0);if(tuto)opt('K','Saltar tutorial',138,116,0);const s=S.shake;S.shake=0;finish();S.shake=s;}
 return{town,hit,SAY,coach:true,slot:true,perks:true,cards,map,rooms:2.1,heroes:true,guests:true,outro:3.1,init,reset,events,update,game,menu,result,pause,lane:x=>Math.max(0,Math.min(3,Math.floor((x*dpr-cv.width/2)/(scale*2)/LW+2))),press:l=>{S.press[l]=1;},get fx(){return S;},onready:null};
})();
