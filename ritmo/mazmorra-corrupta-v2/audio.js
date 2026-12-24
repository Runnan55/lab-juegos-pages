// Sonido: la canción manda el reloj. Los efectos son de 8 bits hechos por código
const AUDIO=(()=>{
 const songs={},data=k=>k<0?SONG_B64:SONG_ROOMS[k]; // -1 = jefe; 0, 1 y 2 = salas
 let ac,song,src,filter,musicGain,sfx,master,t0=0,noise,est=null,lead0=0;const LEAD=4;
 // judge: ms que suele adelantarse o atrasarse el jugador (o su equipo). Solo corrige el juicio, no mueve la imagen
 const state={judge:0,volume:.8};
 function load(k){return songs[k]=songs[k]||(()=>{const s=atob(data(k)),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return ac.decodeAudioData(b.buffer).then(x=>{const c=x.getChannelData(0);let i=0;while(i<c.length&&Math.abs(c[i])<.02)i++;return{x,lead0:i<x.sampleRate?i/x.sampleRate:.1};});})();}
 function init(k=-1){
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
   master=ac.createGain();const lim=ac.createDynamicsCompressor();lim.threshold.value=-6;lim.knee.value=3;lim.ratio.value=12;lim.attack.value=.002;lim.release.value=.12;master.connect(lim);lim.connect(ac.destination);
   filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=20000;musicGain=ac.createGain();musicGain.gain.value=.8;filter.connect(musicGain);musicGain.connect(master);style(state.song);
   sfx=ac.createGain();sfx.gain.value=.55;sfx.connect(master);
   noise=ac.createBuffer(1,ac.sampleRate*.4,ac.sampleRate);const d=noise.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){if(i%6===0)v=Math.random()*2-1;d[i]=v;}
  }
  master.gain.value=state.volume;
  // La siguiente sala se prepara de fondo para que el paso no se corte
  return Promise.all([ac.resume(),load(k).then(q=>{song=q.x;lead0=q.lead0;if(k>=0)load(k<SONG_ROOMS.length-1?k+1:-1);})]);
 }
 // Sonidos del Escenario: la misma canción y el mismo compás, con otro color
 let chain=[];
 function style(name){state.song=name||'plain';if(!ac)return;musicGain.disconnect();chain.forEach(n=>n.disconnect());chain=[];const add=n=>(chain.push(n),n);
  if(name==='radio'){const a=add(ac.createBiquadFilter()),b=add(ac.createBiquadFilter()),v=add(ac.createGain());a.type='highpass';a.frequency.value=420;b.type='lowpass';b.frequency.value=2900;v.gain.value=1.5;musicGain.connect(a);a.connect(b);b.connect(v);v.connect(master);return;}
  musicGain.connect(master);if(name==='cave'){const d=add(ac.createDelay(1)),f=add(ac.createBiquadFilter()),v=add(ac.createGain());d.delayTime.value=30/RULES.BPM;f.type='lowpass';f.frequency.value=1700;v.gain.value=.38;musicGain.connect(d);d.connect(f);f.connect(v);v.connect(master);v.connect(d);}}
 // around: el tutorial no tiene final fijo; repite 16 compases justos y el reloj sigue contando
 function play(around=false){stop();src=ac.createBufferSource();src.buffer=song;if(around){src.loop=true;src.loopStart=lead0+(LEAD+16)*60/RULES.BPM;src.loopEnd=src.loopStart+64*60/RULES.BPM;}src.connect(filter);t0=ac.currentTime+.12;src.start(t0,lead0);filter.frequency.cancelScheduledValues(0);filter.frequency.value=20000;musicGain.gain.cancelScheduledValues(0);musicGain.gain.value=.8;est=null;}
 // Entre salas la música no para: cuatro compases en bucle, apagados como si sonaran tras la puerta
 function loop(){stop();src=ac.createBufferSource();src.buffer=song;src.loop=true;src.loopStart=lead0+(LEAD+64)*60/RULES.BPM;src.loopEnd=src.loopStart+16*60/RULES.BPM;src.connect(filter);filter.frequency.cancelScheduledValues(0);filter.frequency.value=650;musicGain.gain.cancelScheduledValues(0);musicGain.gain.setValueAtTime(.0001,ac.currentTime);musicGain.gain.linearRampToValueAtTime(.6,ac.currentTime+.4);src.start(0,src.loopStart);}
 function stop(){if(src){try{src.stop();}catch(e){}src=null;}}
 // Tiempo real en beats, suavizado para que imagen y música no se separen
 function beat(dt){const real=((ac.currentTime-t0-(ac.outputLatency||ac.baseLatency||0))*RULES.BPM/60)-LEAD,adv=dt*RULES.BPM/60;est=est===null||Math.abs(real-est)>.2?real:est+adv+(real-est-adv)*.08;return est;}
 const now=()=>((ac.currentTime-t0-(ac.outputLatency||ac.baseLatency||0)-state.judge/1000)*RULES.BPM/60)-LEAD;
 // Aprende poco a poco el retraso de cada persona con sus aciertos
 const learn=ms=>{state.judge=Math.max(-90,Math.min(90,state.judge+ms*.06));};
 function tone(f,d,v=.2,f2=f,type='square',at=0){const t=ac.currentTime+at,o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a);a.connect(sfx);o.start(t);o.stop(t+d+.02);}
 function burst(d,v,f=1200,type='bandpass',at=0){const t=ac.currentTime+at,s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;b.type=type;b.frequency.value=f;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(a);a.connect(sfx);s.start(t);s.stop(t+d);}
 // Fallar apaga la música hasta el siguiente acierto
 function mute(on){if(!ac)return;const t=ac.currentTime;filter.frequency.cancelScheduledValues(t);filter.frequency.setTargetAtTime(on?260:20000,t,on?.03:.06);musicGain.gain.cancelScheduledValues(t);musicGain.gain.setTargetAtTime(on?.5:.8,t,.04);}
 const fx={
  hit(e){burst(.05,.5,e.perfect?3200:2000);tone(e.plate?520:230,.07,.16,e.plate?390:90);if(e.plate)tone(1900,.09,.09,1500,'triangle');},
  shot(e){const H={archer(){tone(900,.12,.14,300,'triangle');burst(.3,.7,900,'lowpass');tone(160,.3,.18,50,'sawtooth');},bard(){[523,659,784,1047].forEach((f,i)=>tone(f,.18,.12,f,'triangle',i*.05));},mage(){tone(1500,.12,.12,300);burst(.45,.9,600,'lowpass',.06);tone(90,.4,.24,35,'sine',.06);},necro(){[220,208,165].forEach((f,i)=>tone(f,.3,.14,f*.5,'sawtooth',i*.06));burst(.4,.3,500);},rogue(){for(let i=0;i<4;i++){burst(.05,.5,4200,'bandpass',i*.05);tone(1500+i*200,.05,.1,900,'triangle',i*.05);}},bomber(){tone(300,.5,.12,900,'triangle');},warrior(){burst(.4,.9,1500);tone(300,.3,.12,900,'triangle');},paladin(){[392,523,659,1047].forEach((f,i)=>tone(f,.4,.09,f,'sine',i*.03));burst(.3,.25,5200);}};if(H[e.id])return H[e.id]();({fire(){burst(.4,.8,700,'lowpass');tone(160,.35,.22,50,'sawtooth');},ice(){[1400,1750,2100].forEach((f,i)=>tone(f,.16,.1,f*.8,'square',i*.04));burst(.2,.3,5000);},bolt(){tone(1800,.22,.18,90,'sawtooth');burst(.15,.6,3000);},wind(){burst(.4,.9,1500);tone(300,.3,.12,900,'triangle');}})[e.id]();},
  tail(e){tone(e.perfect?660:520,.1,.16,e.perfect?1320:880);burst(.07,.5,e.perfect?3200:1800);},blast(){burst(.45,.9,700,'lowpass');tone(150,.35,.28,40,'sine');burst(.12,.5,2600);},
  boom(){burst(.6,1,500,'lowpass');tone(110,.5,.3,30,'sine');burst(.2,.5,2200);},block(){tone(1300,.12,.16,900,'triangle');burst(.12,.5,3000);},perk(e){if(e.id==='streak')[659,880,1175].forEach((f,i)=>tone(f,.14,.12,f,'square',i*.05));if(e.id==='bowl'){tone(330,.09,.2,140,'triangle');burst(.1,.5,1800);}if(e.id==='echo')tone(880,.12,.07,1175,'triangle',.05);if(e.id==='spikes'){burst(.25,.7,3400);tone(240,.2,.2,90,'sawtooth');}},step(){[196,247].forEach((f,i)=>tone(f,.09,.16,f,'square',i*.14));},heal(){[523,659,784,1047].forEach((f,i)=>tone(f,.25,.1,f,'triangle',i*.08));},card(){tone(520,.05,.1,700);},no(){tone(150,.12,.14,110);},cash(){tone(988,.06,.1);tone(1319,.16,.1,1319,'square',.06);},tick(){tone(1100,.025,.035,1300);},hammer(i=0){burst(.06,.8,1500);tone(210+i*24,.08,.2,120,'triangle');tone(1650,.05,.06,1300,'triangle');},clink(i=0){tone(988*Math.pow(1.06,i),.07,.08,988*Math.pow(1.06,i),'square');},blip(e=0){[0,.07].forEach((a,i)=>tone(300+e*55+i*80,.06,.1,360+e*55+i*80,'square',a));},bell(){[784,1175,1568].forEach((f,i)=>tone(f,1.2-i*.25,.12,f*.995,'sine',i*.01));},meow(){tone(620,.12,.12,900,'triangle');tone(880,.22,.12,480,'triangle',.11);},flap(){for(let i=0;i<5;i++)burst(.03,.25,2200,'bandpass',i*.07);},cook(){burst(.5,.3,900,'lowpass');[330,392,494].forEach((f,i)=>tone(f,.16,.1,f*1.3,'sine',i*.1));},page(){burst(.09,.3,3600);},stamp(){burst(.09,.9,420,'lowpass');tone(120,.12,.25,60,'triangle');},crash2(){burst(.35,.8,700,'lowpass');tone(110,.3,.24,45,'triangle');},build(){[0,.16,.32].forEach(a=>{burst(.07,.7,900,'bandpass',a);tone(190,.07,.16,120,'triangle',a);});[392,523,659,784].forEach((f,i)=>tone(f,.25,.12,f,'square',.5+i*.08));},pick(e){[392,523,659,880].slice(0,2+e.rar).forEach((f,i)=>tone(f,.22,.14,f,'square',i*.07));burst(.2,.4,2600);},
  lesson(e){(e.ok?[523,659,784]:[330,294]).forEach((f,i)=>tone(f,.16,.12,f,'triangle',i*.07));},miss(){tone(140,.28,.3,45,'sawtooth');burst(.18,.5,400,'lowpass');},empty(){tone(110,.04,.07,90);},crash(){burst(.2,.7,900);},
  // Tragón: giro, parada de cada rodillo (sube de tono), ataque, traba y moneda
  spin(){for(let i=0;i<14;i++)burst(.02,.22,2600,'bandpass',i*.085);tone(90,.5,.12,220,'sawtooth');},
  reel(e){const f=[196,247,330][e.i];tone(f,.13,.2,f);burst(.06,.6,900);if(e.i===2){if(e.sp.jam)return;if(e.sp.attack==='coin')[659,784,988,1319].forEach((q,i)=>tone(q,.12,.12,q,'square',.08+i*.06));else{tone(98,.55,.26,49,'sawtooth',.06);tone(104,.55,.18,52,'square',.06);}}},
  jam(){tone(1200,.3,.2,120,'sawtooth');burst(.25,.9,2400);[523,784,1047].forEach((f,i)=>tone(f,.14,.13,f,'square',.05+i*.05));},
  coin(){tone(988,.05,.09);tone(1319,.12,.09,1319,'square',.05);},
  won(){[262,330,392,523,659,784].forEach((f,i)=>tone(f,.3,.16,f,'square',i*.09));},lost(){[392,330,262,196].forEach((f,i)=>tone(f,.28,.15,f*.97,'square',i*.13));},ui(){tone(660,.06,.12,880);}
 };
 return{init,style,play,loop,stop,beat,now,learn,mute,fx,state,suspend:()=>ac&&ac.suspend(),resume:()=>ac.resume(),get info(){return{lead0,duration:song&&song.duration,latency:ac&&(ac.outputLatency||ac.baseLatency)};},reset:()=>{est=null;},fade:()=>{if(ac)musicGain.gain.setTargetAtTime(0,ac.currentTime,.5);}};
})();
