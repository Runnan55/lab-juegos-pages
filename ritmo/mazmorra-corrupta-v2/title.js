// La portada: la boca de la mazmorra, los cuatro héroes junto al fuego y el menú. No enseña ni la pista ni al Tragón
const TITLE=(()=>{
 const K=RENDER.kit,L=TOWN.lamp,{rect,spr,pic,text,tw,puff,shadow,mix,cl,ease,mod,R,blend,INK,DARK,FOE,GOLD,LIT}=K,BW=320,BH=180,M=12,X=12,WD=136;
 let last=0,g,S,o={},U=null,hot=[],t=0;const fresh=()=>U={age:0,mx:160,my:90,px:0,hover:null,kb:false,go:0,run:null,sp:{},eye:0,hop:{},drag:false};
 const spot=(id,x,y,w,h)=>hot.push([id,x,y,w,h]),at=(x,y)=>{for(const[id,a,b,w,h]of hot)if(x>=a&&x<a+w&&y>=b&&y<b+h)return id;return null;};
 // ---------- Escena ----------
 const CREW=[['archer',176,160],['mage',204,155],['rogue',268,155],['warrior',296,160]];
 function flame(x,y,k=1){for(let i=0;i<3;i++)for(let h=0;h<(12-i*3)*k;h++){const q=h/((12-i*3)*k),w=(4-i)*Math.pow(1-q,.7),s=Math.sin(h*.7+S.time*9+x)*q*2;rect(x+s-w,y-h,w*2,1,['#cc7434','#f8c070','#fcf4d0'][i]);}}
 function eyes(P){// Algo mira desde dentro y parpadea; sigue al mouse
  const T=mod(S.time,7),open=cl(Math.min((T-1)/.25,(6-T)/.25))*(mod(S.time,3.1)<.12?0:1);if(open<=0)return;const x=236-P*7+(U.mx-236)*.03,y=86+(U.my-90)*.03,h=Math.max(1,R(9*open));for(const s of[-1,1]){const X0=x+s*15-7;for(let i=0;i<h;i++){const w=R(14*Math.sqrt(1-Math.pow((i+.5)/h*2-1,2)));rect(X0+7-w/2,y-h/2+i,w,U.go?1.5:1,i<h/3?'#fce49c':GOLD);}rect(x+s*15-1+(U.mx-236)*.012,y-h/2+1,3,Math.max(1,h-2),'#1c1428');}
  L.light(x-15,y,16,'#ffc860',.6*open);L.light(x+15,y,16,'#ffc860',.6*open);}
 function scene(){const I=K.img,P=(S.calm?0:U.px+Math.sin(S.time*.25)*.12),h=v=>R(v*2)/2,beat=1-mod(t,1),e=ease(U.go/.8);
  if(e>0){const k=1+e*2.4;g.setTransform(2*k,0,0,2*k,2*(mix(236,160,e)-236*k),2*(mix(96,90,e)-96*k));}
  g.drawImage(I.sky,-M-h(P*1.5),0);const f=mod(S.time,9);if(f<.5&&!S.calm)for(let i=0;i<7;i++){g.globalAlpha=1-i/7;rect(20+f*220-i*4,10+f*50-i*.9,3,1,'#fcfcf4');}g.globalAlpha=1;
  g.drawImage(I.hills,-M-h(P*3),30);
  for(let i=0;i<3;i++){const x=mod(i*140+S.time*(3+i),460)-90-h(P*4);g.globalAlpha=.1;rect(x,108+i*6,110,5,'#b8a4d0');rect(x+14,105+i*6,70,3,'#b8a4d0');g.globalAlpha=1;}
  const D=-h(P*7);g.drawImage(I.cover,-M+D,0);
  // La corrupción sale de la boca al compás
  for(let i=0;i<22;i++){const u=mod(t*.2+i*.37,1),x=236+D+Math.sin(i*2.4+t*.3)*(8+i*1.6),y=140-u*(60+i*2);if(u<.9)rect(x,y,u<.5?3:2,u<.5?2:1,i%3?'#58c4c8':'#a84878');}
  g.save();eyes(P);g.restore();
  L.light(236+D,100,58+R(beat*8),'#58c4c8',.75);
  for(const s of[-1,1]){const x=236+s*69+D;flame(x,92);L.light(x,88,34+R(Math.sin(S.time*9+s)*2),'#ffb060',.9);}
  // Los héroes, junto al fuego, marcan el compás
  shadow(236+D*1.4,170,22);CREW.forEach(([id,x,y],i)=>{const q=U.hop[i]||0,X0=x+D*1.3;shadow(X0,y,15);spr(id+(mod(t+i*.23,1)<.5?0:1),X0,y-R(Math.sin(cl(q)*Math.PI)*9),{edge:U.hover==='h'+i?'#fcfcf4':null});spot('h'+i,X0-10,y-26,20,27);});
  spr('fire'+Math.floor(mod(S.time*7,4)),236+D*1.4,170);L.light(236+D*1.4,160,56+R(Math.sin(S.time*8)*2),'#ffb060');if(Math.random()<.1)puff(236+D*1.4,160,1,GOLD,20);
  if(!S.calm)for(let i=0;i<10;i++){const x=mod(i*37+Math.sin(S.time*.4+i)*22+S.time*2,170),y=100+mod(i*31,60)+Math.sin(S.time*.9+i*2)*6,k=.5+.5*Math.sin(S.time*2.4+i*1.7);if(k>.25){rect(x,y,1,1,'#fce49c');L.light(x,y,5,'#e8ff90',k);}}
  if(!U.kb)L.light(U.mx,U.my,30,'#ffd8a0',.45);L.shine('#8c84b4');
  for(const p of S.parts){const r=p.k>.4?p.r:1;rect(p.x,p.y,r,r,p.c);}
  g.globalAlpha=.07;for(let i=0;i<4;i++){const x=mod(i*110-S.time*(5+i),440)-100-P*8;rect(x,152+i*7,130,6,'#c8b8e0');}g.globalAlpha=1;
  g.drawImage(I.front,-M-h(P*11),0);g.setTransform(2,0,0,2,0,0);}
 // Logotipo: cae, y la palabra rota se desarma un instante cada dos compases
 function logo(){const e=ease(U.age/.45),b=S.calm?0:Math.sin(S.time*1.3)*.8,out=ease(U.go/.4)*-170,A=ATLAS.pos.logo1,B=ATLAS.pos.logo2,x=X-1+out,I=K.img.sheet;
  g.drawImage(I,A[0],A[1],A[2],A[3],x,R((mix(-40,12,e)+b)*2)/2,A[2],A[3]);const e2=ease((U.age-.15)/.45),y=35-b,x2=x+mix(-170,0,e2),q=mod(t,8),bad=!S.calm&&(q<.35||U.age<.9&&U.age>.5);
  for(let i=0;i<9;i++){const h=3,s=Math.floor(S.time*18),d=bad?((i*7+s*5)%9-4)*(i%2?1.5:.7):0;if(bad&&Math.abs(d)>2){g.globalAlpha=.8;rect(x2+mod(i*31+s*17,110),y+i*3,18,2,i%2?'#58c4c8':'#a84878');g.globalAlpha=1;}g.drawImage(I,B[0],B[1]+i*h,B[2],h,x2+d,y+i*h,B[2],h);}}
 // ---------- Menú ----------
 function row(id,k,s,y,h,big,extra){const on=U.hover===id,p=U.sp[id]||0,e=ease((U.age-.45-(y-74)/260)/.35),x=X+mix(-170,0,e)+ease(U.go/.4)*-170+R(p*4),c=big?'#b5383c':'#3c3048';rect(x-1,y-1,WD+2,h+3,DARK);rect(x,y+h,WD,1,big?'#6c2434':'#241a34');rect(x,y,WD,h,on?blend(c,'#fcfcf4',big?.14:.18):c);rect(x,y,WD,1,big?'#de6a4a':'#64547c');if(on||big&&mod(t,2)<.25){const z=on?GOLD:'#de6a4a';rect(x-1,y-1,WD+2,1,z);rect(x-1,y+h,WD+2,1,z);rect(x-1,y-1,1,h+2,z);rect(x+WD,y-1,1,h+2,z);}
  const m=y+h/2;rect(x+5,m-5,10,10,DARK);rect(x+6,m-4,8,7,big?'#fce49c':'#84788a');text(k,x+10.5,m,big?'#8c3c50':INK);text(s,x+21,m+.5,big?'#fcfcf4':on?'#fce49c':INK,{al:'l',u:big?2:1});if(extra)extra(x,m,on);spot(id,x-1,y-1,WD+2,h+3);}
 const flag=(s,on)=>(x,m)=>{const w=tw(s)+8;rect(x+WD-w-5,m-5,w,10,DARK);rect(x+WD-w-4,m-4,w-2,8,on?'#548c58':'#64547c');text(s,x+WD-w/2-5,m+.5,'#fcfcf4');};
 function menu(){if(!o.sub){row('2','J',o.loading?'Cargando...':'Jugar',74,22,true,(x,m,on)=>{const b=R(on?Math.abs(Math.sin(t*Math.PI))*3:0);for(let i=0;i<5;i++)rect(x+WD-16+i+b,m-5+i,1,10-i*2,'#fce49c');});row('3','K','Tutorial',102,15,false);row('1','F','Modo',121,15,false,flag(o.easy?'Fácil':'Normal',o.easy));row('0','D','Ajustes',140,15,false);
   if(o.record&&!U.go){text('Récord: '+o.record+'%',X,168,'#fce49c',{al:'l'});}}
  else{text('Ajustes',X+2,80,'#fce49c',{al:'l',u:2});row('3','K','Volumen',92,15,false,(x,m)=>{for(let i=0;i<10;i++){const v=i<R(o.volume*10);rect(x+62+i*7,m-1-i*.4,5,5+i*.4,DARK);rect(x+63+i*7,m-i*.4,3,3+i*.4,v?GOLD:'#64547c');}});spot('vol',X+58,90,80,19);row('0','D','Menos movimiento',111,15,false,flag(o.calm?'Sí':'No',o.calm));row('2','J','Volver',130,15,false);}}
 // Si hubo un rato sin portada (aldea, partida), empieza de nuevo y no se queda a medio salir
 function frame(n){o=n;S=K.S;const now=performance.now();if(now-last>400&&U&&U.go)U=null;last=now;if(!U||!K.ready){if(!K.ready)return;fresh();}const dt=n.dt||0;U.age+=dt;t=S.time*1.65;U.px+=((U.kb?0:cl(U.mx/BW)*2-1)-U.px)*Math.min(1,dt*3);for(const k in U.sp)U.sp[k]+=((U.hover===k?1:0)-U.sp[k])*Math.min(1,dt*16);for(const k in U.hop){U.hop[k]+=dt*3;if(U.hop[k]>1)delete U.hop[k];}
  g=K.g;hot=[];S.gray=0;S.shake=0;g.setTransform(2,0,0,2,0,0);g.globalAlpha=1;rect(0,0,BW,BH,'#302430');scene();const H=hot;hot=[];logo();menu();
  hot.reverse();hot.push(...H);
  if(U.go){U.go+=dt;const r=200*(1-ease((U.go-.35)/.45));if(r<200)for(let y=0;y<BH;y++){const d=Math.abs(y-90),w=d<r?Math.sqrt(r*r-d*d):0;if(w<160){rect(0,y,Math.max(1,160-w),1,DARK);rect(160+w,y,Math.max(1,160-w),1,DARK);}}
   if(U.go>.85&&U.run&&!n.loading){const f=U.run;U.run=null;f();}}
  K.finish();
  // Si la carga falla, la portada vuelve
  if(U.go>1.2&&!U.run&&!n.loading)fresh();}
 // Jugar y Tutorial esperan al paseo; el resto pasa directo. Devuelve si main debe hacerlo ya
 function press(l,sub){if(!U||U.go)return false;const fx=o.hooks&&o.hooks.fx();U.kb=true;if(sub||l<2){if(fx&&fx.ui)try{fx.ui();}catch(e){}return true;}U.go=.001;o.hooks.wake();U.run=()=>{o.hooks.go(l);};return false;}
 function point(k,px,py,sub){if(!U)return'';const[x,y]=K.at(px,py);U.mx=x;U.my=y;U.kb=false;if(k==='up'){U.drag=false;return'';}if(k==='down'||!U.drag)U.hover=U.go?null:at(x,y);const h=U.hover,vol=()=>o.hooks.vol(cl(R((x-X-60)/7)/10));
  if(k==='down'&&h){if(h==='vol'){U.drag=true;vol();}else if(h[0]==='h')U.hop[h[1]]=0;else{const l=+h;if(press(l,sub))o.hooks.go(l);U.kb=false;}}else if(U.drag)vol();return h?'pointer':'';}
 function pose(n,mouse,go,secs){fresh();if(mouse){[U.mx,U.my]=mouse.split(',').map(Number);}for(let i=0;i<secs*60;i++){RENDER.update(null,1/60,0);frame({...n,dt:1/60});if(mouse)U.hover=at(U.mx,U.my);}if(go){U.go=go;frame({...n,dt:0});}}
 return{frame,press,point,pose,get state(){return U;},hot:()=>hot,back(){fresh();}};
})();
