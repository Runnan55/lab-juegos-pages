// La aldea: se ve entera y se maneja con el mouse. Un clic elige o entra; mantener pulsado compra, repara y mejora.
// D F J K siguen funcionando como atajo. Las reglas y los precios están en juego/village.js
const TOWN=(()=>{
 const K=RENDER.kit,V=VILLAGE,{rect,spr,pic,text,tw,wrap,paper,puff,shadow,mix,cl,ease,mod,R,blend,NAME,DOES,RELIC,ALT,KEYS,INK,DARK,FOE,GOLD,EL,LIT}=K,BW=320,BH=180,M=12,hush=new Proxy({},{get:()=>()=>{}}),fx=()=>quiet?hush:AUDIO.fx;let quiet=false;
 let g,S,T,U,H,t=0,hot=[],ox=0,oy=0,lights=[];
 // ---------- Textos ----------
 const POS={altar:[78,104],stage:[243,104],gate:[160,90],tavern:[52,158],stall:[160,156],forge:[268,158],board:[209,150]},ROW=['tavern','altar','gate','stall','board','stage','forge'];
 const PLACE={tavern:'Taberna',altar:'Reliquiario',gate:'Mazmorra',stall:'Puesto',stage:'Escenario',forge:'Herrería',board:'Encargos'},WHAT={tavern:'Héroes y cocina',altar:'Tu reliquia inicial',stage:'Cambia el sonido',forge:'Nuevos ataques',board:'Elige un pedido'},THING={horn:'Cuerno',leg:'Pata',goo:'Baba',plate:'Chapa',spark:'Chispa'};
 const TUNE={plain:['Normal','Tu canción, limpia'],radio:['Radio vieja','Suena a radio antigua'],cave:['Gruta','Suena con eco']};
 const DISH={spicy:['Guiso picante','+60% de botín','Salas más llenas'],sweet:['Sopa dulce','Fallar duele la mitad','La mitad de oro'],fizzy:['Caldo chispeante','Atacan antes','Empiezas con 60 de vida'],bone:['Caldo de hueso','Cartas mejores','Empiezas con 75 de vida']};
 const SAY={tavern:['Siéntate, héroe','La sopa está casi viva','Aquí nadie paga las rondas','¿Y ese chichón?'],altar:['La grieta susurra...','Algo brilla ahí abajo','No toques eso. Bueno, toca','Soñé con dientes de oro'],forge:['Si no pesa, no sirve','Tráeme chapa de la buena','¡Más fuego!','Eso lo arreglo a golpes'],stage:['¡Un, dos, tres y...!','El Tragón desafina','Esta va por los caídos','¿Bailas o peleas?'],stall:['Todo tiene un precio','¿Traes algo bueno?','Cuernos, los mejores','No fío, pero sonrío']};
 const CLIENT={lila:['Lila','c_1'],bruno:['Bruno','c_0'],sor:['Sor Grieta','n_altar'],olaf:['Olaf','n_stage']},ASK=[['Ando corto de oro...','Solo tengo calderilla'],['¿Cuánto pides?','Me interesa'],['¡Lo necesito ya!','¡Hoy cobré!']],NOPE=['Mmm... baja un poco','¡Ni loco!'],BYE='¡Me voy a otro sitio!';
 const FOES={horn:'cornudos',jump:'saltones',split:'divisores',wall:'murallas'},WANT={kill:q=>`Echa a ${q.n} ${FOES[q.type]}`,hero:q=>`${q.n} salas con: ${NAME[q.id]}`,combo:q=>`Combo de ${q.n}`,rooms:q=>q.n>2?'Llega hasta El Tragón':'Supera 2 salas seguidas',hard:()=>'Supera una sala difícil',boss:()=>'Vence al Tragón'},BY=['Lila','Bruno','Sor Grieta','Olaf'];
 // Lo que se anuncia al abrir cada sistema: sitio, título y una frase
 const NEWS={start:['tavern','Esta es tu aldea','Vende piezas en el Puesto y repara la Taberna.'],board:['board','Tablón de encargos','Elige un pedido antes de bajar y cobra al volver.'],altar:['altar','El Reliquiario','Repáralo y elige con qué reliquia empiezas.'],pot:['tavern','La cocina','Un plato por bajada: algo bueno y algo malo.'],tales:['tavern','Historias','Alguien quiere hablar contigo junto al fuego.'],forge:['forge','La Herrería','Repárala y cambia el ataque de tus héroes.'],stage:['stage','El Escenario','Repáralo y cambia cómo suena tu canción.']},ok=id=>V.opened(T,id);
 // Tres escenas por héroe, de tres frases. Cortas: se leen entre partidas
 const TALE={
  archer:[['Antes cazaba faisanes.','El Tragón se comió el bosque.','Ahora cazo máquinas.'],['Guardo una flecha aparte.','Lleva escrito su nombre.','Bueno, pone «glotón».'],['Anoche soñé con árboles.','Tenían ritmo, como nosotros.','Lo plantaremos otra vez.']],
  bard:[['Escribí un himno para el rey.','El rey era sordo.','Fue mi mayor éxito.'],['¿Oyes ese compás abajo?','Es el corazón del Tragón.','Yo le robé la canción.'],['Si caigo, canten algo alegre.','Y que no lo cante la guerrera.','Es por la rima.']],
  mage:[['Suspendí magia tres veces.','La cuarta exploté el examen.','Aprobé por miedo.'],['La corrupción me habla.','Dice números, casi siempre.','Creo que es su risa.'],['Encontré el hechizo para irme.','Lo usé para calentar la sopa.','Me quedo con ustedes.']],
  necro:[['No resucito a nadie.','Solo les pido un favor.','Son muy educados.'],['Mi abuela sigue en casa.','Lleva ahí cien años.','Teje fatal, pero teje.'],['Los de abajo no están muertos.','Están atrapados en un premio.','Vamos a sacarlos.']],
  rogue:[['Yo jugaba a esa máquina.','Aposté mis botas.','Luego aposté al dueño.'],['Le robé un diente de oro.','Cada noche late un poco.','No se lo digas a nadie.'],['Podría irme con el botín.','Ya lo pensé dos veces.','Y dos veces volví.']],
  bomber:[['¿Que si es seguro?','Tengo todos los dedos.','Casi todos son míos.'],['Mi primera bomba no estalló.','Le puse nombre: Paquita.','Duerme bajo mi cama.'],['Guardo una mecha muy larga.','Para el día que ganemos.','Serán fuegos artificiales.']],
  warrior:[['Mi escudo era una tapa.','De una olla enorme.','La sopa se enfrió.'],['No me gusta pelear.','Me gusta que no peguen a otros.','Es distinto. Creo.'],['Cuando caiga el Tragón...','Abriré una escuela de baile.','Ríete y te apunto.']],
  paladin:[['Juré no mentir jamás.','Por eso ceno solo.','Tu peinado es horrible.'],['El oro del Tragón pesa.','Son deudas de otros.','Yo tengo una ahí dentro.'],['Perdí la fe allá abajo.','La encontré en esta fogata.','Olía a calcetín.']]};
 // ---------- Luz: una capa oscura que se aclara donde hay fuego, ventanas o farol ----------
 const LC=document.createElement('canvas');LC.width=BW;LC.height=BH;const lc=LC.getContext('2d'),glows=new Map();
 function glow(r,c){const id=r+c;let q=glows.get(id);if(q)return q;q=document.createElement('canvas');q.width=q.height=r*2;const x=q.getContext('2d'),n=5;x.fillStyle=c;x.globalAlpha=1/n;for(let i=0;i<n;i++){const s=r*(1-i/n);for(let y=-s;y<s;y++){const w=Math.sqrt(s*s-y*y);x.fillRect(Math.round(r-w),Math.round(r+y),Math.round(w*2),1);}}glows.set(id,q);return q;}
 const light=(x,y,r,c='#ffc878',k=1)=>lights.push([x+ox,y+oy,R(r),c,k]);
 function shine(dark){lc.globalCompositeOperation='source-over';lc.globalAlpha=1;lc.fillStyle=dark;lc.fillRect(0,0,BW,BH);lc.globalCompositeOperation='lighter';for(const[x,y,r,c,k]of lights){lc.globalAlpha=k;lc.drawImage(glow(r,c),R(x-r),R(y-r));}
  g.globalCompositeOperation='multiply';g.drawImage(LC,0,0);g.globalCompositeOperation='lighter';for(const[x,y,r,c,k]of lights){g.globalAlpha=.13*k;g.drawImage(glow(r,c),R(x-r),R(y-r));}g.globalCompositeOperation='source-over';g.globalAlpha=1;lights=[];}
 // ---------- Piezas comunes ----------
 const spot=(id,x,y,w,h)=>hot.push([id,x+ox,y+oy,w,h]),over=id=>U.hover===id,at=(x,y)=>{for(let i=hot.length-1;i>=0;i--){const[id,a,b,w,h]=hot[i];if(x>=a&&x<a+w&&y>=b&&y<b+h)return id;}return null;};
 // Muelle: cada cosa se estira y rebota por su cuenta
 const sp=id=>U.sp[id]=U.sp[id]||{x:0,v:0},kick=(id,v)=>{if(!S.calm)sp(id).v+=v;};
 function bounce(id,x,y,fn){const k=U.sp[id]?U.sp[id].x:0;if(Math.abs(k)<.004)return fn();g.save();g.translate(x,y);g.scale(1-k*.6,1+k);g.translate(-x,-y);fn();g.restore();}
 // Bocadillo, en coordenadas de pantalla
 const say=(s,x,y,tail=true)=>{const w=tw(s)+9,X=Math.max(3,Math.min(317-w,x-w/2));rect(X-1,y-1,w+2,14,DARK);rect(X,y,w,12,'#ece8cc');rect(X,y+11,w,1,'#a89478');if(tail){rect(x-2,y+13,5,1,DARK);rect(x-1,y+12,3,2,'#ece8cc');rect(x-1,y+14,2,1,DARK);}text(s,X+w/2,y+6,'#48304c');};
 const label=(s,x,y,c='#48304c')=>{const w=tw(s)+6;x=Math.max(w/2+2,Math.min(318-w/2,x));rect(x-w/2-1,y-5,w+2,11,DARK);rect(x-w/2,y-4,w,9,'#ece8cc');text(s,x,y+.5,c);};
 const cap=(k,x,y)=>{if(!U.kb)return;rect(x-5,y-5,10,10,DARK);rect(x-4,y-4,8,7,FOE);text(k,x,y,INK);};
 // Precio en iconos; en rojo lo que falta
 function price(c,x,y,al='c',ink='#48304c'){const L=Object.entries(c||{}),W=L.reduce((a,[,n])=>a+13+tw(n)+4,-4);let X=al==='l'?x:al==='r'?x-W:x-W/2;for(const[k,n]of L){const have=k==='gold'?T.gold:T.parts[k];pic('i_'+k,X+5,y);text(n,X+11.5,y+.5,have<n?(ink===INK?'#ff9c8c':'#b5383c'):ink,{al:'l'});X+=13+tw(n)+4;}}
 // Botón. hold: hay que mantenerlo pulsado; la barra se llena con cada martillazo
 function button(id,s,x,y,w,h,o={}){const on=over(id),q=U.hold&&U.hold.id===id?cl(U.hold.k):0,dn=q>0||U.down===id?1:0,sh=q>0&&!S.calm?R(Math.sin(t*50)*q):0;x+=sh;rect(x-1,y-1,w+2,h+3,DARK);if(!dn)rect(x,y+h,w,1,'#40303f');y+=dn;const c=o.off?'#6c5460':o.c||'#548c58';rect(x,y,w,h,on&&!o.off?blend(c,'#fcfcf4',.16):c);rect(x,y,w,1,blend(c,'#fcfcf4',.4));if(q){rect(x,y,w*q,h,GOLD);rect(x,y,w*q,1,'#fce49c');rect(x+w*q-1,y,1,h,'#fcfcf4');}
  const lx=o.cost?x+6:x+w/2;text(s,lx,y+h/2+.5,o.off?'#c0b8b0':q>.5?DARK:'#fcfcf4',o.cost?{al:'l'}:{});if(o.cost)price(o.cost,x+w-4,y+h/2,'r',q>.8?DARK:INK);if(o.key)cap(o.key,x+2,y+1);spot(id,x-1,y-1,w+2,h+3);}
 const emote=(n,x,y)=>{const b=mod(t,1)<.5?0:1;rect(x-7,y-7-b,14,13,DARK);rect(x-6,y-6-b,12,11,'#fcfcf4');rect(x-2,y+6-b,4,1,DARK);rect(x-1,y+5-b,2,2,'#fcfcf4');pic('e_'+n,x,y-.5-b);};
 // Monedas y piezas que vuelan de un sitio a otro
 function toss(n,x0,y0,x1,y1,wait=0,cb){U.fly.push({n,x0,y0,x1,y1,k:-wait,cb,a:14+Math.random()*26,s:(Math.random()-.5)*20});}
 const slotX=k=>k==='gold'?9:slots[k]||40,slots={};
 function gain(k,n,x,y,wait=0){const m=Math.min(n,k==='gold'?12:4);for(let i=0;i<m;i++)toss('i_'+k,x+(Math.random()-.5)*10,y,slotX(k),9,wait+i*.05,()=>{U.bump[k]=1;fx().clink(i);});}
 function spend(c,x,y){let i=0;for(const[k,n]of Object.entries(c||{}))for(let j=0;j<Math.min(k==='gold'?7:5,n);j++)toss('i_'+k,slotX(k),9,x+(Math.random()-.5)*16,y+(Math.random()-.5)*8,i++*.03);}
 function purse(){let x=4;const L=[['gold',U.show.gold],...V.PARTS.map(k=>[k,U.show[k]])],W=L.reduce((a,[,n])=>a+16+tw(R(n))+4,2);rect(2,2,W+2,15,DARK);rect(3,3,W,13,'#543c54');rect(3,3,W,1,'#7c6478');for(const[k,n]of L){const b=U.bump[k]||0;slots[k]=x+6;pic('i_'+k,x+6,9-R(b*3));text(R(n),x+13,9.5-R(b*2),b>.3?'#fcfcf4':k==='gold'?'#fce49c':INK,{al:'l'});x+=16+tw(R(n))+4;}}
 const lv=b=>V.level(T,b),hearts=(id,x,y)=>{const n=V.hearts(T,id);for(let i=0;i<3;i++){const X=x+i*8;rect(X,y,2,2,i<n?FOE:'#847078');rect(X+3,y,2,2,i<n?FOE:'#847078');rect(X,y+1,5,2,i<n?FOE:'#847078');rect(X+1,y+3,3,1,i<n?FOE:'#847078');rect(X+2,y+4,1,1,i<n?FOE:'#847078');if(i<n)rect(X,y,1,1,'#fcfcf4');}};
 // ---------- Fuera ----------
 const NEAR={tavern:[-23,4],altar:[27,3],forge:[-37,3],stage:[-3,-11],stall:[0,-13]};
 function building(b){const[x,y]=POS[b],B=U.born&&U.born.b===b?U.born:null;if(b==='board'&&(!ok(b)||B&&B.t<.3))return 0;const hold=U.hold&&U.hold.id==='go:'+b?U.hold.k:0,n=B&&B.t<.3?B.was:b==='board'?1:lv(b),j=hold&&!S.calm?R(Math.sin(t*60)*(1+hold)):0;shadow(x,y,b==='board'?26:b==='stage'||b==='altar'?50:68);
  bounce('go:'+b,x,y,()=>spr('b_'+b+n,x+j,y,{edge:over('go:'+b)||U.kb&&U.sel===b?(mod(t,1)<.5?GOLD:'#fce49c'):null,flat:B&&B.t>.27&&B.t<.42?'#fcfcf4':null}));
  const s=ATLAS.pos['b_'+b+n];spot('go:'+b,x-s[2]/2,y-s[3],s[2],s[3]+3);return n;}
 function npc(b,x,y,draw){const id='npc:'+b,hop=U.sp[id]?Math.max(0,U.sp[id].x)*22:0,ch=U.cheer>0?Math.abs(Math.sin(t*6+x))*5:0;draw('n_'+b+'_'+(mod(t+.3,1)<.5?0:1),x,y-R(hop+ch));spot(id,x-9,y-22,18,22);}
 function hero(id,x,y,i){const h='hero:'+id,hop=(U.sp[h]?Math.max(0,U.sp[h].x)*22:0)+(U.cheer>0?Math.abs(Math.sin(t*6+i))*5:0);shadow(x,y,14);spr(id+(mod(t+i*.23,1)<.5?0:1),x,y-R(hop),{edge:over(h)?'#fcfcf4':null});spot(h,x-10,y-24,20,25);if(V.tale(T,id)>=0){const b=mod(t,1)<.5?1:0;rect(x-5,y-36-b,11,10,DARK);rect(x-4,y-35-b,9,8,'#fcfcf4');rect(x,y-26-b,2,2,DARK);pic('e_0',x+.5,y-31-b);}}
 function land(){const mx=U.px,sway=S.calm?0:Math.sin(S.time*.25)*.12,P=S.calm?0:mx+sway,h=v=>R(v*2)/2,I=K.img;
  g.drawImage(I.sky,-M-h(P*1.5),0);
  // Estrella fugaz de vez en cuando
  const f=mod(S.time,11);if(f<.5&&!S.calm)for(let i=0;i<7;i++){g.globalAlpha=1-i/7;rect(60+f*240-i*4,8+f*50-i*.9,3,1,'#fcfcf4');}g.globalAlpha=1;
  g.drawImage(I.hills,-M-h(P*3),0);
  for(let i=0;i<3;i++){const x=mod(i*140+S.time*(3+i),460)-90-h(P*4);g.globalAlpha=.1;rect(x,76+i*5,110,5,'#b8a4d0');rect(x+14,73+i*5,70,3,'#b8a4d0');g.globalAlpha=1;}
  ox=-h(P*6);g.save();g.translate(ox,0);g.drawImage(I.town,-M,0);
  const beat=1-mod(t,1);for(let i=0;i<14;i++){const u=mod(t*.25+i*.37,1),x=160+Math.sin(i*2.4+t*.4)*(5+i*1.4);if(u<.85)rect(x,86-u*(34+i),u<.4?2:1,u<.4?2:1,i%3?'#58c4c8':'#a84878');}
  light(160,72,34+R(beat*8),'#58c4c8',.8);
  if(over('go:gate')||U.kb&&U.sel==='gate'){const c=mod(t,1)<.5?GOLD:'#fce49c';for(let a=0;a<=24;a++){const q=Math.PI*a/24;rect(160-Math.cos(q)*27,64-Math.sin(q)*27,2,2,c);}rect(133,64,2,26,c);rect(187,64,2,26,c);}spot('go:gate',130,34,60,58);
  const na=building('altar');if(na){npc('altar',105,107,spr);light(78,82,26,'#9cd8f0',.8);if(na>1){light(54,78,14);light(103,78,14);}}
  const ns=building('stage');if(ns){npc('stage',240,93,spr);light(243,66,38,'#ffd890',.9);if(mod(t,1)<.12)puff(243+(Math.random()-.5)*40,58,1,LIT[R(Math.random()*3)],16);}
  for(const[b,x,y]of[['tavern',60,95],['forge',287,98]])if(lv(b)>(b==='tavern'?1:0))for(let i=0;i<4;i++){const u=mod(S.time*.3+i/4,1),r=2+u*4;g.globalAlpha=.5*(1-u);rect(x-r/2+Math.sin(u*5+i)*3,y-u*24,r,r,'#8c84a0');g.globalAlpha=1;}
  const nt=building('tavern');if(nt){npc('tavern',29,162,spr);light(33,143,22);light(74,143,22);light(52,122,12);if(nt>1)light(52,140,16);}
  const nf=building('forge');if(nf){npc('forge',231,161,spr);light(284,146,34+R(Math.sin(S.time*9)*2),'#ff9c50');light(263,141,14);if(Math.random()<.05)puff(284,140,1,GOLD,22);}
  if(building('board'))light(209,134,18,'#ffc878',.5);
  // Los vecinos llegan según crece
  [[222,124,'c_0'],[112,128,'c_1']].forEach(([x,y,n],i)=>{if(V.total(T)>i*3+1){const u=Math.sin(S.time*.5+i*2)*9;shadow(x+u,y,13);spr(n+'_'+(mod(t*2,1)<.5?0:1),x+u,y-(U.cheer>0?R(Math.abs(Math.sin(t*6+i))*5):0),{flip:Math.cos(S.time*.5+i*2)<0});}});
  if(nt){const F=[[103,139],[129,140],[88,166],[132,168]];T.team.forEach((id,i)=>i<2&&hero(id,...F[i],i));spr('fire'+Math.floor(mod(S.time*7,4)),111,156);light(111,148,46+R(Math.sin(S.time*8)*2),'#ffb060');if(Math.random()<.08)puff(111,146,1,GOLD,18);T.team.forEach((id,i)=>i>1&&hero(id,...F[i],i));
   const c=sp('cat');spr('cat'+(U.purr>0?mod(t*2,1)<.5?1:0:1),110,175-R(Math.max(0,c.x)*20),{edge:over('cat')?'#fcfcf4':null});spot('cat',101,164,18,12);}
  shadow(160,156,60);{const x=160,y=156,n=lv('stall');if(over('go:stall')||U.kb&&U.sel==='stall')bounce('go:stall',x,y,()=>spr('b_stall'+n,x,y,{edge:mod(t,1)<.5?GOLD:'#fce49c'}));else bounce('go:stall',x,y,()=>spr('b_stall'+n,x,y));const s=ATLAS.pos['b_stall'+n];spot('go:stall',x-s[2]/2,y-s[3],s[2],s[3]+3);npc('stall',x,y-13,(nm,a,b)=>{g.save();g.beginPath();g.rect(x-30,y-52,60,36);g.clip();spr(nm,a,b);g.restore();});if(n>1){light(142,135,16);light(177,135,16);}else light(160,138,26,'#ffc878',.6);}
  if(nt)V.WARES.tavern.map(w=>w[0]).filter(id=>V.has(T,'tavern',id)&&!T.team.includes(id)).forEach((id,i)=>hero(id,...[[186,172],[207,176],[290,176],[270,176]][i],i+4));
  // Pájaros en el tejado: se espantan si te acercas
  for(const b of U.birds){if(!lv(b.on))continue;if(b.away>0){const q=b.away;spr('fly'+(mod(S.time*8,1)<.5?0:1),b.x+b.d*q*70,b.y-q*46+Math.sin(q*9)*3);}else{spr('bird'+(mod(S.time*.6+b.x,1)<.8?0:1),b.x,b.y);spot('bird:'+b.i,b.x-6,b.y-9,12,11);}}
  if(V.total(T)>5)for(let i=0;i<9;i++){const u=i/8,x=mix(108,212,u),y=100+Math.sin(u*Math.PI)*7;rect(x,y,2,3,mod(t+i*.5,2)<1?'#fce49c':GOLD);rect(x,y-1,2,1,DARK);if(i%2)light(x,y,9,'#ffc878',.5);}
  // Obra: nube de polvo que tapa el cambio
  if(U.born){const B=U.born,[x,y]=POS[B.b],q=B.t;if(q<.75)for(let i=0;i<16;i++){const a=i*2.4,r=mix(8,40,ease(q/.5)),s=(1-cl((q-.25)/.5))*(9+i%4*3);if(s>1)rect(x+Math.cos(a)*r-s/2,y-24+Math.sin(a)*r*.6-s/2,s,s,i%3?'#c4bcd0':'#8c84a0');}if(q<1.2)light(x,y-26,60,'#ffe8a0',1-q/1.2);}
  g.restore();
  // Luciérnagas y niebla baja
  if(!S.calm)for(let i=0;i<12;i++){const x=mod(i*53+Math.sin(S.time*.4+i)*22+S.time*2,BW),y=104+mod(i*31,62)+Math.sin(S.time*.9+i*2)*6,k=.5+.5*Math.sin(S.time*2.4+i*1.7);if(k>.25){rect(x,y,1,1,'#fce49c');lights.push([x,y,5,'#e8ff90',k]);}}
  if(!U.kb&&!U.touch)lights.push([U.mx,U.my,30,'#ffd8a0',.55]);
  shine('#aea4cc');
  g.globalAlpha=.07;for(let i=0;i<4;i++){const x=mod(i*110-S.time*(5+i),440)-100-P*8;rect(x,150+i*7,130,6,'#c8b8e0');rect(x+18,147+i*7,80,3,'#c8b8e0');}g.globalAlpha=1;
  const fr=-M-h(P*11);g.drawImage(I.front,fr,0);
  g.save();g.translate(ox,0);for(const p of S.parts){const r=p.k>.4?p.r:1;rect(p.x,p.y,r,r,p.c);}g.restore();}
 const nice=b=>ok(b)&&b!=='gate'&&(b==='board'?!T.quest:V.ready(T,b)||b==='tavern'&&T.lv.tavern>0&&V.WARES.tavern.some(w=>V.tale(T,w[0])>=0));
 function outside(){const h=U.hover||'',b=h.startsWith('go:')?h.slice(3):U.hold&&U.hold.id.startsWith('go:')?U.hold.id.slice(3):U.kb?U.sel:null;
  for(const q of ROW){if(!ok(q))continue;const[x,y]=POS[q],s=ATLAS.pos['b_'+q+(q==='board'?1:lv(q))];if(U.fresh&&U.fresh!=='start'&&NEWS[U.fresh][0]===q){if(q!==b)label('¡Nuevo!',x+ox,y-s[3]-8-R(Math.abs(Math.sin(t*Math.PI/2))*3),'#8c3c50');}else if(q!==b&&nice(q)){const Y=y-s[3]-9-R(Math.abs(Math.sin(t*Math.PI/2))*3),X=x+ox;rect(X-5,Y-6,11,13,DARK);rect(X-4,Y-5,9,11,GOLD);rect(X-4,Y-5,9,1,'#fce49c');text('!',X+.5,Y+.5,'#48304c',{u:2});}}
  if(U.talk&&U.talk.t<3.5&&!(b&&Math.abs(POS[b][0]-U.talk.x)<80)){const q=U.talk;say(q.s,q.x+ox,q.y);}
  if(b&&!ok(b)){if(b!=='board'){const[x,y]=POS[b];label('Todavía cerrado',x+ox,y>120?y-50:y+12,'#847058');}}else if(b){const[x0,y]=POS[b],x=x0+ox,n=b==='board'?1:lv(b),c=V.next(T,b),ruin=!n&&c,q=T.quest,extra=b==='gate'?[q&&'Encargo: '+WANT[q.kind](q)+(q.kind==='kill'||q.kind==='hero'?` (${q.got})`:''),T.meal&&'Plato: '+DISH[T.meal][0]].filter(Boolean):[];
   const sub=b==='gate'?'Clic para bajar':b==='stall'?T.clients.length?T.clients.length+(T.clients.length>1?' clientes esperan':' cliente espera'):'Vuelve tras la próxima partida':b==='board'&&q?'En marcha: '+WANT[q.kind](q):ruin?V.can(T,c)?'Mantén pulsado para reparar':'En ruinas: te falta material':b==='tavern'&&!ok('pot')?'Tus héroes':WHAT[b];
   const w=Math.max(tw(PLACE[b],2),tw(sub),...extra.map(e=>tw(e)))+14,H0=ruin?39:23+extra.length*9,X=Math.max(4,Math.min(316-w,x-w/2)),top=y-(ATLAS.pos['b_'+b+n]||[0,0,0,60])[3],Y=b==='gate'?Math.max(20,38-H0/2):y>120?R(top-H0-6):y+4;
   rect(X-1,Y-1,w+2,H0+3,DARK);rect(X,Y,w,H0,'#d8d4b4');rect(X,Y+H0-1,w,2,'#a89478');text(PLACE[b],X+w/2,Y+7.5,ruin?'#8c3c50':'#48304c',{u:2});text(sub,X+w/2,Y+17.5,ruin&&V.can(T,c)?'#345c54':'#6c5460');extra.forEach((e,i)=>text(e,X+w/2,Y+26.5+i*9,'#8c4438'));if(ruin){price(c,X+w/2,Y+28);const k=U.hold&&U.hold.id==='go:'+b?cl(U.hold.k):0;rect(X+5,Y+34,w-10,3,'#a89478');rect(X+5,Y+34,Math.max(1,(w-10)*k),3,k?'#548c58':'#a89478');}}
  const m=over('menu');rect(287,2,31,15,DARK);rect(288,3,29,13,m?'#84788a':'#543c54');text('Menú',302.5,9.5,INK);const o=ox;ox=0;spot('menu',284,0,36,19);ox=o;
  if(U.kb)label('D F mover · J entrar · K bajar'.replace(/·/g,'-'),160,172);}
 // ---------- Dentro: escena y bandeja ----------
 const GX=[112,154,196,238],FY=[78,128],PX=[118,175,232],items=b=>b==='stall'?[]:V.WARES[b].map(w=>w[0]).concat(b==='tavern'&&ok('pot')?['pot']:[],V.next(T,b)?['up']:[]);
 const cell=(b,i)=>b==='stage'?[PX[i],100]:[GX[i%4],FY[i>>2]];
 function lock(x,y,can){const b=can?R(Math.abs(Math.sin(t*Math.PI/2))*2):0;pic(can?'i_gold':'i_lock',x,y-b);}
 function inside(){const b=U.inside||U.last,L=U.list,W=V.WARES[b],big=T.lv[b];ox=0;if(b==='stall')return stallIn();g.drawImage(K.img['in_'+b],0,0);
  const wob=S.calm?0:Math.sin(S.time*9)*1.5;
  if(b==='tavern'){// Olla al fuego
   for(let i=0;i<9;i++){const h=6+mod(i*7+Math.floor(S.time*10)*(i%2?3:5),9);rect(26+i*4.5,132-h,4,h,i%3?'#cc7434':'#f8c070');}rect(28,96,34,22,DARK);rect(29,97,32,20,'#40445a');rect(29,97,32,2,'#84889c');rect(25,93,40,5,DARK);rect(26,94,38,3,'#84889c');rect(31,99,2,14,'#747c90');const c=T.meal?{spicy:'#de6a4a',sweet:'#9cd8f0',fizzy:'#fcd860',bone:'#d9ccb4'}[T.meal]:'#6c5460';rect(29,92,32,2,c);if(T.meal)for(let i=0;i<4;i++){const u=mod(S.time*.8+i/4,1);g.globalAlpha=1-u;rect(33+i*7,90-u*16,3,3,c);g.globalAlpha=1;}
   if(over('it:pot')||L[U.item]==='pot'){const c2=mod(t,1)<.5?GOLD:'#fce49c';rect(24,91,42,1,c2);rect(24,119,42,1,c2);rect(24,91,1,28,c2);rect(65,91,1,28,c2);}if(ok('pot'))spot('it:pot',20,62,52,74);if(U.fresh==='pot')U.tip=true;light(45,112,56+wob,'#ff9c50');light(177,30,50,'#ffd8a0',.7);light(290,50,44,'#ffd8a0',.7);light(175,120,86,'#ffc890',.5);}
  if(b==='altar'){light(46,40,48,'#c0b0ff',.9);light(46,90,40,'#ffe8a0',.8);light(287,122,26,'#ffd8a0',.7);light(265,86,24+wob);light(309,86,24+wob);light(175,80,96,'#a898e0',.7);for(const x of[264,308])rect(x+1,80+mod(Math.floor(S.time*8),2),2,5,'#fcd860');for(let i=0;i<6;i++){const u=mod(S.time*.12+i/6,1);g.globalAlpha=.5*Math.sin(u*3.1);rect(26+i*8+Math.sin(u*6+i)*4,100-u*70,1,1,'#fce49c');g.globalAlpha=1;}}
  if(b==='forge'){for(let i=0;i<7;i++){const h=10+mod(i*11+Math.floor(S.time*10)*(i%2?3:5),14);rect(30+i*5,117-h,4,h,i%3?'#f8c070':'#fcf4d0');}light(45,100,74+wob*2,'#ff9450');light(175,76,96,'#ffb880',.65);light(296,116,40,'#ffc890',.9);if(Math.random()<.12)puff(45,96,1,GOLD,40);}
  if(b==='stage'){const k=1-mod(t,1);for(const[y,r]of[[84,3],[108,5]]){const s=r+k*2;rect(45-s,y-s,s*2,s*2,'#84788a');rect(45-s+1,y-s+1,s*2-2,s*2-2,'#40303f');}const s=PX[Math.max(0,W.findIndex(w=>w[0]===T.song))];g.globalAlpha=.16;for(let y=12;y<104;y++){const w=mix(4,22,(y-12)/92);rect(s-w,y,w*2,1,'#fcf4d0');}g.globalAlpha=1;light(s,92,40,'#ffe8b0');light(45,96,30,'#b49cff',.5);light(175,80,100,'#b8a0e0',.6);light(290,110,40,'#ffd8a0',.7);if(mod(t,1)<.1)puff(62,96,1,LIT[R(Math.random()*3)],40);}
  // Mercancía
  W.forEach(([id,need,cost],i)=>{const[x,y]=cell(b,i),own=V.has(T,b,id),shut=big<need,can=!own&&!shut&&V.can(T,cost),use=own&&V.using(T,b,id),on=over('it:'+id),sel=L[U.item]===id,edge=sel?(mod(t,1)<.5?GOLD:'#fce49c'):on?'#fcfcf4':null,hold=U.hold&&U.hold.id==='it:'+id?U.hold.k:0,j=hold?R(Math.sin(t*60)*1.5*hold):0;
   if(b==='tavern'){const q=U.at[id]||(U.at[id]={x,y:78}),ty=use?128:78,hop=U.sp['it:'+id]?Math.max(0,U.sp['it:'+id].x)*20:0;q.y=ty;q.k=Math.min(1,(q.k==null?1:q.k)+U.dt*3);if(q.last!==ty){if(q.last)q.k=0;q.from=q.last||ty;q.last=ty;}const yy=mix(q.from,ty,ease(q.k))-Math.sin(q.k*Math.PI)*14;if(use)light(x,y+30,20,'#ffe0a0',.5);shadow(x,ty,16);spr(id+(own?mod(t+i*.23,1)<.5?0:1:0),x+j,R(yy-hop-(use&&mod(t,1)<.15?1:0)),{edge,flat:own?null:on||sel?'#5c4c68':'#3a2c44'});if(!own)lock(x,ty-12,can);if(own&&ok('tales')&&V.hearts(T,id))hearts(id,x-10,ty+4);spot('it:'+id,x-18,ty-32,36,40);}
   else if(b==='altar'){const q=U.at[id]||(U.at[id]={k:1}),me=use&&id!=='luck'||use;if(q.use!==me){q.k=q.use==null?1:0;q.use=me;}q.k=Math.min(1,q.k+U.dt*2.6);const A=[x,y-15],B=[46,90+Math.sin(S.time*2)*2],e=ease(q.k),[p,r]=me?[A,B]:[B,A],X=mix(p[0],r[0],e),Y=mix(p[1],r[1],e)-Math.sin(e*Math.PI)*24,n=id==='luck'?'i_luck':'r_'+id;if(edge){rect(x-14,y-1,28,1,edge);rect(x-15,y-20,1,20,edge);rect(x+14,y-20,1,20,edge);}if(shut)g.globalAlpha=.35;bounce('it:'+id,X,Y+8,()=>pic(n,R(X+j),R(Y)));g.globalAlpha=1;if(!own)lock(x+9,y-6,can);if(own&&!me)light(x,y-14,16,'#ffe8b0',.5);spot('it:'+id,x-19,y-37,38,42);}
   else if(b==='forge'){if(use){light(x,y-18,28,'#ff9450');for(let k=0;k<6;k++){const h=2+mod(k*5+Math.floor(S.time*9),5);rect(x-14+k*5,y-35-h,3,h,k%2?'#f8c070':'#cc7434');}}if(edge)for(const[a,c,w,h]of[[x-19,y-37,38,1],[x-19,y-36,1,27],[x+18,y-36,1,27]])rect(a,c,w,h,edge);bounce('it:'+id,x,y,()=>spr(id+(use&&mod(t,1)<.5?2:0),x+j,y-7,{flat:shut?'#3a2c44':null}));if(!own)lock(x+12,y-11,can);spot('it:'+id,x-19,y-38,38,43);}
   else{g.save();const y2=y-14-(use?R(Math.abs(Math.sin(t*Math.PI))*4):0);g.translate(x+j,y2);g.scale(2,2);if(shut)g.globalAlpha=.4;pic('i_'+id,0,0);g.restore();if(edge){rect(x-20,y,40,1,edge);rect(x-20,y+7,40,1,edge);}if(!own)lock(x+15,y-6,can);spot('it:'+id,x-22,y-32,44,64);}});
  const N=b==='stage'?[286,124]:[b==='forge'?304:b==='altar'?287:290,b==='forge'?133:b==='tavern'?119:134];if(b!=='tavern')shadow(N[0],N[1],18);npc(b,N[0],N[1],spr);if(b==='tavern'){rect(264,116,56,30,DARK);rect(265,117,55,29,'#94684c');rect(262,113,58,5,DARK);rect(263,114,57,3,'#d89c60');}
  if(!U.kb&&!U.touch)lights.push([U.mx,U.my,34,'#ffd8a0',.35]);shine({tavern:'#8c7c8c',altar:'#847cac',forge:'#746880',stage:'#84789c'}[b]);
  for(const p of S.parts){const r=p.k>.4?p.r:1;rect(p.x,p.y,r,r,p.c);}
  if(U.tip){U.tip=false;label('¡Nuevo!',45,58-R(Math.abs(Math.sin(t*Math.PI/2))*3),'#8c3c50');}
  if(U.talk&&U.talk.t<3.5)say(U.talk.s,N[0],N[1]-42);
  const h=U.hover;if(h&&h.startsWith('it:')&&h!=='it:pot'&&h!=='it:up'&&L[U.item]!==h.slice(3)){const i=W.findIndex(w=>w[0]===h.slice(3));if(i>=0){const[x,y]=cell(b,i);label(title(b,W[i][0]),x,b==='stage'?66:y-(b==='tavern'?34:40)+(b==='tavern'&&V.using(T,b,W[i][0])?50:b==='tavern'&&i>3?0:0));}}
  tray(b);}
 const title=(b,id)=>b==='tavern'?NAME[id]:b==='altar'?id==='luck'?'A la suerte':RELIC[id][0]:b==='forge'?ALT[id][0]:TUNE[id][0];
 function back(){const on=over('back');rect(276,2,42,15,DARK);rect(277,3,40,13,on?'#84788a':'#543c54');rect(277,3,40,1,'#7c6478');rect(281,9,6,1,INK);rect(282,8,1,3,INK);rect(283,7,1,5,INK);text('Volver',302,9.5,INK);cap('K',276,17);spot('back',272,0,48,20);}
 function board0(){rect(0,142,BW,38,DARK);rect(0,143,BW,37,'#54404c');rect(0,143,BW,1,'#84687c');rect(0,144,BW,1,'#64505c');}
 function tray(b){board0();const id=U.list[U.item],c=V.next(T,b);
  if(id==='pot'){text('Cocina',8,152,'#fce49c',{al:'l',u:2});text(T.meal?'Listo: '+DISH[T.meal][0]:'Un plato para la próxima bajada',8,163,INK,{al:'l'});if(T.meal)text(DISH[T.meal][1]+'. '+DISH[T.meal][2],8,172,'#c0b8b0',{al:'l'});button('do',T.meal?'Ya está servido':'Ver los platos',206,146,108,13,{off:!!T.meal,key:'J'});}
  else{const it=id==='up'?U.list[0]:id,w=V.WARES[b].find(q=>q[0]===it),own=V.has(T,b,it),use=V.using(T,b,it),shut=T.lv[b]<w[1];
   const does=b==='tavern'?T.alts[it]?ALT[it][1]:DOES[it][0]:b==='altar'?it==='luck'?'Tres al azar antes de bajar':RELIC[it][1](RULES.PERKS[it][0]):b==='forge'?NAME[it]+': '+ALT[it][1].toLowerCase():TUNE[it][1];
   text(title(b,it),8,152,'#fce49c',{al:'l',u:2});text(does,8,163,INK,{al:'l'});if(!own&&!shut)price(w[2],6,173,'l',INK);else if(b==='tavern'){text('Tecla '+KEYS[RULES.HEROES[it].l]+(own&&ok('tales')?'   Amistad':''),8,172.5,'#c0b8b0',{al:'l'});if(own&&ok('tales'))hearts(it,8+tw('Tecla D   Amistad ')+3,170);}else if(shut)text('Mejora el edificio para tenerlo',8,172.5,'#c0b8b0',{al:'l'});
   if(shut)button('do','Falta mejorar',206,146,108,13,{off:true,key:'J'});else if(!own)button('do',V.can(T,w[2])?b==='tavern'?'Mantén para reclutar':'Mantén para comprar':'Te falta material',206,146,108,13,{off:!V.can(T,w[2]),key:'J'});else if(b==='tavern'&&use&&(T.told[it]||0)>1)button('suit',T.skin[it]?'Quitar traje de gala':'Poner traje de gala',206,146,108,13,{c:'#64507c'});else button('do',use?b==='forge'?'Volver al ataque normal':b==='tavern'?'En tu equipo':'Elegido':b==='forge'?'Usar este ataque':b==='tavern'?'Llevar en el equipo':'Elegir',206,146,108,13,{off:use&&b!=='forge',key:'J'});}
  if(c)button('up','Mejorar',206,163,108,13,{cost:c,off:!V.can(T,c),c:'#a8683c'});else text('Edificio al máximo',260,170,'#c0b8b0');back();}
 // ---------- Puesto: regateo ----------
 function stallIn(){const d=U.deal,c=d?d.c:T.clients[0],q=S.calm?0:R(U.px*4)/2;g.drawImage(K.img.sky,-90-q*.3,-2);g.drawImage(K.img.hills,-90-q*.6,-2);g.drawImage(K.img.town,-112-q,-4);light(48-q,72,40,'#58c4c8',.8);g.globalAlpha=.15;rect(0,0,BW,BH,'#241a34');g.globalAlpha=1;
  if(c){const e=d?ease((d.t-(d.ok?1:.7))/.5):0,inn=ease(U.come),x=106+(1-inn)*-120+(d&&(d.ok||d.gone)?e*130:0),f=d?d.face:V.face(T,c,U.bid),sh=!d&&f===3&&!S.calm?Math.sin(t*22)*1.2:d&&!d.ok&&d.t<.5?Math.sin(t*50)*3:0,hop=d&&d.ok&&d.t<1?Math.abs(Math.sin(d.t*10))*8:inn<1?Math.abs(Math.sin(U.come*9))*4:0;
   light(106,70,70,'#ffd8a0',.8);g.save();g.translate(R(x+sh),R(119-hop));g.scale(2,2);spr(CLIENT[c.id][1]+'_'+(mod(t*(f===0?2:1),1)<.5?0:1),0,0);g.restore();
   if(inn>=1&&(!d||d.t<.9))U.em=[d?d.ok?0:3:f,x+34,64];else U.em=null;}else{U.em=null;spr('n_stall_'+(mod(t,1)<.5?0:1),40,112);}
  g.drawImage(K.img.in_stall,0,0);light(262,58,52,'#ffe8c0',.8);light(100,112,90,'#ffc890',.6);if(!U.kb&&!U.touch)lights.push([U.mx,U.my,34,'#ffd8a0',.35]);
  // Lo que pide, sobre el mostrador
  if(c&&!(d&&d.ok&&d.t>.25))for(let i=0;i<c.n;i++){g.save();g.translate(106+(i-(c.n-1)/2)*24,124);g.scale(2,2);pic('i_'+c.part,0,0);g.restore();}
  shine('#a094ac');
  text('Mercado de hoy',264,25,'#ece8cc');rect(222,31,84,1,'#64847c');V.PARTS.forEach((k,i)=>{const y=41+i*12.5,m=T.mkt[k]||1,me=c&&c.part===k;if(me)rect(219,y-6,90,12,'#3a5a54');pic('i_'+k,228,y);text(V.PRICE[k]*m>9?R(V.PRICE[k]*m):R(V.PRICE[k]*m),243,y+.5,'#fce49c');const up=m>1.08,dn=m<.92,cc=up?'#a8d078':'#de6a4a';if(up||dn)for(let q=0;q<4;q++)rect(256-q,up?y-3+q:y+3-q,q*2+1,1,cc);else rect(254,y,5,1,'#84a49c');text('x'+T.parts[k],284,y+.5,'#c4d0c8');});
  if(U.em)emote(...U.em);
  if(c){const s=d?d.ok?d.face<2?'¡Gracias! Volveré':'Uf... está bien':d.gone?BYE:NOPE[d.face===3?1:0]:ASK[c.mood][c.say];if(U.come>=1)say(s,60,30,false);const nm=CLIENT[c.id][0];label(nm+(c.like?' adora esto':''),170,100,c.like?'#8c3c50':'#48304c');if(!d||!d.ok)for(let i=0;i<3;i++)rect(150+i*7,86,5,5,DARK),rect(151+i*7,87,3,3,i<c.left?'#a8d078':'#6c5460');}else say('Hoy no viene nadie más',106,50,false);
  for(const p of S.parts){const r=p.k>.4?p.r:1;rect(p.x,p.y,r,r,p.c);}
  board0();back();
  if(!c){text('El puesto está vacío',8,155,'#fce49c',{al:'l',u:2});text('Llegan más clientes después de cada partida',8,168,INK,{al:'l'});return;}
  const[a,z]=V.range(T,c),k=(U.bid-a)/(z-a),x=16+k*170,on=over('bid')||U.drag;rect(13,160,177,7,DARK);rect(14,161,175,5,'#40303f');for(let i=0;i<=10;i++)rect(16+i*17,167,1,3,'#84687c');rect(14,161,Math.max(1,x-14),5,GOLD);rect(14,161,Math.max(1,x-14),1,'#fce49c');rect(x-6,155,12,17,DARK);rect(x-5,156,10,15,on?'#fcfcf4':'#ece8cc');rect(x-5,169,10,2,'#a89478');for(let i=0;i<3;i++)rect(x-3+i*3,160,1,7,'#a89478');spot('bid',6,146,190,34);
  pic('i_gold',x-5,150);text(U.bid,x+2,150.5,'#fce49c',{al:'l',u:2});
  button('do',d?'...':'Pedir '+U.bid+' de oro',206,146,108,13,{off:!!d,key:'J'});button('pass','Que pase el siguiente',206,163,108,13,{c:'#64507c',off:!!d});}
 // ---------- Encima: tablón, cocina e historias ----------
 const dim=()=>{g.globalAlpha=.62;rect(0,0,BW,BH,'#1c1424');g.globalAlpha=1;hot=[];spot('shut',0,0,BW,BH);};
 function shutBtn(){rect(300,2,18,15,DARK);rect(301,3,16,13,over('shut2')?'#b5383c':'#543c54');for(let i=0;i<7;i++){rect(305+i,6+i,2,1,INK);rect(311-i,6+i,2,1,INK);}spot('shut2',296,0,24,20);cap('K',298,17);}
 const wantIcon=(q,x,y)=>q.kind==='kill'?spr(q.type+(mod(t,1)<.5?0:1)+'_0',x,y+12):q.kind==='hero'?spr(q.id+(mod(t,1)<.5?0:1),x,y+14):q.kind==='combo'?text('x'+q.n,x,y,'#b5383c',{u:3}):pic('k_'+(q.kind==='rooms'?'normal':q.kind),x,y);
 function boardUp(){dim();const e=1-ease(U.oa*3),y0=22-e*150;rect(14,y0,292,138,DARK);rect(15,y0+1,290,136,'#94684c');for(let y=8;y<136;y+=9)rect(15,y0+y,290,1,'#7c5444');rect(15,y0+1,290,2,'#d89c60');text('Encargos',160,y0+12,'#fce49c',{u:2,line:DARK});
  T.offers.forEach((q,i)=>{const act=T.quest&&T.quest.slot===i,on=over('of:'+i)||U.kb&&U.oi===i,x=24+i*94,y=y0+23+[1,0,2][i]-(on?3:0);rect(x+2,y+3,84,92,'#5c4040');rect(x-1,y-1,86,93,DARK);rect(x,y,84,91,act?'#f0dca0':'#ece8cc');rect(x,y+89,84,2,'#a89478');rect(x+40,y-3,5,5,FOE);rect(x+41,y-2,1,1,'#fcfcf4');text(BY[q.by]+' pide:',x+42,y+9,'#847058');wantIcon(q,x+42,y+28);wrap(WANT[q.kind](q),74).forEach((s,k)=>text(s,x+42,y+52+k*8,'#48304c'));rect(x+8,y+68,68,1,'#c4b898');price({gold:q.gold,[q.part]:q.pn},x+42,y+78);
   if(act){const k=U.stamp>0?1+U.stamp*2:1;rect(x+10,y+3,64,12,'#b5383c');rect(x+11,y+4,62,10,'#ece8cc');text('En marcha',x+42,y+9.5,'#b5383c',{u:k>1.2?2:1});}cap('DFJ'[i],x+42,y+91);spot('of:'+i,x,y,84,92);});
  const q=T.quest;text(q?'En marcha: '+WANT[q.kind](q)+(q.kind==='kill'||q.kind==='hero'?`. Llevas ${q.got}`:''):'Clic en un papel para aceptarlo. Solo uno a la vez.',160,y0+128,INK);shutBtn();}
 // Novedad: todo se oscurece menos el sitio que se abre
 function newsUp(){hot=[];ox=0;spot('shut',0,0,BW,BH);const[b,n,s]=NEWS[U.fresh],[x,y]=POS[b],e=ease(cl(U.oa/.5)),cy=y-26,r=mix(200,46,e);g.globalAlpha=.66*e;for(let q=0;q<BH;q++){const d=Math.abs(q-cy),w=d<r?R(Math.sqrt(r*r-d*d)):0;if(!w){rect(0,q,BW,1,'#1c1424');continue;}if(x-w>0)rect(0,q,x-w,1,'#1c1424');if(x+w<BW)rect(x+w,q,BW-x-w,1,'#1c1424');}g.globalAlpha=1;
  if(e<1)return;const up=y>120,f=ease(cl((U.oa-.5)/.3)),X=x<130?122:x>190?20:71,Y=up?46-(1-f)*110:112+(1-f)*80;paper(X,Y,178,U.fresh==='start'?50:38);text(n,X+89,Y+13,'#8c4438',{u:2});wrap(s,160).forEach((q,i)=>text(q,X+89,Y+26+i*8,'#48304c'));if(U.fresh==='start')text('Te dejamos algo para empezar.',X+89,Y+37,'#345c54');if(U.oa>1&&mod(t,1)<.7)text('Clic para seguir',X+89,Y+(U.fresh==='start'?60:48),'#ece8cc');}
 // En el tablón los premios no son un gasto: nunca en rojo
 function potUp(){dim();const e=1-ease(U.oa*3),y0=26+e*160;paper(20,y0,280,130);text('¿Qué cocinamos?',160,y0+12,'#48304c',{u:2});Object.entries(DISH).forEach(([id,[n,good,bad]],i)=>{const on=over('dish:'+id)||U.kb&&U.oi===i,hold=U.hold&&U.hold.id==='dish:'+id?cl(U.hold.k):0,c=V.MEALS[id].cost,can=V.can(T,c),x=26+i*68,y=y0+24;rect(x-1,y-1,66,92,on?GOLD:DARK);rect(x,y,64,90,on?'#fcf4dc':'#ece8cc');if(hold)rect(x,y+90-90*hold,64,90*hold,'#f8c070');g.save();g.translate(x+32,y+17+(hold?Math.sin(t*50)*hold*1.5:0));g.scale(2,2);if(!can)g.globalAlpha=.45;pic('m_'+id,0,0);g.restore();text(n,x+32,y+35,'#48304c');wrap(good,60).forEach((s,k)=>text(s,x+32,y+45+k*7,'#345c54'));wrap(bad,60).forEach((s,k)=>text(s,x+32,y+61+k*7,'#8c3c50'));price(c,x+32,y+82);spot('dish:'+id,x,y,64,90);});text('Mantén pulsado para cocinar. Dura una bajada.',160,y0+119,'#6c5460');shutBtn();}
 function taleUp(){const o=U.tale,id=o.id;dim();lights=[];const x=62,y=136;g.globalCompositeOperation='lighter';g.globalAlpha=.4;g.drawImage(glow(60,'#d88838'),x-60,y-86);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.save();g.translate(x,y-R(Math.max(0,Math.sin(o.lt*9))*(o.lt<.35?4:0)));g.scale(3,3);spr(id+(mod(t,1)<.5?0:1),0,0);g.restore();spr('fire'+Math.floor(mod(S.time*7,4)),110,142);
  paper(128,54,172,66);text(NAME[id],138,65,'#8c4438',{al:'l',u:2});text(`${o.i+1} de 3`,290,65,'#847058',{al:'r'});rect(136,73,156,1,'#c4b898');const L=TALE[id][o.i];for(let k=0;k<=o.line&&k<3;k++)text(k<o.line?L[k]:L[k].slice(0,Math.floor(o.lt*34)),138,83+k*11,'#48304c',{al:'l'});
  if(o.line>=3){const G=o.gift,s=G.skin?'¡Traje de gala nuevo!':'Te regala: '+(G.gold||0)+' de oro'+(G.spark?' y una chispa':'');label(s,214,134,'#8c4438');}else if(o.lt*34>L[o.line].length&&mod(t,1)<.6){rect(288,112,5,1,'#8c3c50');rect(289,113,3,1,'#8c3c50');rect(290,114,1,1,'#8c3c50');}
  text('Clic para seguir',214,152,'#c0b8b0');}
 // ---------- Acciones ----------
 const store=()=>H.store();
 function chat(b,x,y){const L=SAY[b];U.talk={s:L[(T.visits+U.chats++)%L.length],x,y,t:0};kick('npc:'+b,3.4);fx().blip({tavern:3,altar:7,forge:0,stage:4,stall:2}[b]);}
 function go(b){if(!ok(b))return fx().no();if(U.fresh&&U.fresh!=='pot'&&NEWS[U.fresh][0]===b)U.fresh=null;if(b==='gate'){if(U.leave)return;U.leave=.01;fx().step();return;}if(b==='board'){U.top='board';U.oa=0;U.oi=0;fx().page();return;}if(!lv(b))return;U.inside=U.last=b;U.sel=b;U.list=items(b);U.item=Math.max(0,U.list.findIndex(id=>b!=='forge'&&id!=='pot'&&id!=='up'&&V.using(T,b,id)));U.at={};U.talk=null;U.wait=.55;U.deal=null;U.come=0;bidFor();fx().ui();}
 function bidFor(){const c=T.clients[0];if(c){const[a,z]=V.range(T,c);U.bid=R(mix(a,z,.3));}}
 function out(){if(U.top==='news'){if(U.oa<.8)return;U.top=null;U.sel=NEWS[U.fresh][0];fx().ui();return;}if(U.top){U.top=null;fx().ui();return;}if(U.inside){U.sel=U.inside;U.inside=null;U.talk=null;U.deal=null;fx().ui();return;}H.exit();}
 function raise(b){const c=V.next(T,b),was=T.lv[b];if(!V.build(T,b))return fx().no();const[x,y]=U.inside?[160,80]:[POS[b][0]+ox,POS[b][1]-24];U.sel=b;H.log({why:'build',took:b+T.lv[b]});store();H.music();U.inside=null;U.talk=null;U.born={b,was,t:-.12};U.cheer=2.6;}
 function buy(b,id){const w=V.WARES[b].find(q=>q[0]===id);if(!V.buy(T,b,id))return fx().no();V.using(T,b,id)||V.use(T,b,id);H.log({why:'buy',took:b+':'+id});const[x,y]=cell(b,V.WARES[b].findIndex(q=>q[0]===id));fx().pick({rar:1});confetti(x,y-16,26);kick('it:'+id,5);S.shake=.25;if(b==='stage')H.music();store();}
 function wear(b,id){const was=V.using(T,b,id);if(was&&b!=='forge'){kick('it:'+id,2.4);fx().blip(3);return;}V.use(T,b,id);kick('it:'+id,3.6);fx().card();const[x,y]=cell(b,V.WARES[b].findIndex(q=>q[0]===id));puff(x,y-10,8,GOLD,45);if(b==='forge')fx().hammer(3);if(b==='stage')H.music();store();}
 function bid(){const c=T.clients[0];if(!c||U.deal||U.come<1)return;const d=V.offer(T,U.bid);if(!d)return;U.deal={...d,t:0};if(d.ok){for(let i=0;i<c.n;i++)toss('i_'+c.part,106+(i-1)*20,122,112,84,i*.08);gain('gold',d.gold,112,84,.3);fx().cash();if(d.face<2)puff(112,50,8,FOE,40);}else{fx().no();S.shake=.2;}H.log({why:'sale',took:(d.ok?d.gold:'no')+c.part+c.n});store();}
 const confetti=(x,y,n)=>{for(let i=0;i<n;i++)puff(x+(Math.random()-.5)*24,y,1,[GOLD,...LIT][i%5],110);};
 function tale(id){const k=V.tell(T,id);if(!k)return;U.tale={id,i:k.i,gift:k.gift,line:0,lt:0};U.top='tale';U.oa=0;fx().page();H.log({why:'tale',took:id+k.i});store();}
 function talk(){const o=U.tale;if(o.line<3&&o.lt*34<TALE[o.id][o.i][o.line].length){o.lt=9;return;}o.line++;o.lt=0;if(o.line===3){H.dress();confetti(214,120,20);if(o.gift.gold)gain('gold',o.gift.gold,214,130);if(o.gift.spark)gain('spark',1,214,130,.3);fx().pick({rar:2});}else if(o.line>3){U.top=null;fx().ui();}else fx().blip(o.i*2+2);}
 // Qué pide mantener pulsado: devuelve lo que pasa al llenarse la barra, y el gasto que vuela hacia ahí
 function holdOf(id){const b=U.inside;
  if(id&&id.startsWith('go:')){const q=id.slice(3),c=V.next(T,q);if(!ok(q))return{can:false};if(V.BUILD[q]&&!T.lv[q])return{can:V.can(T,c),cost:c,to:[POS[q][0]+ox,POS[q][1]-24],run:()=>raise(q),d:1.35};}
  if(id&&id.startsWith('dish:')){const k=id.slice(5),c=V.MEALS[k].cost;return{can:V.can(T,c)&&!T.meal,cost:c,to:[60,90],d:.7,run(){V.cook(T,k);U.top=null;fx().cook();confetti(45,86,18);H.log({why:'cook',took:k});store();}};}
  if(!b||b==='stall')return null;if(id==='up'){const c=V.next(T,b);return c&&{can:V.can(T,c),cost:c,to:[260,150],d:1.35,run:()=>raise(b)};}
  const it=id==='do'?U.list[U.item]:id&&id.startsWith('it:')?id.slice(3):null,w=it&&V.WARES[b].find(q=>q[0]===it);if(it==='up')return holdOf('up');if(!w||V.has(T,b,it))return null;const i=V.WARES[b].indexOf(w),[x,y]=cell(b,i);return{can:T.lv[b]>=w[1]&&V.can(T,w[2]),cost:w[2],to:[x,y-14],d:.75,run:()=>buy(b,it)};}
 function press(id){if(U.leave||!id)return;const[k,v]=id.split(':');U.down=id;
  if(U.top==='tale')return talk();if(id==='shut'||id==='shut2'||id==='back')return out();if(id==='menu')return H.exit();
  if(k==='it'){const i=U.list.indexOf(v);if(U.item!==i){U.item=i;fx().card();kick(id,2);}}
  const h=holdOf(id);if(h){if(!h.can){fx().no();kick(id,-2.2);if(k==='go')U.sel=v;return;}U.hold={id,k:0,n:0,h};return;}
  if(k==='go')return go(v);if(k==='npc'){const b=v,p=U.inside?[290,92]:[POS[b][0]+NEAR[b][0],POS[b][1]+NEAR[b][1]-(b==='stall'?32:36)];return chat(b,...p);}
  if(k==='hero'){if(V.tale(T,v)>=0)return tale(v);kick(id,3.6);fx().blip(Object.keys(NAME).indexOf(v));return;}
  if(id==='cat'){kick('cat',3);U.purr=3;fx().meow();return;}if(k==='bird')return scare();
  if(k==='of'){if(T.quest&&T.quest.slot===+v)return fx().ui();V.accept(T,+v);U.stamp=.5;S.shake=.3;fx().stamp();H.log({why:'quest',took:T.quest.kind+T.quest.n});return store();}
  if(id==='bid'){U.drag=true;return;}if(id==='pass'){if(!U.deal&&V.pass(T)){U.come=0;bidFor();fx().ui();store();}return;}
  if(id==='suit'){const q=U.list[U.item];V.dress(T,q);H.dress();kick('it:'+q,4);confetti(...cell('tavern',U.list.indexOf(q)),14);fx().card();return store();}
  if(k==='it'||id==='do'){const b=U.inside;if(b==='stall')return bid();const q=U.list[U.item];if(q==='pot'){if(U.fresh==='pot')U.fresh=null;if(T.meal)return fx().blip(1);U.top='pot';U.oa=0;U.oi=0;return fx().ui();}if(b)wear(b,q);}}
 function scare(){for(const b of U.birds)if(!b.away){b.away=.01+Math.random()*.1;}fx().flap();}
 function drag(){const c=T.clients[0];if(!c||U.deal)return;const[a,z]=V.range(T,c),n=R(mix(a,z,cl((U.mx-16)/170)));if(n!==U.bid){U.bid=n;fx().tick();}}
 // ---------- Entrada ----------
 function point(k,px,py){if(!U)return'';const[x,y]=K.at(px,py);U.mx=x;U.my=y;U.kb=false;
  if(k==='down'){U.hover=at(x,y);press(U.wait>0?null:U.hover);if(U.drag)drag();}
  if(k==='up'){U.hold=null;U.down=null;U.drag=false;}
  if(k==='move'){if(U.drag){drag();return'grabbing';}const h=at(x,y);if(h!==U.hover&&!U.hold){U.hover=h;if(h&&h!=='shut'){const q=h.split(':')[0];if(q==='go'||q==='it'){kick(h,q==='go'?1.5:1.8);fx().tick();}if(q==='go')U.sel=h.slice(3);if(q==='bird')scare();}}if(U.hold&&h!==U.hold.id)U.hold=null;}
  return U.hover&&U.hover!=='shut'?U.hover==='bid'?'grab':'pointer':'';}
 function key(l,down){if(!U)return;if(!down){U.hold=null;U.down=null;return;}U.kb=true;U.hover=null;if(U.wait>0||U.leave)return;
  if(U.top==='tale')return talk();if(U.top==='news')return out();if(l===3)return U.top||U.inside?out():go('gate');
  if(U.top){const n=U.top==='pot'?4:3;if(U.top==='board'&&l<3){U.oi=l;return press('of:'+l);}if(l<2){U.oi=(U.oi+(l?1:n-1))%n;return fx().card();}return press('dish:'+Object.keys(DISH)[U.oi]);}
  if(!U.inside){if(l<2){const L=ROW.filter(ok);U.sel=L[(Math.max(0,L.indexOf(U.sel))+(l?1:L.length-1))%L.length];kick('go:'+U.sel,1.5);return fx().card();}return press('go:'+U.sel);}
  if(U.inside==='stall'){if(l===2)return bid();const c=T.clients[0];if(c&&!U.deal){const[a,z]=V.range(T,c);U.bid=Math.max(a,Math.min(z,U.bid+(l?1:-1)*Math.max(1,R((z-a)/18))));fx().tick();}return;}
  if(l<2){U.item=(U.item+(l?1:U.list.length-1))%U.list.length;kick('it:'+U.list[U.item],2);return fx().card();}press('do');}
 // ---------- Cada cuadro ----------
 function step(dt){t=S.time*1.65;U.dt=dt;U.wait=Math.max(0,U.wait-dt);U.zoom=cl(U.zoom+(U.inside?dt:-dt)*2.2);U.oa+=dt;U.cheer=Math.max(0,U.cheer-dt);U.purr=Math.max(0,U.purr-dt);U.stamp=Math.max(0,U.stamp-dt*3);U.px+=((U.kb||U.touch?0:cl(U.mx/BW)*2-1)-U.px)*Math.min(1,dt*4);
  for(const k in U.sp){const s=U.sp[k];for(let i=0;i<2;i++){s.v+=(-260*s.x-11*s.v)*dt/2;s.x+=s.v*dt/2;}s.x=Math.max(-.35,Math.min(.4,s.x));}
  for(const k in U.bump)U.bump[k]=Math.max(0,U.bump[k]-dt*5);const flying=k=>U.fly.some(f=>f.cb&&f.n==='i_'+k&&f.k<.2);for(const k in U.show){const v=k==='gold'?T.gold:T.parts[k];if(v<U.show[k]||!flying(k)){const d=v-U.show[k];U.show[k]=Math.abs(d)<.6?v:U.show[k]+d*Math.min(1,dt*9);}}
  for(const f of U.fly){f.k+=dt*1.9;if(f.k>=1&&f.cb)f.cb();}U.fly=U.fly.filter(f=>f.k<1);if(U.talk)U.talk.t+=dt;if(U.tale)U.tale.lt+=dt;if(U.inside==='stall'&&U.zoom>.8)U.come=Math.min(1,U.come+dt*1.8);
  for(const b of U.birds)if(b.away&&(b.away+=dt)>14)b.away=0;
  if(U.deal){U.deal.t+=dt;const d=U.deal,end=d.ok||d.gone?1.6:1;if(d.t>end){U.deal=null;if(d.ok||d.gone){U.come=0;bidFor();}}}
  // Obra: golpes al compás, polvo y piezas que llegan volando
  if(U.hold){const h=U.hold,q=h.h;h.k+=dt/q.d;const n=Math.floor(h.k*(q.d>1?5:3));if(n>h.n){h.n=n;fx().hammer(n);kick(h.id,-2.6);S.shake=.12+h.k*.2;const[x,y]=q.to;puff(x-(U.inside?0:ox)+(Math.random()-.5)*24,y+10,7,'#c4bcd0',55);let i=0;for(const[k,c]of Object.entries(q.cost))for(let j=0;j<Math.min(2,c);j++)toss('i_'+k,slotX(k),9,x+(Math.random()-.5)*18,y+(Math.random()-.5)*12,i++*.04);}if(h.k>=1){U.hold=null;U.down=null;q.run();}}
  if(U.born){const B=U.born,a=B.t;if(U.zoom<.05||a>0)B.t+=dt;if(a<0&&B.t>=0){fx().crash2();S.shake=.7;}if(a<.3&&B.t>=.3){fx().build();sp('go:'+B.b).x=-.3;kick('go:'+B.b,9);S.shake=.5;confetti(POS[B.b][0],POS[B.b][1]-40,46);}if(B.t>1.3)U.born=null;}
  if(U.leave&&(U.leave+=dt)>.75){U.leave=0;const go=H.go;U=null;go();return false;}return true;}
 function frame(dt){S=K.S;if(!K.ready||!U||!step(dt))return;g=K.g;hot=[];ox=0;oy=0;S.gray=0;if(!U.hold&&!U.born&&S.shake>.7)S.shake=.7;g.setTransform(2,0,0,2,0,0);g.globalAlpha=1;rect(0,0,BW,BH,'#302430');
  // Entrar: la cámara se acerca a la puerta, todo se cierra en círculo y se abre dentro
  const z=U.zoom,b=U.last;if(z<.5||!b){const q=ease(z*2);if(q>0){const[x,y]=POS[b],k=1+q*1.6,cy=y-20;g.setTransform(2*k,0,0,2*k,2*(mix(x,160,q)-x*k),2*(mix(cy,90,q)-cy*k));}land();g.setTransform(2,0,0,2,0,0);if(z<.02){if(!U.top||U.top==='pot')outside();ox=0;if(U.top==='board')boardUp();if(U.top==='tale')taleUp();if(U.top==='news')newsUp();}else hot=[];}
  else{inside();if(U.top==='pot')potUp();if(z<1)hot=U.wait>0?[]:hot;}
  ox=0;if(U.top!=='tale'||U.tale.line>=3)purse();
  for(const f of U.fly)if(f.k>0){const q=ease(f.k),x=mix(f.x0,f.x1,q)+Math.sin(q*3.14)*f.s,y=mix(f.y0,f.y1,q)-Math.sin(q*3.14)*f.a;pic(f.n,x,y);}
  let r=999;if(z>0&&z<1)r=Math.abs(z-.5)*2*210;U.here=Math.min(1,U.here+dt*1.8);if(U.here<1)r=200*ease(U.here);if(U.leave)r=200*(1-ease(U.leave/.7));if(r<200){const cy=U.leave||U.here<1?72:90;for(let y=0;y<BH;y++){const d=Math.abs(y-cy),w=d<r?Math.sqrt(r*r-d*d):0;if(w<160){rect(0,y,Math.max(1,160-w),1,DARK);rect(160+w,y,Math.max(1,160-w),1,DARK);}}}
  K.finish();}
 function open(town,hooks){S=K.S;T=town;H=hooks;U={sel:'gate',here:0,hover:null,inside:null,last:null,list:[],item:0,at:{},zoom:0,wait:.25,mx:160,my:100,px:0,kb:false,touch:matchMedia('(pointer: coarse)').matches,sp:{},fly:[],bump:{},show:{gold:T.gold,...T.parts},talk:null,chats:0,born:null,cheer:0,purr:0,stamp:0,hold:null,down:null,deal:null,come:0,bid:1,top:null,oa:0,oi:0,tale:null,leave:0,dt:0,birds:[[44,106,'tavern'],[53,106,'tavern'],[260,110,'forge'],[230,49,'stage']].map(([x,y,on],i)=>({x,y,on,i,d:i%2?1:-1,away:0}))};H.dress();const got=V.unlock(T);if(got){U.show.gold=T.gold;Object.assign(U.show,T.parts);U.fresh=got;U.top='news';U.oa=-.7;if(got==='board')U.born={b:'board',was:1,t:-.8};H.log({why:'open',took:got});H.store();return;}const s=['stall',...['tavern','altar','stage','forge'].filter(b=>T.lv[b])],b=s[T.visits%s.length];U.talk={s:SAY[b][T.visits%4],x:POS[b][0]+NEAR[b][0],y:POS[b][1]+NEAR[b][1]-(b==='stall'?32:36),t:-.6};}
 // Para las capturas
 const d0=o=>o.inside||o.sel||o.mouse;
 function pose(o){quiet=true;if(U.top==='news'&&d0(o)){U.top=null;U.fresh=null;U.born=null;}if(o.sel){U.sel=o.sel;U.kb=true;}const d=o.inside;if(d==='board'){U.top='board';U.oa=1;}else if(d==='tale'){U.kb=false;tale('mage');U.tale.line=2;U.oa=1;}else if(d){go(d==='pot'?'tavern':d);U.zoom=1;U.come=1;if(o.item!=null)U.item=+o.item;if(d==='pot'){U.top='pot';U.oa=1;}}if(o.mouse){const[x,y]=o.mouse.split(',').map(Number);U.mx=x;U.my=y;U.kb=false;}
  if(o.price&&T.clients[0]){const[a,z]=V.range(T,T.clients[0]);U.bid=R(mix(a,z,o.price));}const n=R(o.secs*60);for(let i=0;i<n;i++){RENDER.update(null,1/60,0);frame(1/60);if(o.mouse&&i===2){U.hover=at(U.mx,U.my);if(o.hold)press(U.hover);}}}
 return{lamp:{light:(...a)=>{ox=oy=0;light(...a);},shine:c=>{g=K.g;shine(c);}},open,frame,point,key,back:()=>U&&out(),pose,get state(){return U;},hot:()=>hot};
})();
