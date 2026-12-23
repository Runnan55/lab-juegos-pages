// Dibujo en píxeles. Lee el estado de las reglas y sus eventos; nunca cambia las reglas
const RENDER=(()=>{
 const VH=326; // alto lógico de la escena
 const TAU=Math.PI*2,INK='#fff1dc',DARK='#0a0816',FOE='#ff4f7b',GOLD='#ffd166',STEEL='#cfd6e8',PINK='#ffb3c6',BY=62;
 const EL=['#ff8a3d','#7ee8ff','#ffe45e','#8df5b0'],ELD=['#b8431c','#2f7fc0','#b8861c','#2f9b6a'],KEYS='DFJK';
 const FLOOR=[{name:'RUINAS',bg:'#12152b',l1:'#1f2547',l2:'#283059',ln:'#4d5ca3',t:'#5ee6c8'},{name:'FORJA',bg:'#241018',l1:'#3a1c25',l2:'#4a2630',ln:'#96504a',t:'#ffb13d'},{name:'RAÍCES',bg:'#0d2420',l1:'#163731',l2:'#1e473f',ln:'#418a74',t:'#a5f06a'}];
 const mix=(a,b,m)=>a+(b-a)*m,cl=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=cl(x);return x*x*(3-2*x);},mod=(a,n)=>((a%n)+n)%n,zf=p=>1/(1+3*p);
 const SPR={
  horn:['w.....','ww..##','.w##oo','.#oooo','#ooooo','#owwoo','#oweoo','#ooooo','.#ssss','#.####','#..#..'],
  wall:['....##','..##oo','.#oooo','#ohooo','#ooooo','#owwoo','#oweoo','#sssss','######','.#..#.'],
  jump:['...###','..#sss','..#sss','.#####','.#oooo','.#oooo','.#####','#ooooo','#owwoo','#oweoo','#sssss','.#####','.#.#..'],
  split:['#...#.','.#..##','..##oo','###ooo','..#ooo','###wwo','..#weo','###ooo','..#sss','.#.###','#..#..'],
  p0:['....#','...#o','.#.#o','#o#oo','#oooo','#ooeo','#ooeo','#oooo','.####'],p1:['#....','#o#..','#oo##','#oooo','#ooeo','#ooeo','#oooo','.#ooo','..###'],
  p2:['....#','#..#o','#o#oo','.#ooo','#ooeo','#ooeo','.#ooo','#o#oo','#..#o','....#'],p3:['..###','.#ooo','##ooo','#oooo','#ooeo','#ooeo','#oooo','.####'],
  boss:['#..#..#..#','##.##.##.#','#hhhhhhhhh','.#########','.#oooooooo','#ooooooooo','#oo####ooo','#oo#ww##oo','#oo##ew#oo','#ooo####o#','.#oooooo##','..#ooooooo','..#owowowo','..##wowowo','...#######']};
 const cache=new Map();
 // Cada sprite se pinta una vez en un lienzo pequeño y después solo se escala
 function sprite(k,c,sh,flat){const id=k+c+sh+flat;let s=cache.get(id);if(s)return s;const rows=SPR[k],w=rows[0].length*2;s=document.createElement('canvas');s.width=w;s.height=rows.length;const x=s.getContext('2d'),pal={'#':DARK,o:c,s:sh,w:'#fff',e:DARK,h:GOLD};rows.forEach((r,j)=>{for(let i=0;i<w;i++){const q=r[i<w/2?i:w-1-i];if(q==='.')continue;x.fillStyle=flat&&q!=='#'?c:pal[q];x.fillRect(i,j,1,1);}});cache.set(id,s);return s;}
 let cv,g,vw=1,vh=1,sc=1,W=300,dpr=1;
 function init(c){cv=c;g=cv.getContext('2d');const fit=()=>{dpr=Math.min(1.5,devicePixelRatio||1);vw=innerWidth;vh=innerHeight;cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);sc=Math.min(vh/VH,vw/290);W=vw/sc;walls.clear();};addEventListener('resize',fit);fit();}
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
 function poly(v,c){g.beginPath();for(const q of v)g.lineTo(q[0],q[1]);g.closePath();g.fillStyle=c;g.fill();}
 function img(k,x,y,w,c,o={}){const s=sprite(k,o.flat?PINK:c,o.sh||'#c22f58',!!o.flat),h=w*s.height/s.width;g.save();g.translate(x,y);if(o.rot)g.rotate(Math.round(o.rot/(Math.PI/4))*Math.PI/4);if(o.sx)g.scale(o.sx,o.sy);g.imageSmoothingEnabled=false;
  if(o.glitch){const n=s.height,u=h/n;for(let j=0;j<n;j++){const off=(j*7+Math.floor(o.seed||0))%4===0?o.glitch*w*.09:0;g.drawImage(s,0,j,s.width,1,-w/2+off,-h/2+j*u,w,u+.3);}}else g.drawImage(s,-w/2,-h/2,w,h);g.restore();return h;}

 // ---------- Letra propia de 3x5 ----------
 const F={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',L:'44447',O:'75557',P:'65644',Q:'25563',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',X:'55255',Y:'55222',Z:'71247','0':'75557','1':'26227','2':'61247','3':'61216','4':'55711','5':'74616','6':'34757','7':'71122','8':'75757','9':'75716','%':'51245','!':'22202','?':'61202','.':'00002',',':'00024',':':'02020','-':'00700','+':'02720','/':'11244','¡':'20222','¿':'20243',"'":'22000'};
 // Letras anchas: con 3 píxeles la M y la N no se distinguen
 const WIDE={M:[5,17,27,21,17,17],N:[4,9,13,11,9,9],W:[5,17,17,21,27,17],K:[4,9,10,12,10,9]},adv=ch=>(WIDE[AC[ch]||ch]?.[0]||3)+1;
 const AC={Á:'A',É:'E',Í:'I',Ó:'O',Ú:'U',Ñ:'N'};
 function text(s,x,y,u,c,o={}){s=String(s).toUpperCase();let w=-u;for(const ch of s)w+=adv(ch)*u;const x0=o.al==='l'?x:o.al==='r'?x-w:x-w/2,y0=y-2.5*u;
  if(o.box)rect(x0-u*2,y0-u*2,w+u*4,u*9,DARK);
  const paint=(dx,dy,col)=>{g.fillStyle=col;let X=x0+dx;for(const ch of s){const k=AC[ch]||ch,big=WIDE[k],m=F[k],n=big?big[0]:3;if(big||m){for(let j=0;j<5;j++){const r=big?big[j+1]:+m[j];for(let b=0;b<n;b++)if(r>>(n-1-b)&1)g.fillRect(X+b*u,y0+j*u+dy,u*1.04,u*1.04);}if(AC[ch]){if(ch==='Ñ')g.fillRect(X,y0-2*u+dy,4*u,u);else g.fillRect(X+u*1.4,y0-2*u+dy,u*1.3,u);}}X+=(n+1)*u;}};
  if(!o.box&&!o.plain)for(const d of[[u,0],[-u,0],[0,u],[0,-u],[u,u]])paint(d[0]*.9,d[1]*.9,DARK);paint(0,0,c);return w;}

 // ---------- Estado visual ----------
 let S;
 function reset(calm){S={calm,parts:[],fly:[],fx:[],nums:[],heat:0,shake:0,flash:[0,0,0,0],press:[0,0,0,0],pet:[0,0,0,0],bossHit:0,gray:0,glitch:0,judge:[null,null,null,null],banner:null,hurt:0,tip:null,seen:{},time:0,win:0,punch:0};}
 reset(false);
 const heat=()=>1.1+S.heat; // base "alta"; solo las armas la suben, con tope algo antes del máximo
 function warpAt(beat,calm){const bar=beat/4;if(bar<5)return 0;const n=Math.floor(bar),k=ease((mod(beat,4)-3)/.8),f=i=>[0,1,-1,.5,-.6,0,-1,.8][mod(i,8)],a=(bar<17?62:bar<30?82:100)*(calm?.25:1);return mix(f(n),f(n+1),k)*a*(n===5?k:1);}
 let WX=0;
 const sh=(l,p)=>{const z=zf(p),k=(1-z)*(1-z);return[(l-2)*62*z+WX*k,28+226*z-Math.abs(WX)*.08*k];};
 const at=(l,p)=>{const a=sh(l+.5,p);return[a[0],a[1],62*zf(p)*.35];};
 function pose(f,beat){const A=RULES.APPROACH;let p=(f.b-beat)/A,lx=f.l,up=0,q=1;const m=f.from;if(m&&beat<m.b1){const u=cl((beat-m.b0)/(m.b1-m.b0));q=u;if(m.up){p=Math.sin(u*Math.PI)*.27;lx=mix(m.l,f.l,ease(u));up=Math.sin(u*Math.PI)*14;}else p=mix(m.p0,p,ease(u));}p=Math.max(-.045,p);const a=at(lx,p);return{x:a[0],y:a[1]-up,r:Math.min(23,a[2]),p,u:q,bounce:!!(m&&m.up&&beat<m.b1)};}
 const spark=(x,y,n,c,v=120,o={})=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,s=v*(.4+Math.random()*.8);S.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(o.up||40),k:1,d:o.d||2.2,c:i%4===0?INK:c,r:o.r||2+Math.random()*3,g:o.g??260});}};
 const tip=(k,s)=>{if(!S.seen[k]){S.seen[k]=1;S.tip={k,s,t:4};}};
 const TIPS={horn:'CON PLACA: VUELVE',jump:'CAMBIA DE CARRIL',split:'VUELVE EN DOS',wall:'AGUANTA TRES'};
 function events(G){
  for(const e of G.events){const f=e.f,h=heat();
   if(e.t==='hit'){const[x,y]=at(e.l,0);S.flash[e.l]=1;S.pet[e.l]=1;S.bossHit=Math.max(S.bossHit,.5);spark(x,y-10,Math.round(4+h*4),e.plate?STEEL:EL[e.l],90+h*35);S.fx.push({t:'ring',x,y:y-10,k:1,c:e.perfect?GOLD:INK,s:e.perfect?1.25:.8});S.shake=Math.max(S.shake,.16*h);S.punch=Math.max(S.punch,.25*h);
    S.judge[e.l]=e.perfect?null:{s:e.err<0?'PRONTO':'TARDE',k:1};S.nums.push({x:x+(Math.random()-.5)*18,y:y-30,s:Math.round(e.d),k:1,c:e.perfect?GOLD:INK,u:e.perfect?2.2:1.6});}
   if(e.t==='kill'){const q=e.by==='hit'?{x:at(e.l,0)[0],y:at(e.l,0)[1]-10,r:21}:pose(f,e.beat),s=q.x+(Math.random()-.5)*20<WX*.2?-1:1;S.fly.push({x:q.x,y:q.y,r:q.r*(f.small?.75:1),type:f.type,vx:s*(230+Math.random()*130),vy:-120-Math.random()*120,rot:0,vr:s*(9+Math.random()*8),k:1,hot:e.by==='hit'?0:1});if(e.by!=='hit')spark(q.x,q.y,Math.round(4+h*3),EL[{fire:0,ice:1,bolt:2,wind:3}[e.by]]||FOE,100);}
   if(e.t==='crack'||e.t==='bounce'&&f){const q=pose(f,e.beat);spark(q.x,q.y-q.r,5,STEEL,110,{r:3});}
   if(e.t==='shot'){S.heat=Math.min(1.25,S.heat+.5);S.shake=Math.max(S.shake,.9);S.glitch=Math.max(S.glitch,.7);S.punch=1;S.bossHit=1;S.pet[e.l]=1.8;S.fx.push({t:e.id,l:e.l,k:1});S.nums.push({x:WX*.55+(S.fxSide=-(S.fxSide||1))*84,y:62,s:12+3*e.targets.length,k:1.3,c:EL[e.l],u:3.4});}
   if(e.t==='arc'){const a=at(e.from,0),q=pose(f,e.beat);S.fx.push({t:'arc',x:a[0],y:a[1]-8,x2:q.x,y2:q.y-q.r*.5,k:1});}
   if(e.t==='burn'){const q=pose(f,e.beat);spark(q.x,q.y,12,EL[0],80,{up:120,g:-120});}
   if(e.t==='crash'){const q=pose(e.other,e.beat);S.fx.push({t:'ring',x:q.x,y:q.y,k:1,c:EL[1],s:1});spark(q.x,q.y,10,EL[1],140);}
   if(e.t==='miss'){const[x,y]=at(e.l,-.03);S.hurt=1;S.shake=Math.max(S.shake,.7);S.glitch=Math.max(S.glitch,.5);S.judge[e.l]={s:'FALLO',k:1,c:FOE};spark(x,y,10,FOE,120);S.fly.push({x,y:y-6,r:21,type:f.type,vx:(Math.random()-.5)*60,vy:60,rot:0,vr:3,k:.55});}
   if(e.t==='end'&&e.why==='won'){S.win=.001;S.shake=1.6;S.glitch=1;for(let i=0;i<70;i++)spark(WX*.55,BY,1,i%2?GOLD:FOE,260,{d:.8,r:5});}
  }
  G.events.length=0;
 }
 function update(G,dt,beat){
  S.time+=dt;S.heat=Math.max(0,S.heat-dt*.2);S.shake=Math.max(0,S.shake-dt*4);S.punch=Math.max(0,S.punch-dt*6);S.glitch=Math.max(0,S.glitch-dt*3.2);S.bossHit=Math.max(0,S.bossHit-dt*4.5);S.hurt=Math.max(0,S.hurt-dt*2.4);if(S.win)S.win+=dt;
  S.gray=mix(S.gray,G&&G.muted&&!G.over?1:0,cl(dt*(G&&G.muted?14:9)));
  for(let l=0;l<4;l++){S.flash[l]=Math.max(0,S.flash[l]-dt*4.5);S.press[l]=Math.max(0,S.press[l]-dt*7);S.pet[l]=Math.max(0,S.pet[l]-dt*5);const j=S.judge[l];if(j&&(j.k-=dt*2.2)<=0)S.judge[l]=null;}
  for(const p of S.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;p.k-=dt*p.d;}S.parts=S.parts.filter(p=>p.k>0).slice(-420);
  // Salen hacia los lados y rebotan una vez en el borde
  for(const f of S.fly){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=520*dt;f.rot+=f.vr*dt;f.k-=dt*.95;const e=W/2-8;if(!f.b&&Math.abs(f.x)>e){f.b=1;f.x=Math.sign(f.x)*e;f.vx*=-.45;f.vy=-90;spark(f.x,f.y,5,FOE,80);}}S.fly=S.fly.filter(f=>f.k>0&&f.y<330);
  for(const f of S.fx)f.k-=dt*({ring:4.5,arc:3.4}[f.t]||1.7);S.fx=S.fx.filter(f=>f.k>0);
  for(const n of S.nums){n.y-=dt*34;n.k-=dt*1.8;}S.nums=S.nums.filter(n=>n.k>0).slice(-14);
  if(S.tip&&(S.tip.t-=dt)<=0)S.tip=null;
  if(G&&!G.over)for(const f of G.foes)if(f.state==='live'&&f.plates>0&&f.b-beat<4&&!S.tip)tip(f.type,TIPS[f.type]);
 }

 // ---------- Escenario ----------
 const walls=new Map();
 function wall(P){let c=walls.get(P.name);if(c)return c;c=document.createElement('canvas');const u=2;c.width=Math.ceil((W+60)*u);c.height=360*u;const x=c.getContext('2d');x.scale(u,u);x.fillStyle=P.bg;x.fillRect(0,0,c.width,c.height);const n=Math.ceil((W+60)/28)+1;for(let j=0;j<17;j++)for(let i=0;i<n;i++){const X=i*28-(j%2)*14,y=j*22,k=(i*5+j*3+((i*j)%4))%9;x.fillStyle=k===0?P.l2:P.l1;x.fillRect(X+1.5,y+1.5,25,19);if(k===0){x.fillStyle=P.ln;x.globalAlpha=.25;x.fillRect(X+1.5,y+1.5,25,3);x.globalAlpha=1;}if(k===4){x.fillStyle=P.bg;x.fillRect(X+6,y+8,12,4);x.fillRect(X+10,y+12,4,4);}}
  // Oscurece arriba y abajo para que la pista destaque
  const q=x.createLinearGradient(0,0,0,360);q.addColorStop(0,'#0008');q.addColorStop(.35,'#0000');q.addColorStop(1,'#0009');x.fillStyle=q;x.fillRect(0,0,c.width,360);walls.set(P.name,c);return c;}
 function torch(x,y,t){const f=Math.floor(t*4)%2,b=1-mod(t,1);g.globalAlpha=.08+b*.07;for(const r of[34,22])rect(x-r,y-r-6,r*2,r*2,EL[0]);g.globalAlpha=1;rect(x-3,y,6,20,'#7a5a3a');rect(x-5,y-2,10,4,'#4d3826');rect(x-8,y-14+f*2,16,12,EL[0]);rect(x-4,y-20+f*4,8,18-f*4,GOLD);}
 function room(P,t){
  g.imageSmoothingEnabled=false;g.drawImage(wall(P),-W/2-30,-30,W+60,360);
  for(let i=0;i<9;i++){const s=(i*53+Math.floor(t)*31)%97,x=(i%2?1:-1)*(105+(s*3)%Math.max(30,W/2-110)),y=24+(s*7)%220;g.globalAlpha=.5;rect(x,y,14+s%26,5,i%3?P.t:DARK);rect(x+7,y+7,8+s%14,4,i%3?P.t:DARK);g.globalAlpha=1;}
  for(const s of[-1,1]){torch(s*Math.min(142,W/2-16),84,t);torch(s*Math.min(162,W/2-14),176,t+.5);if(W>520){torch(s*230,110,t+.25);}}
 }
 function track(P,t){
  for(let l=0;l<4;l++){const v=[];for(let i=0;i<=14;i++)v.push(sh(l,mix(-.052,1,i/14)));for(let i=14;i>=0;i--)v.push(sh(l+1,mix(-.052,1,i/14)));poly(v,l%2?P.l2:P.l1);
   g.globalAlpha=.2;for(let i=-1;i<6;i++){if(mod(i+l+Math.floor(t),2))continue;const A=RULES.APPROACH,p0=cl((i+1-mod(t,1))/A),p1=cl((i+2-mod(t,1))/A);if(p1>p0)poly([sh(l,p0),sh(l+1,p0),sh(l+1,p1),sh(l,p1)],P.ln);}g.globalAlpha=1;
   const f=Math.max(S.flash[l]*.34,S.press[l]*.14);if(f>0){g.globalAlpha=Math.min(.4,f*Math.min(1.5,heat()*.8));poly(v,EL[l]);g.globalAlpha=1;}}
  g.strokeStyle=P.ln;g.lineWidth=1.5;for(let l=0;l<=4;l++){g.beginPath();for(let i=0;i<=14;i++)g.lineTo(...sh(l,mix(-.052,1,i/14)));g.stroke();}
  // Línea de golpe: late con el pulso
  const a=sh(0,0),b=sh(4,0),u=1-mod(t,1);rect(a[0]-5,a[1]-2.5-u,b[0]-a[0]+10,5+u*2,DARK);rect(a[0]-3,a[1]-1-u*.6,b[0]-a[0]+6,2.4+u*1.2,INK);
 }
 function boss(t,hp){const x=sh(2,1)[0],b=1-mod(t,1),ang=1-hp,w=92+b*5+S.bossHit*5,g0=S.bossHit>.7||mod(t,2)<.3||ang>.6&&mod(t,1)<.25;
  // Aura cuadrada que crece cuando está por caer
  g.globalAlpha=.1+ang*.14;for(let i=0;i<3;i++){const r=(58+i*13+b*4)*(1+ang*.15);rect(x-r,BY-r*.72,r*2,r*1.35,'#d6336b');}g.globalAlpha=1;
  img('boss',x,BY-4-S.bossHit*4,w,S.bossHit>.55?'#ff86a6':'#d6336b',{glitch:g0?(mod(t,4)<2?1:-1)*(1+ang*1.5):0,seed:t*4,sx:1+S.bossHit*.05,sy:1-S.bossHit*.07});
  if(ang>.5)for(const s of[-1,1])rect(x+s*19*w/92-3,BY-8-S.bossHit*4,6,6,GOLD);}
 function foe(f,beat,t){const q=pose(f,beat);if(q.p>1.02)return;const r=q.r*(f.small?.78:1),hop=Math.floor(Math.abs(Math.sin((t+f.l*.25)*Math.PI))*3)*r*.09,x=q.x,y=q.y-r*.55-hop,near=cl(1-q.p*3),fade=cl((1.02-q.p)*12);g.globalAlpha=fade*.4;rect(x-r*1.05,q.y+r*.18,r*2.1,r*.26,'#000');g.globalAlpha=fade;
  const sq=q.bounce&&q.u<.22?.68+q.u*1.45:1,h=img(f.type,x,y,r*2.45,FOE,{flat:q.bounce&&q.u<.13,sx:2-sq,sy:sq});
  // Placas: una por golpe extra
  for(let i=0;i<f.plates;i++){const Y=y-h*.34-i*r*.42;rect(x-r*1.18,Y-r*.12,r*2.36,r*.62,DARK);rect(x-r*1.02,Y,r*2.04,r*.38,STEEL);rect(x-r*.85,Y+r*.04,r*.55,r*.13,'#fff');rect(x+r*.75,Y+r*.12,r*.16,r*.16,DARK);}
  if(f.plates&&(f.type==='jump'||f.type==='split')&&f.to!==f.l){const d=f.to>f.l?1:-1,k=mod(t*2,1)<.5?r*.12:0,dirs=f.type==='split'?[-1,1]:[d];for(const s of dirs){for(let i=0;i<3;i++)rect(x+s*(r*1.4+k+i*r*.22)-r*.2,y-r*(.6-i*.2),r*.4,r*(1.2-i*.4),DARK);for(let i=0;i<3;i++)rect(x+s*(r*1.4+k+i*r*.22)-r*.12,y-r*(.46-i*.18),r*.24,r*(.92-i*.36),GOLD);}}
  g.globalAlpha=1;}
 function weapon(l,G,t){const[x,y]=sh(l+.5,-.05),need=RULES.WEAPONS[l].need,ch=G?G.charge[l]:0,full=ch>=need-2,j=S.pet[l],bob=Math.floor(Math.abs(Math.sin((t+l*.25)*Math.PI))*3)*1.1+j*7,Y=y-17-bob;
  rect(x-25,y-6,50,20,DARK);const cw=46/need;for(let i=0;i<need;i++)rect(x-23+i*cw,y-4,cw-1,4,i<ch?EL[l]:'#2a2748');
  text(KEYS[l],x,y+7.5,1.7,S.press[l]>.2?EL[l]:INK,{plain:1});
  if(full&&mod(t,.5)<.25){g.globalAlpha=.4;rect(x-19,Y-17,38,34,EL[l]);g.globalAlpha=1;}
  img('p'+l,x,Y,29+j*5+(full?2:0),EL[l],{sh:ELD[l],sx:1+j*.08,sy:1-j*.05});}

 // ---------- Efectos de armas ----------
 function strip(l0,l1,p0,p1,c){const v=[];for(let i=0;i<=8;i++)v.push(sh(l0,mix(p0,p1,i/8)));for(let i=8;i>=0;i--)v.push(sh(l1,mix(p0,p1,i/8)));poly(v,c);}
 function fxDraw(t,under){for(const e of S.fx){if(under===(e.t==='ring'||e.t==='arc'))continue;const a=1-e.k,k=e.k;
  if(e.t==='ring'){g.globalAlpha=Math.min(1,k*1.4);const r=10+a*34*e.s;g.strokeStyle=e.c;g.lineWidth=5*k*Math.min(1.5,heat());g.strokeRect(e.x-r,e.y-r*.8,r*2,r*1.6);g.globalAlpha=1;}
  else if(e.t==='arc'){for(const[w,c]of[[6,DARK],[3,EL[2]]]){g.strokeStyle=c;g.lineWidth=w*k+1;g.beginPath();g.moveTo(e.x,e.y);for(let i=1;i<7;i++){const q=i/7,j=((i*37+Math.floor(t*24)*13)%17-8)*1.6;g.lineTo(mix(e.x,e.x2,q)+j,mix(e.y,e.y2,q)-Math.sin(q*Math.PI)*16+j*.5);}g.lineTo(e.x2,e.y2);g.stroke();}}
  else if(e.t==='wind'){const p=cl(a*1.35)*.62;g.globalAlpha=cl(k*1.6);for(let i=0;i<5;i++){const q=p-i*.045;if(q<0)continue;for(let l=0;l<4;l+=.5){const o=((l*2+i)%2)*.012;strip(l,l+.5,Math.max(0,q-.018-o),q+.012-o,i%2?ELD[3]:i?EL[3]:INK);}}strip(e.l,e.l+1,0,1,EL[3]);g.globalAlpha=1;}
  else{const c=EL['fire ice bolt'.split(' ').indexOf(e.t)],d=ELD['fire ice bolt'.split(' ').indexOf(e.t)],w=.5*cl(k*2.4);g.globalAlpha=cl(k*2);
   strip(e.l+.5-w*1.12,e.l+.5+w*1.12,-.03,1,DARK);strip(e.l+.5-w,e.l+.5+w,-.03,1,d);strip(e.l+.5-w*.62,e.l+.5+w*.62,-.03,1,c);
   if(e.t==='fire')for(let i=0;i<16;i++){const p=mod(i/16+a*1.3,1),q=sh(e.l+.2+.6*((i*7%10)/10),p),s=13*zf(p)*(1+(i%3)*.4);rect(q[0]-s/2,q[1]-s*1.5,s,s*1.5,i%3?GOLD:c);rect(q[0]-s/4,q[1]-s*2.2,s/2,s*.8,i%2?c:GOLD);}
   if(e.t==='ice')for(let i=0;i<9;i++){const p=i/9,q=sh(e.l+.5,p),s=30*zf(p)*cl(a*8-i*.5);if(s>0){rect(q[0]-s*.5,q[1]-s*.9,s,s*.9,i%2?'#bff4ff':c);rect(q[0]-s*.5,q[1]-s*.9,s*.35,s*.25,'#fff');}}
   if(e.t==='bolt'){g.strokeStyle='#fffbd0';g.beginPath();for(let i=0;i<=12;i++){const q=sh(e.l+.5+(((i*31+Math.floor(t*24)*7)%9)/9-.5)*.7,i/12);g.lineTo(q[0],q[1]);}g.lineWidth=4*k+1.5;g.stroke();}
   g.globalAlpha=1;}
 }}
 function hud(G,beat){
  const w=Math.min(190,W-60),x=-w/2;rect(x-3,6,w+6,11,DARK);rect(x,8.5,w,6,'#3a2036');rect(x,8.5,w*G.boss/G.maxBoss,6,S.bossHit>.6?PINK:FOE);for(let i=1;i<8;i++)rect(x+w*i/8-.5,8.5,1,6,DARK);
  rect(x,18.5,w,1.6,DARK);rect(x,18.5,w*cl(beat/RULES.BEATS),1.6,STEEL);
  const y=318,hw=236,h=G.hp/G.maxHp;rect(-hw/2-3,y-3.5,hw+6,9,DARK);rect(-hw/2,y-1,hw*h,4,S.hurt>.4?FOE:h<.3&&mod(beat,1)<.5?FOE:'#e9e2ff');
  const wide=W>400;if(G.combo>4){const X=wide?-168:-W/2+24,b=S.pet.reduce((a,q)=>Math.max(a,q),0);text(G.combo,X,wide?128:150,(wide?6:3.6)+Math.min(1,b)*.6,GOLD);text('COMBO',X,wide?152:166,wide?2:1.4,INK);const m=RULES.mult(G);if(m>1)text('X'+m,X,wide?168:178,wide?2.2:1.6,EL[2],{box:1});}
  if(S.tip){const X=wide?172:0,Y=wide?128:34;if(wide)img(S.tip.k,X,Y-20,34,FOE);text(S.tip.s,X,Y+(wide?14:0),1.8,INK,{box:1});}
 }
 function begin(t){g.setTransform(dpr,0,0,dpr,0,0);rect(0,0,vw,vh,DARK);const calm=S.calm?.25:1,j=S.shake*heat()*2.2*calm;g.translate(vw/2,(vh-VH*sc)/2);g.scale(sc,sc);g.translate(Math.round(Math.sin(t*91)*j),Math.round(Math.cos(t*73)*j*.7));const z=1+S.punch*.012*heat()*calm;g.translate(0,150);g.scale(z,z);g.translate(0,-150);}
 function finish(){
  if(S.gray>.02){g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='saturation';g.globalAlpha=S.gray*.92;rect(0,0,cv.width,cv.height,'#777');g.globalCompositeOperation='source-over';g.globalAlpha=S.gray*.22;rect(0,0,cv.width,cv.height,DARK);g.restore();}
  if(S.glitch>.08&&!S.calm){g.save();g.setTransform(1,0,0,1,0,0);const n=Math.round(2+S.glitch*4),q=Math.floor(S.time*20);for(let i=0;i<n;i++){const y=((i*197+q*83)%100)/100*cv.height,h=cv.height*(.012+((i*31+q)%5)*.006),dx=(((i*53+q*17)%11)-5)*S.glitch*cv.width*.0045;g.drawImage(cv,0,y,cv.width,h,dx,y,cv.width,h);}g.restore();}
 }
 function game(G,beat){
  const P=FLOOR[G.floor],t=beat;WX=warpAt(beat,S.calm);begin(S.time);room(P,t);if(!S.win||S.win<.5)boss(t,G.boss/G.maxBoss);track(P,t);
  fxDraw(S.time,true); // los disparos van debajo: quien sobrevive se sigue viendo
  const live=G.foes.filter(f=>f.state==='live').sort((a,b)=>b.b-a.b);if(!S.win)for(const f of live)foe(f,beat,t);
  fxDraw(S.time,false);
  for(let l=0;l<4;l++)weapon(l,G,t);
  for(const f of S.fly){g.globalAlpha=cl(f.k*3);img(f.type,f.x,f.y,f.r*2.45,FOE,{rot:f.rot,flat:f.k>.94});g.globalAlpha=1;}
  for(const p of S.parts){g.globalAlpha=cl(p.k*1.6);rect(p.x-p.r/2,p.y-p.r/2,p.r,p.r,p.c);}g.globalAlpha=1;
  for(const n of S.nums){g.globalAlpha=cl(n.k*2);text(n.s,n.x,n.y,n.u*(n.k>.85?1.25:1),n.c);}g.globalAlpha=1;
  for(let l=0;l<4;l++){const j=S.judge[l];if(j){const[x,y]=sh(l+.5,0);g.globalAlpha=cl(j.k*2);text(j.s,x,y+6.5,1.25,j.c||INK,{box:1});g.globalAlpha=1;}}
  hud(G,beat);
  if(beat<0&&!G.over){const n=Math.ceil(-beat),k=1-mod(-beat,1);text(n>3?'LISTO':n,0,170,n>3?6:11-k*0+(1-k)*3,GOLD);}
  if(G.over){const s={won:'¡CAYÓ!',dead:'CAÍSTE',time:'SE ESCAPÓ'}[G.over];text(s,0,150,8,G.over==='won'?GOLD:INK);}
  finish();
 }
 const row=(k,s,x,y,on,c=GOLD)=>{const b=mod(S.time*1.65,1)<.5&&on?1:0;rect(x-9,y-8-b,18,16,on?c:'#3b3766');text(k,x,y-b,2,on?DARK:INK,{plain:1});text(s,x+15,y,1.9,on?INK:STEEL,{al:'l'});};
 function menu(o){const P=FLOOR[o.floor],t=S.time*1.65;WX=0;S.glitch=Math.max(S.glitch,mod(t,8)<.25?.5:0);begin(S.time);room(P,t);g.globalAlpha=.62;rect(-W/2-30,-20,W+60,340,DARK);g.globalAlpha=1;
  const k=Math.min(1,W/300);img('boss',0,48,84+(1-mod(t,1))*4,'#d6336b',{glitch:mod(t,2)<.3?1:0,seed:t*4});text('MAZMORRA',0,102,6*k,INK);text('CORRUPTA',0,137,6.4*k,FOE);
  ['QUEMA','RETRASA','SALTA','BARRE'].forEach((s,l)=>{const x=(l-1.5)*64;img('p'+l,x,177-Math.floor(Math.abs(Math.sin((t+l*.25)*Math.PI))*3)*1.6,28,EL[l],{sh:ELD[l]});rect(x-8,196,16,14,EL[l]);text(KEYS[l],x,203,1.9,DARK,{plain:1});text(s,x,219,1.5,INK);});
  row('J',o.loading?'CARGANDO':'JUGAR',-30,243,1);row('F','FÁCIL: '+(o.easy?'SÍ':'NO'),-120,268,0);row('D','MENOS MOVIMIENTO: '+(o.calm?'SÍ':'NO'),-120,288,0);row('K','VOLUMEN: '+Math.round(o.volume*10),42,268,0);finish();}
 function result(o){const P=FLOOR[o.floor],t=S.time*1.65,a=o.age,won=o.why==='won';WX=0;begin(S.time);room(P,t);g.globalAlpha=.7;rect(-W/2-30,-20,W+60,340,DARK);g.globalAlpha=1;
  if(!won)img('boss',0,42,78+(1-mod(t,1))*3,'#d6336b',{});else for(let l=0;l<4;l++)img('p'+l,(l-1.5)*44,44-Math.floor(Math.abs(Math.sin((t+l*.25)*Math.PI))*4)*3,32,EL[l],{sh:ELD[l]});
  const f=won?0:mix(1,o.left,ease(a/.9)),w=200;rect(-w/2-3,83,w+6,14,DARK);rect(-w/2,86,w,8,'#3a2036');rect(-w/2,86,w*f,8,FOE);
  if(won){text('¡SALA SUPERADA!',0,113,3.6,GOLD);text('PERFECTOS '+o.perfect+'%   COMBO '+o.best,0,133,1.8,INK);}
  else{text(o.missing<=60?'TE FALTARON '+o.missing+' GOLPES':'LE QUITASTE EL '+Math.round((1-o.left)*100)+'%',0,113,3,GOLD);text(o.record?'¡NUEVO RÉCORD!':'TU RÉCORD: '+o.bestPct+'%',0,131,1.8,o.record?EL[3]:STEEL);}
  if(a>.5){const N=FLOOR[o.next],k=ease((a-.5)/.35),y=182;g.save();g.translate(0,y);g.scale(k,k);rect(-112,-32,224,64,DARK);rect(-109,-29,218,58,N.l1);for(let i=0;i<8;i++)rect(-109+i*27.4,-29+(i%2)*22,25.4,20,N.l2);rect(-109,-29,218,3,N.t);img(o.feature,-78,0,38,FOE);text(o.fresh?'¡NUEVO PISO!':'OTRO PISO',-46,-14,1.7,N.t,{al:'l'});text(N.name,-46,3,3.6,INK,{al:'l'});text({horn:'MÁS CORNUDOS',jump:'MÁS SALTONES',split:'MÁS DIVISORES'}[o.feature],-46,19,1.6,INK,{al:'l'});g.restore();}
  row('J',won?'OTRA VEZ':'REVANCHA',-96,240,1);row('K','IR A '+FLOOR[o.next].name,22,240,1,FLOOR[o.next].t);row('D','MENÚ',-96,266,0);if(o.offerEasy)row('F','PROBAR FÁCIL',22,266,0);finish();}
 function pause(){g.setTransform(dpr,0,0,dpr,0,0);g.translate(vw/2,(vh-VH*sc)/2);g.scale(sc,sc);g.globalAlpha=.75;rect(-W/2-30,-30,W+60,360,DARK);g.globalAlpha=1;text('PAUSA',0,110,8,INK);row('J','SEGUIR',-40,165,1);row('D','MENÚ',-40,195,0);}
 const lane=(x)=>{const q=(x-vw/2)/sc;return Math.max(0,Math.min(3,Math.floor(q/62+2)));};
 return{init,reset,events,update,game,menu,result,pause,lane,press:l=>{S.press[l]=1;},get fx(){return S;}};
})();
