// ---- sound: firing-pulse engine loops, electric motor, turbo, road, wind and impacts ----
let au,A=null,gear=1,rpm=900,wasAir=false,fallV=0,soundOn=true,mph=false,shiftT=0,spool=0,lastGas=0,clunkT=0,lastC=[0,0,0,0];
// fires per revolution, exhaust resonances (Hz), ring decay, grit, cylinder-to-cylinder unevenness
// one engine per vehicle. n: firings per rev. idle/red: rpm. res: exhaust resonances (Hz). dec: ring time. grit: rasp.
// amp/off: loudness and timing of each firing (crossplane V8s are uneven). pipe: exhaust length in ms.
const V8={n:4,amp:[1,.55,.9,.7,1,.5,.8,.75],off:[0,.14,-.05,.1,0,-.12,.08,0]},I4={n:2,amp:[1,.93,.97,.9]},THUMP={n:.5,amp:[1,.94],pops:1},TWO={n:1,amp:[1,.9,.97,.86],two:1};
const ENGINES={cyber:null,
tacoma:{...V8,idle:800,red:6800,res:[85,180,520],dec:.015,grit:.35,pipe:6.5,vol:1},
trophy:{...V8,idle:950,red:7400,res:[62,135,420],dec:.019,grit:.5,pipe:8,vol:1.2,pops:1},
jp:{...I4,idle:750,red:6300,res:[120,290,640],dec:.01,grit:.14,pipe:5,vol:.7},
js:{...I4,idle:750,red:6300,res:[108,265,600],dec:.011,grit:.18,pipe:5.6,vol:.75},
rzr:{n:1,amp:[1,.72],idle:1250,red:8500,res:[100,260,900],dec:.011,grit:.38,pipe:4,vol:.9,turbo:{f:2400,v:.035}},
quad:{...TWO,idle:1200,red:7200,res:[170,520,1350],dec:.009,grit:.65,pipe:3.6,vol:1},
griz:{...THUMP,idle:1400,red:7600,res:[78,190,480],dec:.02,grit:.3,pipe:5,vol:.85},
yz:{...THUMP,idle:1900,red:11500,res:[105,340,1100],dec:.012,grit:.65,pipe:2.8,vol:1.15},
crf:{...THUMP,idle:2100,red:13500,res:[135,430,1350],dec:.01,grit:.6,pipe:2.3,vol:1.05},
dt:{...TWO,idle:1400,red:9000,res:[260,780,1700],dec:.006,grit:.5,pipe:2.2,vol:.75},
mtx:{...TWO,idle:1500,red:9800,res:[320,950,2300],dec:.005,grit:.65,pipe:1.8,vol:.75},
yaris:{n:1.5,amp:[1,.8,.92],idle:1100,red:7500,res:[105,340,1050],dec:.008,grit:.55,pipe:3.4,vol:1,pops:2,turbo:{f:2100,v:.04}},
evo:{...I4,idle:1000,red:7600,res:[92,300,880],dec:.009,grit:.55,pipe:4.2,vol:1,pops:2,turbo:{f:1600,v:.05,flutter:1}}};
function engineType(){return GARAGE[VEH.i][10]||VEH.kind}
const loops={};
function engineLoop(type,base){const key=type+base;if(loops[key])return loops[key];const E=ENGINES[type],sr=au.sampleRate,f=base/60*E.n,pat=E.amp.length,count=Math.max(1,Math.round(f*1.6/pat))*pat,N=Math.round(count/f*sr),b=au.createBuffer(1,N,sr),d=b.getChannelData(0);
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647*2-1,len=Math.round(E.dec*sr*5);
for(let i=0;i<count;i++){const at=Math.round((i+(E.off?E.off[i%pat]:0)+rnd()*.03)/f*sr),amp=E.amp[i%pat]*(1+rnd()*.09),ph=rnd();
for(let s=0;s<len;s++){const u=s/sr,env=Math.exp(-u/E.dec)*Math.min(1,s/12);
d[(at+s+N)%N]+=amp*env*(Math.sin(6.283*E.res[0]*u)+.6*Math.sin(6.283*E.res[1]*u+ph)+.3*Math.sin(6.283*E.res[2]*u)+rnd()*E.grit*Math.exp(-u/(E.dec*.4)))}}
// exhaust pipe echo
const lag=Math.round(E.pipe*sr/1000),dry=d.slice();for(let i=0;i<N;i++)d[i]=dry[i]-.45*dry[(i-lag+N)%N]+.25*dry[(i-2*lag+2*N)%N];
let peak=0,mean=0;for(const v of d)mean+=v/N;for(let i=0;i<N;i++){d[i]-=mean;peak=Math.max(peak,Math.abs(d[i]))}for(let i=0;i<N;i++)d[i]/=peak*1.1;return loops[key]=b}
function noiseBuf(sec,fill){const b=au.createBuffer(1,au.sampleRate*sec|0,au.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=fill(i,d.length);return b}
const Gn=(v,to)=>{const g=au.createGain();g.gain.value=v;if(to)g.connect(to);return g},Fi=(type,f,q,to)=>{const b=au.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;if(to)b.connect(to);return b};
function looper(buffer,to,rate=1){const s=au.createBufferSource();s.buffer=buffer;s.loop=true;s.playbackRate.value=rate;s.connect(to);s.start();return s}
function sound(){if(au){au.resume();return}au=new AudioContext();const comp=au.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;comp.connect(au.destination);const out=Gn(.9,comp);
// short outdoor slap-back so things do not sound dry
const verb=au.createConvolver();verb.buffer=noiseBuf(.7,(i,n)=>(Math.random()*2-1)*Math.pow(1-i/n,3.5));const wet=Gn(.1,out);verb.connect(wet);const send=Gn(1,verb);
const eng=Gn(0,out);eng.connect(send);const tone=Fi('lowpass',1500,.8,eng),body=Fi('peaking',140,1,tone);body.gain.value=6;
const drive=au.createWaveShaper(),curve=new Float32Array(512);for(let i=0;i<512;i++)curve[i]=Math.tanh((i/255.5-1)*2.2);drive.curve=curve;drive.connect(body);const pre=Gn(1,drive);
const white=noiseBuf(2,()=>Math.random()*2-1),grit=noiseBuf(3,()=>Math.random()<.004?(Math.random()*2-1):(Math.random()*2-1)*.06);
const layer=(buffer,type,f,q)=>{const g=Gn(0,out),fl=Fi(type,f,q,g);looper(buffer,fl);return{g,f:fl}};
const osc=(type,dest)=>{const g=Gn(0,dest),o=au.createOscillator();o.type=type;o.connect(g);o.start();return{o,g}};
A={out,send,eng,tone,pre,white,type:null,loops:[],road:layer(grit,'lowpass',900,.7),skid:layer(white,'bandpass',900,2.5),wind:layer(white,'lowpass',500,.5),induct:layer(white,'bandpass',1800,1),
whistle:osc('sine',out),m1:osc('sine',out),m2:osc('triangle',out),m3:osc('sine',out)}}
function loadEngine(type){for(const l of A.loops){l.s.stop();l.g.disconnect()}A.loops=[];A.type=type;const E=ENGINES[type];if(!E)return;
for(const base of [E.idle*1.3,Math.sqrt(E.idle*E.red)*1.15,E.red*.85].map(Math.round)){const g=Gn(0,A.pre);A.loops.push({g,base,s:looper(engineLoop(type,base),g)})}}
function burst(vol,type,f,q,dur,delay=0){if(!A||!soundOn)return;const n=au.currentTime+delay,s=au.createBufferSource(),g=au.createGain(),b=Fi(type,f,q,g);s.buffer=A.white;s.connect(b);g.gain.setValueAtTime(vol,n);g.gain.exponentialRampToValueAtTime(.001,n+dur);g.connect(A.out);g.connect(A.send);s.start(n,Math.random());s.stop(n+dur+.05)}
function ring(vol,freq,end,dur,type='sine'){if(!A||!soundOn)return;const n=au.currentTime,o=au.createOscillator(),g=au.createGain();o.type=type;o.frequency.setValueAtTime(freq,n);o.frequency.exponentialRampToValueAtTime(end,n+dur);g.gain.setValueAtTime(vol,n);g.gain.exponentialRampToValueAtTime(.001,n+dur);o.connect(g);g.connect(A.out);g.connect(A.send);o.start(n);o.stop(n+dur)}
// landing: tyre thud, suspension clunk, chassis rattle
function thump(v){const k=Math.min(1,v/10);ring(.8*k,95,32,.32);burst(.7*k,'lowpass',320,.7,.28);burst(.25*k,'bandpass',2300,3,.09,.02);burst(.18*k,'bandpass',1500,4,.12,.07)}
// crash: crunching sheet metal and falling bits
function crunch(v){const k=Math.min(1,v/18);ring(.6*k,130,40,.25);burst(.8*k,'lowpass',2600,.6,.3);for(let i=0;i<5;i++){ring(.1*k,380+Math.random()*1900,300+Math.random()*900,.12+Math.random()*.3,'triangle');burst(.3*k,'bandpass',1200+Math.random()*5000,6,.07,.04+Math.random()*.45)}}
const LO=[0,40,75,120,170];
function audioStep(dt){const sp=Math.hypot(t.v[0],t.v[2]),kmh=sp*3.6,gas=K.KeyW?1:PAD.gas,type=engineType(),ev=type==='cyber';
if(t.air){fallV=t.v[1];wasAir=true}else if(wasAir){if(fallV<-2.5)thump(-fallV);wasAir=false}
if(ev){gear='D';rpm+=(Math.min(8200,kmh*38+gas*300)-rpm)*Math.min(1,dt*6)}else{if(typeof gear!=='number')gear=1;const was=gear;
if(gear<5&&kmh>LO[gear]+8+(gear<2?5:0)&&!t.air)gear++;else if(gear>1&&kmh<LO[gear-1]-4)gear--;if(gear>was&&gas)shiftT=.13;
const lo=LO[gear-1],hi=LO[gear]||245;let want=1500+Math.max(0,(kmh-lo*.6)/(hi+8-lo*.6))*6000;
if(t.rev)want=2500+t.rev*5200;else if(t.air&&gas)want=7700;else if(kmh<8)want=950+gas*2600;else if(!gas)want*=.93;rpm+=(Math.min(8200,want)-rpm)*Math.min(1,dt*(gas?10:5))}
if(!A)return;if(A.type!==type)loadEngine(type);
const n=au.currentTime,on=soundOn&&!window.loading&&!window.paused?1:0,E=ENGINES[type],load=Math.max(gas,t.rev?1:0),set=(p,v,s=.05)=>p.setTargetAtTime(v,n,s);
shiftT-=dt;const small=E&&E.n<=1?.85:1;
if(E){
// dashboard revs (950-8200) mapped onto this engine's real rev range
const r=E.idle+Math.max(0,Math.min(1,(rpm-950)/7250))*(E.red-E.idle),B=A.loops.map(l=>l.base),k=r<B[1]?0:1,x=Math.max(0,Math.min(1,(r-B[k])/(B[k+1]-B[k])));
A.loops.forEach((l,i)=>{set(l.s.playbackRate,r/l.base*(shiftT>0?.92:1),.025);set(l.g.gain,i===k?Math.cos(x*1.571):i===k+1?Math.sin(x*1.571):0)});
let v=on*E.vol*(shiftT>0?.07:.13+load*.22);
if(load&&rpm>8100)v*=(n*24|0)%2?.3:1;            // rev limiter
if(E.two&&load<.2&&rpm>1800)v*=.35+Math.random()*.8; // two-stroke ring-ding on a closed throttle
set(A.pre.gain,.45+load*.9);set(A.tone.frequency,(E.two?1800:600)+r*(.1+load*(E.n<1?.5:.4)),.04);set(A.eng.gain,v,.02)}else set(A.eng.gain,0);
// induction roar, turbo whistle and dump valve, exhaust pops
set(A.induct.g.gain,E?on*load*rpm/8200*.035:0);set(A.induct.f.frequency,800+rpm*.3);
const T=E&&E.turbo;spool+=((T?load*rpm/8200:0)-spool)*Math.min(1,dt*(load?2.2:7));set(A.whistle.o.frequency,(T?T.f:1600)+spool*(T?T.f*2.6:0),.08);set(A.whistle.g.gain,T?on*spool*spool*T.v:0,.08);
if(on&&E&&lastGas>.5&&gas<.2){if(T&&rpm>3500){if(T.flutter)for(let i=0;i<7;i++)burst(.2*(1-i/9),'bandpass',2100,2,.035,i*.055);else burst(.22,'bandpass',2600,1.2,.32)}
if(E.pops&&rpm>4200)for(let i=0;i<(2+Math.random()*4)*E.pops;i++)burst((.2+Math.random()*.2)*E.pops,'lowpass',700+Math.random()*1100,1,.05,.06+Math.random()*.6)}lastGas=gas;
const f=90+sp*34;set(A.m1.o.frequency,f);set(A.m2.o.frequency,f*2.52);set(A.m3.o.frequency,3800+sp*95);
set(A.m1.g.gain,ev?on*(.015+load*.045+Math.min(.04,sp/900)):0);set(A.m2.g.gain,ev?on*(.004+load*.022)*Math.min(1,sp/8):0);set(A.m3.g.gain,ev?on*load*.006:0);
// road, skid, wind
const ground_=t.air?0:1,side=Math.abs(Q3.dot(t.v,axes(t.q)[0]));
set(A.road.g.gain,on*ground_*Math.min(.3,sp/90));set(A.road.f.frequency,350+sp*55);
set(A.skid.g.gain,on*ground_*Math.min(.22,Math.max(0,side-2.5)/16+(K.Space&&kmh>15?.14:0)+(gas&&kmh<20?.05:0)));set(A.skid.f.frequency,550+side*55);
set(A.wind.g.gain,on*Math.min(.3,sp*sp/9000+(t.air?sp/400:0)));set(A.wind.f.frequency,250+sp*22);
clunkT-=dt;let jolt=0;t.w.forEach((w,i)=>{jolt=Math.max(jolt,w.c-lastC[i]);lastC[i]=w.c});if(on&&!t.air&&jolt>.09&&clunkT<0){clunkT=.14;burst(Math.min(.35,jolt*1.6),'lowpass',420,.8,.11);burst(.08,'bandpass',1900,5,.05)}}
