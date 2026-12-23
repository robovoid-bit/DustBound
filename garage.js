// ---- garage ----

const built={};

const TM={};for(const n in TROPHY)TM[n]=TROPHY[n].map(m=>{const q=makeMesh(Array.from(new Int16Array(bytes(m.v)),x=>x/1000),new Uint32Array(bytes(m.i)),m.c);if(m.a)q.a=buf(new Uint8Array(bytes(m.a)));q.c0=m.c;q.k=m.k;return q});
const TRUCK={...mesh};
// [name, kind, half track, half wheelbase, wheel radius, power, top km/h, spring, inertia scale, engine pitch]
const GARAGE=[
['Tacoma Baja','tacoma',1.23,1.79,.5,1,235,12.3,1,1],['Trophy Truck','trophy',1.15,1.85,.49,1.15,240,10.5,1.1,.9],
['Cyber Truck','car',.842,1.8,.47,1.05,200,13,1.3,.7,'cyber',[.4,.75,.5]],['Jimny SUV','car',.701,1.15,.36,.75,145,12,.8,1.1,'jp',[.33,.75,0]],['Jimny Pickup','car',.716,1.2,.37,.75,145,12,.9,1.1,'js',[.33,.75,.1]],
['Polaris RZR Turbo S','utv',.848,1.2,.44,1.15,170,11,.6,1.3,'rzr',[.35,.75,-.1]],
['Suzuki Quadzilla 500','atv',.484,.68,.31,1.2,135,14,.35,1.25,'quad',[0,1.15,.05],[.0,-.05,0]],['Yamaha Grizzly','quad4',.49,.66,.31,.85,100,12,.5,.9,'griz',[0,1.3,.05],[0,.14,0]],
['Yamaha YZ450F','bike',.2,.76,.39,1.25,155,13,.25,.85,'yz',[0,1.25,.05],[0,.05,0]],['Honda CRF250','bike',.2,.75,.36,.95,130,13,.23,1.1,'crf',[0,1.25,.05],[0,0,0]],
['Yamaha DT125','bike2',.2,.7,.36,.75,110,13,.21,1.9,'dt',[0,1.15,0],[0,-.12,0]],['Honda MTX125','bike2',.2,.68,.33,.7,105,13,.2,2,'mtx',[0,1.15,0],[0,-.08,0]]];

GARAGE.push(['Toyota GR Yaris Rally','rally',.861,1.33,.376,1.1,200,13,.8,1.35,'yaris',[.35,.7,-.1]],['Mitsubishi Evo Rally','rally',.75,1.35,.371,1.05,205,13,.85,1.2,'evo',[.35,.7,0]]);

const RIG={"jp":{"hubs":[[0.7505,0.0030000000000000027,1.1425],[-0.721,0.0030000000000000027,1.1425],[0.7196175,0.0030000000000000027,-1.178],[-0.721,0.0030000000000000027,-1.178]],"hw":0.728,"ax":1.16,"r":0.371,"y":0.003},"js":{"hubs":[[0.6865,0.0005000000000000004,1.1809539999999996],[-0.681,0.0005000000000000004,1.181],[0.7424999999999999,0.0005000000000000004,-1.196],[-0.7344999999999999,0.0005000000000000004,-1.196]],"hw":0.711,"ax":1.188,"r":0.379,"y":0.001},"rzr":{"hubs":[[0.7949999999999999,-0.005330499999999988,1.1766695],[-0.7946979999999998,-0.005301999999999973,1.176698],[0.8034999999999999,-0.005499999999999977,-1.135],[-0.8053885,-0.005499999999999977,-1.135]],"hw":0.8,"ax":1.156,"r":0.439,"y":-0.005},"quad":{"hubs":[[0.499,-0.029534999999999964,0.681535],[-0.4985,-0.026999999999999996,0.7044999999999999],[0.532,-0.025577500000000114,-0.6704225000000001],[-0.5065,-0.025499999999999995,-0.6465000000000001]],"hw":0.509,"ax":0.676,"r":0.313,"y":-0.027},"griz":{"hubs":[[0.4553775,0.13737750000000004,0.6174999999999999],[-0.49849999999999994,0.1375,0.6175000000000002],[0.45518000000000025,0.15081999999999995,-0.6273299999999998],[-0.49849999999999994,0.15099999999999997,-0.6271999999999998]],"hw":0.477,"ax":0.622,"r":0.332,"y":0.144},"yz":{"hubs":[[0,-0.007500000000000007,0.7767769999999999],[0,-0.024341500000000432,-0.7635]],"hw":0.2,"ax":0.77,"r":0.391,"y":-0.016},"crf":{"hubs":[[0,-0.004500000000000004,0.767],[0,-0.008000000000000007,-0.723338]],"hw":0.2,"ax":0.745,"r":0.362,"y":-0.006},"dt":{"hubs":[[0,0.026000000000000106,0.6985],[0,0.01942650000000007,-0.6720245]],"hw":0.2,"ax":0.685,"r":0.375,"y":0.023},"mtx":{"hubs":[[0,0.026999999999999996,0.6759999999999999],[0,0.012999999999999984,-0.6665]],"hw":0.2,"ax":0.671,"r":0.343,"y":0.02},"yaris":{"hubs":[[0.8454999999999999,-0.01570149999999998,1.3332985000000002],[-0.8385,-0.015690999999999983,1.3333089999999999],[0.8454999999999999,-0.015689499999999995,-1.3631894999999998],[-0.8385,-0.015684999999999977,-1.363185]],"hw":0.842,"ax":1.348,"r":0.376,"y":-0.016},"evo":{"hubs":[[0.781,-0.010499999999999982,1.3775],[-0.797,-0.007000000000000006,1.385585],[0.8035000000000001,-0.009000000000000008,-1.3675000000000002],[-0.8,0.004500000000000004,-1.363]],"hw":0.795,"ax":1.373,"r":0.371,"y":-0.005}};for(const g of GARAGE){const q=RIG[g[10]];if(q){g[2]=q.hw;g[3]=q.ax;g[4]=q.r}}
const FORK=[0,Math.cos(.47),-Math.sin(.47)];
// suspension travel per wheel and bike fork steering for the rigged bodies
function forkM(a){const c=Math.cos(a),n=Math.sin(a),[x,y,z]=FORK,u=1-c;return[c+x*x*u,y*x*u+z*n,z*x*u-y*n,0,x*y*u-z*n,c+y*y*u,z*y*u+x*n,0,x*z*u+y*n,y*z*u-x*n,c+z*z*u,0,0,0,0,1]}
function rig(travel,steer){const d=new Float32Array(15),q=VEH.rig;if(q&&travel)q.hubs.forEach((h,i)=>{const v=travel[i];d.set(q.hubs.length<3&&i===0?FORK.map(a=>a*v):[0,v,0],i*3)});
gl.uniform3fv(RU.d,d);gl.uniform3fv(RU.pivot,q?q.hubs[0]:[0,0,0]);gl.uniform3fv(RU.axis,FORK);gl.uniform1f(RU.bs,q&&VEH.bike?steer:0)}
const RU={};for(const k of ['d','pivot','axis','bs'])RU[k]=gl.getUniformLocation(pr,k);
const SAVE={veh:0,paint:{},mph:false,sound:true,vol:.6,station:0};
try{Object.assign(SAVE,JSON.parse(localStorage.getItem('bajaSave')||'{}'));if(SAVE.ver!==2){SAVE.paint={};SAVE.veh=0;SAVE.ver=2}}catch(e){}
const save=()=>{try{localStorage.setItem('bajaSave',JSON.stringify(SAVE))}catch(e){}};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function makeMesh(v,idx,c){const f=Float32Array.from(v),i=Uint32Array.from(idx);return{c,n:i.length,f,o:f.slice(),v:buf(f),i:buf(i,34963)}}
// boxes: [x,y,z, width,height,length, colour key, tilt]
function boxes(list,col){const g={};for(const [x,y,z,w,h,l,k,a=0] of list){const q=g[k]||(g[k]={v:[],i:[]}),n=q.v.length/3,c=Math.cos(a),s=Math.sin(a);
for(let m=0;m<8;m++){const px=(m&1?.5:-.5)*w,py=(m&2?.5:-.5)*h,pz=(m&4?.5:-.5)*l;q.v.push(x+px,y+py*c-pz*s,z+py*s+pz*c)}
for(const [a0,b,d,e] of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])q.i.push(n+a0,n+b,n+d,n+a0,n+d,n+e)}
return Object.entries(g).map(([k,q])=>makeMesh(q.v,q.i,col[k]))}
function wheelMesh(r,w,rim){const part=(rad,wd,c)=>{const v=[-wd/2,0,0,wd/2,0,0],i=[],N=16;for(let k=0;k<N;k++){const a=k/N*6.2832;v.push(-wd/2,Math.cos(a)*rad,Math.sin(a)*rad,wd/2,Math.cos(a)*rad,Math.sin(a)*rad)}
for(let k=0;k<N;k++){const a=2+k*2,b=2+(k+1)%N*2;i.push(a,b,a+1,b,b+1,a+1,0,b,a,1,a+1,b+1)}return makeMesh(v,i,c)};
return[part(r,w,[.07,.07,.08]),part(r*.62,w*1.06,rim),...boxes([[0,0,0,w*1.12,r*1.05,r*.16,'d'],[0,0,0,w*1.12,r*.16,r*1.05,'d']],{d:[.1,.1,.11]})]}
function design(kind,hw,ax,r){const L=[],R2=[],m=(x,...a)=>{L.push([x,...a]);L.push([-x,...a])};
if(kind[0]==='b'){L.push([0,.32,.05,.26,.24,.55,'d'],[0,.55,.2,.3,.2,.45,'p',-.15],[0,.6,-.35,.22,.1,.7,'d'],[0,.55,-.75,.24,.07,.5,'p',.2],[0,.72,ax-.05,.3,.07,.34,'p',.25],[0,.62,ax-.2,.24,.3,.08,'a',-.35],[0,.98,ax-.38,.85,.06,.06,'d'],[0,.2,-.4,.1,.1,.85,'d'],[.14,.22,-.5,.08,.09,.7,kind==='bike2'?'a':'d',.2]);m(.09,.45,ax-.16,.06,1.05,.07,'d',-.42);m(.17,.48,.15,.04,.24,.4,'a')}
else if(kind==='atv'||kind==='quad4'){L.push([0,.22,0,.5,.3,1.25,'d'],[0,.5,.35,.55,.22,.6,'p',-.12],[0,.55,-.28,.34,.16,.8,'d'],[0,.45,-.68,.7,.18,.45,'p'],[0,.95,.3,.8,.06,.06,'d'],[0,.72,.34,.1,.45,.1,'d',-.35],[0,.3,ax+.42,.6,.22,.1,'a']);m(hw,r+.1,ax,.34,.08,.7,'p');m(hw,r+.1,-ax,.34,.08,.7,'p');if(kind==='quad4')L.push([0,.68,ax-.05,.75,.04,.45,'d'],[0,.68,-ax-.05,.8,.04,.55,'d'])}
else{const w=hw*1.5,car=kind==='trophy'||kind==='crew',seats4=kind==='utv4'||kind==='crew',back=seats4?-1:-.25,cz=(.55+back)/2,len=.55-back;
L.push([0,.08,0,w*.8,.2,ax*2+.7,'d'],[0,.42,ax*.85,w,.3,ax*.85,'p',.1],[0,.3,ax+.62,w*.75,.3,.14,'d'],[0,.62,ax*.55,w*.5,.04,.75,'a',.1],[0,kind==='work'?.55:.42,-ax*.85,w,kind==='work'?.45:.3,ax*.8,'p'],[0,1.52,cz,w*.9,.09,len+.15,'a']);
m(w/2,.45,cz,.1,car||kind==='work'?.55:.38,len,'p');m(w*.43,1.02,.66,.07,1.12,.07,'d',-.38);m(w*.43,1.05,back,.08,1,.08,'d');m(w*.3,.75,-.05,.4,.55,.16,'d');if(seats4)m(w*.3,.75,-.8,.4,.55,.16,'d');
if(kind==='trophy'){for(let k=-2;k<3;k++)L.push([k*.24,1.66,.5,.18,.16,.1,'l']);L.push([0,.85,-ax*.8,.55,.55,.55,'d'])}else m(w*.3,.5,ax+.66,.28,.12,.05,'l');m(w*.3,.5,-ax-.7,.14,.12,.05,'t')}
if(kind[0]==='b'||kind==='atv'||kind==='quad4'){const z=-.2;R2.push([0,1.12,z+.08,.4,.55,.24,'a',.3],[0,1.54,z+.2,.3,.3,.32,'p'],[0,1.55,z+.37,.24,.1,.03,'d']);for(const s of [-1,1])R2.push([s*.14,.8,z+.12,.15,.15,.55,'d'],[s*.19,.52,z+.36,.13,.5,.14,'d'],[s*.25,1.15,z+.34,.1,.1,.55,'a',.25])}
return[L,R2]}
let VEH=null,rider=[];const sets={};
const loadModel=key=>built[key]||(built[key]=Object.fromEntries(Object.entries(MODELS[key]).map(([n,l])=>[n,l.map(m=>{const q=makeMesh(Array.from(new Int16Array(bytes(m.v)),x=>x/1000),new Uint32Array(bytes(m.i)),m.c);q.c0=m.c;q.k=m.k;return q})])));
const paintOf=i=>Object.assign({},SAVE.paint[i]);
function setVehicle(i,keepPlace,preview){i=GARAGE[i]?i:0;const g=GARAGE[i],[name,kind,hw,ax,r,pow,top,k,iner,pitch]=g,P=paintOf(i),bike=kind[0]==='b';
const extra=GARAGE[i];VEH={ro:extra[12]||[0,0,0],i,name,kind,bike,pow,top:top/3.6,k,pitch,two:kind==='bike2',eye:kind==='tacoma'?[.42,1.08,.05]:kind==='trophy'?[.5,.85,-.15]:extra[11]||[0,1.2,0],wheel:kind==='tacoma'};
HW=hw;AX=ax;R=r;VEH.rig=RIG[g[10]]||null;VEH.hy=VEH.rig?VEH.rig.y:0;IN=[2.8,3.2,1.5].map(v=>v*iner);
HULL.length=0;const nose=ax+(bike||kind==='atv'||kind==='quad4'?.45:.95),wide=bike?.2:hw*.85,roof=bike?.9:kind==='atv'||kind==='quad4'?.8:1.4;
for(const s of [-1,1])for(const p of [[1,-.3,nose],[1,.3,nose],[1,-.3,-nose],[1,.3,-nose],[.75,roof-CG,.4],[.75,roof-CG,-.4],[1,0,0]])if(!(p[2]<-ax&&p[1]<0&&(bike||kind==='atv'||kind==='quad4')))HULL.push({p:[s*p[0]*wide,p[1],p[2]],r:.05});
if(kind==='trophy'){Object.assign(mesh,TM);rider=[];for(const n in TM)for(const m of TM[n])m.c=m.k&&P[m.k]&&!(i===1&&!SAVE.paint[i]?.[m.k])?rgb(P[m.k]):m.c0}
else if(kind==='tacoma'){Object.assign(mesh,TRUCK);rider=[];for(const m of mesh.body){m.c0=m.c0||m.c;m.c=P.p&&Math.abs(m.c0[0]-.644)<.01?rgb(P.p):m.c0}
for(const n of ['fl','fr','rl','rr'])for(const m of mesh[n]){m.c0=m.c0||m.c;m.c=P.r&&m.c0[0]>.55?rgb(P.r):m.c0}}
else{const M=loadModel(g[10]);Object.assign(mesh,M);for(const n in M)for(const m of M[n])m.c=m.k&&P[m.k]?rgb(P[m.k]):m.c0;
rider=bike||kind==='atv'||kind==='quad4'?loadModel('rider').rider:[];for(const m of rider)m.c=m.k&&P[m.k]?rgb(P[m.k]):m.c0}
repair();if(!preview){SAVE.veh=i;save()}if(keepPlace)reset(t.x,t.z,t.yaw)}
