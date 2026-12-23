// ---- truck: one rigid body with real 3D rotation ----
const G=9.81,CG=.35,K={};let R=.5,HW=1.23,AX=1.79,IN=[2.8,3.2,1.5],t,cam=0,camYaw=0,dust=[],chips=[],dents=[];
const Q3={add:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]}};
function axes(q){const[w,x,y,z]=q;return[[1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y)],[2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x)],[2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)]]}
const toW=(A,p)=>[0,1,2].map(i=>A[0][i]*p[0]+A[1][i]*p[1]+A[2][i]*p[2]),toL=(A,v)=>A.map(a=>Q3.dot(a,v));
const invI=(A,v)=>toW(A,toL(A,v).map((c,i)=>c/IN[i]));
function normal(x,z){const e=.6;return Q3.norm([ground(x-e,z)-ground(x+e,z),2*e,ground(x,z-e)-ground(x,z+e)])}
// body shell contact points, relative to the centre of mass
const HULL=[];for(const s of [-1,1])for(const p of [[1.05,-.3,2.8],[1.05,.45,2.75],[1.05,-.3,-2.6],[1.05,.45,-2.6],[.8,1.4,.55],[.8,1.4,-.5],[1.12,0,.4],[.4,-.35,0]])HULL.push({p:[s*p[0],p[1],p[2]],r:.05});
function reset(x=0,z=0,yaw=0){const q=[Math.cos(yaw/2),0,Math.sin(yaw/2),0];
t={x,z,y:ground(x,z)+R+CG+.25,q,A:axes(q),v:[0,0,0],om:[0,0,0],yaw,steer:0,wh:0,shift:0,side:0,lean:0,spin:0,air:false,rev:0,boost:0,load:0,airT:0,shake:0,hitT:0,pts:t?t.pts:0,msg:'',msgT:0,crash:0,rec:0,wrecked:false,swing:0,
w:[[HW,AX],[-HW,AX],[HW,-AX],[-HW,-AX]].map(p=>({x:p[0],z:p[1],c:.2,off:null}))};
chips=[];dents=[];if(typeof repair==='function')repair()}
reset();
onkeydown=e=>{K[e.code]=true;if(e.code==='KeyC')cam=(cam+1)%4;if(e.code==='KeyV')cam=cam===3?0:3;if(e.code==='KeyR'&&!e.repeat)reset(t.x,t.z,t.yaw);if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()};
onkeyup=e=>K[e.code]=false;onblur=()=>{for(const k in K)K[k]=false};
const cl=(v,a)=>Math.max(-a,Math.min(a,v));
const look={yaw:0,pitch:0,vy:0,vp:0,down:false,idle:9};
function lookStep(dt){look.idle+=dt;if(look.down||look.idle<.35)return;
// critically damped spring: eases out and back with no overshoot
const w=6,k=Math.exp(-w*dt);for(const [p,v] of [['yaw','vy'],['pitch','vp']]){const q=(look[v]+w*look[p])*dt;look[v]=(look[v]-w*q)*k;look[p]=(look[p]+q)*k}}
const PAD={lx:0,ly:0,rx:0,ry:0,gas:0,brake:0,held:{}};
function impact(local,dir,speed){t.shake=Math.min(1,speed/12);if(t.hitT>0)return;t.hitT=.12;
dents.push({p:[local[0],local[1]+CG,local[2]],d:dir,k:Math.min(.45,(speed-4)*.035)});
const w=toW(t.A,local);for(let i=0;i<Math.min(14,speed);i++)chips.push({p:[t.x+w[0],t.y+w[1],t.z+w[2]],v:[t.v[0]*.6+Math.random()*6-3,2+Math.random()*5,t.v[2]*.6+Math.random()*6-3],a:0,s:.3+Math.random()});
if(typeof crunch==='function')crunch(speed)}
function loseWheel(w,pos,speed){w.off={p:pos.slice(),v:[t.v[0]+(Math.random()-.5)*7,3+speed*.25,t.v[2]+(Math.random()-.5)*7],s:0}}
function kick(r,J){t.v=Q3.add(t.v,J);t.om=Q3.add(t.om,invI(t.A,Q3.cross(r,J)))}
function step(dt){
const A=t.A=axes(t.q),[X,Y,Z]=A,pos=[t.x,t.y,t.z];t.hitT-=dt;
const fwd=Q3.dot(t.v,Z),gas=K.KeyW?1:PAD.gas,back=K.KeyS?1:PAD.brake,turn=cl((K.KeyA?1:0)-(K.KeyD?1:0)-PAD.lx,1);
t.shift=(t.shift||0)+(cl((K.ArrowUp?1:0)-(K.ArrowDown?1:0)-PAD.ry,1)-(t.shift||0))*Math.min(1,2.5*dt);
t.side=(t.side||0)+(cl((K.ArrowLeft?1:0)-(K.ArrowRight?1:0)-PAD.rx,1)-(t.side||0))*Math.min(1,2.5*dt);
t.lean=(t.lean||0)+((t.air?0:Math.max(-.75,Math.min(.75,-.3*Math.atan(Math.hypot(t.v[0],t.v[2])*t.om[1]/9.81)-t.side*.65)))-(t.lean||0))*Math.min(1,4*dt);
t.steer+=cl(turn*(VEH.bike?Math.min(.55,.05+95/Math.max(1,fwd*fwd)):Math.min(.66,.045+68/Math.max(1,fwd*fwd)))-t.steer,(turn?4:6)*dt);
const clutch=K.ShiftLeft||K.ShiftRight;t.heat=Math.max(0,(t.heat||0)-dt*.6);
if(clutch)t.rev=Math.min(1,t.rev+dt*2);else{if(t.rev>0&&gas){t.heat+=1;if(t.heat<3.2)t.boost=.3+t.rev;else{t.msg='CLUTCH OVERHEATED';t.msgT=1.5}}t.rev=0}t.boost=Math.max(0,t.boost-dt);
// preload: rider stick (or arrows) down, then flick up
const rider_y=(K.ArrowUp?1:0)-(K.ArrowDown?1:0)-PAD.ry;let pop=0;
if(rider_y<-.5){t.downT=(t.downT||0)+dt;t.load=Math.min(1,t.load+dt*2.2);t.hold=.3}
else{t.downT=0;if(rider_y>.5&&t.load>.25&&!t.air){pop=t.load;t.load=0;t.msg=pop>.8?'PERFECT PRELOAD':'PRELOAD';t.msgT=1}t.hold=(t.hold||0)-dt;if(t.hold<=0)t.load=0}
// tricks and whips
const trick=t.air&&K.KeyF,rx=(K.ArrowLeft?1:0)-(K.ArrowRight?1:0)-PAD.rx;
const pose=trick?(rider_y>.5?'SUPERMAN':rider_y<-.5?'NAC NAC':Math.abs(rx)>.5?'CAN CAN':''):'';
if(pose){if(pose!==t.pose)t.combo=(t.combo||0)+250;t.pose=pose;t.msg=pose;t.msgT=.6}else t.pose='';
t.whip=(t.whip||0)+((t.air&&!trick?rx*.7:0)-(t.whip||0))*Math.min(1,4*dt);
let F=[0,-G,0],Tq=[0,0,0],hit=0,touch=0;
const push=(r,f)=>{F=Q3.add(F,f);Tq=Q3.add(Tq,Q3.cross(r,f))};
for(const [i,w] of t.w.entries()){
if(w.off)continue;
const top=toW(A,[w.x,-.1-t.load*.14,w.z]),a=Q3.add(pos,top);let c=0,n,d=9;
if(Y[1]>.35){d=(a[1]-ground(a[0],a[2]))/Y[1];d=(a[1]-ground(a[0]-Y[0]*d,a[2]-Y[2]*d))/Y[1];c=.45+R-d}
const cp=Q3.add(a,Y,-d);if(c>0)n=normal(cp[0],cp[2]);
if(!(c>0)||n[1]<.6){w.c=Math.max(0,w.c-3*dt);continue}
const raw=c;c=Math.min(c,.5);const vel=(c-w.c)/dt;w.c=Math.min(c,.45);hit++;
if(raw>.6&&-Q3.dot(t.v,n)>13){!VEH.bike&&loseWheel(w,a,-Q3.dot(t.v,n));impact([w.x,-.2,w.z],[0,1,0],14);continue}
let N=Math.max(0,VEH.k*c+cl(vel*(vel>0?2.4:3.4),16)+(c>.34?(c-.34)*120:0));
const anti=(w.c-(t.w[i^1].off?w.c:t.w[i^1].c))*3;N=Math.max(0,N+anti)*(1+(i<2?.22:-.22)*t.shift+(w.x>0?.12:-.12)*t.side);
const r=Q3.add(cp,pos,-1),rN=top;push(rN,n.map(v=>v*N));
const ang=i<2?t.steer:0;let f=Q3.add(Z.map(v=>v*Math.cos(ang)),X,Math.sin(ang));f=Q3.norm(Q3.add(f,n,-Q3.dot(f,n)));const s=Q3.cross(n,f);
const vp=Q3.add(t.v,Q3.cross(t.om,r)),lon=Q3.dot(vp,f),lat=Q3.dot(vp,s),hb=K.Space&&i>1;
let drive=gas*(VEH.bike||VEH.kind==='atv'?(i<2?0:4):(i<2?1.7:2.6))*VEH.pow*Math.max(0,1-(fwd/(VEH.top*(t.boost>0?1.12:1)))**2)*(t.boost>0?1.7:1)*(clutch?0:1);
if(back)drive=back*(lon>.5?-4:-.9*Math.max(0,1+lon/9));if(hb)drive=-cl(lon*3,2.5);
const grip=Math.max(0,Math.min(1,(n[1]-.6)/.22)),max=N*grip*(hb?.5:i<2?1.55:1.7)*(VEH.bike?1.15:1)*(1+.22*Math.max(0,t.side*Math.sign(t.steer)))*(i>1?1-.22*gas*Math.min(1,Math.abs(t.steer)*5):1);let L=cl(-lat*4.5,max);drive=cl(drive,max);
const tot=Math.hypot(L,drive);if(tot>max&&tot>0){L*=max/tot;drive*=max/tot}
push([r[0]*.9,r[1]*(VEH.bike?0:VEH.kind==='atv'||VEH.kind==='quad4'?.22:.45),r[2]*.9],Q3.add(f.map(v=>v*drive),s,L))}
Tq=Q3.add(Tq,X,t.shift*(t.air?0:1.6)*IN[0]*.6);
if(VEH.bike&&!(t.air&&Math.abs(t.side)>.05)){const e=Q3.cross(Y,t.air?[0,1,0]:normal(t.x,t.z));Tq=Q3.add(Tq,Z,(Q3.dot(e,Z)*(t.air?8:40)-Q3.dot(t.om,Z)*(t.air?3:10))*IN[2])}
if(VEH.bike&&hit){const want=Math.max(-15/Math.max(8,Math.abs(fwd)),Math.min(15/Math.max(8,Math.abs(fwd)),fwd*Math.tan(t.steer)/(AX*2)));Tq=Q3.add(Tq,Y,(want-Q3.dot(t.om,Y))*7*IN[1])}
const small=VEH.bike||VEH.kind==='atv'||VEH.kind==='quad4',rearDown=!t.air&&(t.w[2].c>0||t.w[3].c>0);
if(small&&rearDown&&gas>.1&&t.shift<-.25&&t.downT>.55){const now=Math.atan2(Z[1],Y[1]);t.wh=t.shift<-.85&&gas>.8?Math.min(1.6,(t.wh||0)+dt*.5):Math.max(0,(t.wh||0)-dt*2);
const want=.65*Math.min(1,-t.shift)+t.wh,ff=G*AX*Math.max(0,Math.cos(now))*Math.min(1,-t.shift)+(now>1.15?6*IN[0]:0);
Tq=Q3.add(Tq,X,-(ff+(want-now)*30*IN[0])-Q3.dot(t.om,X)*9*IN[0])}
if(small&&Y[1]<0&&Z[1]>0&&!t.looped){t.looped=true;t.msg='LOOPED OUT';t.msgT=2}if(Y[1]>.8)t.looped=false;
if(small&&Z[1]>.85&&Y[1]<.5&&Y[1]>-.5&&Math.abs(t.v[1])<4)Tq=Q3.add(Tq,X,-16*IN[0]);
if(t.air&&t.v[1]<-1&&Math.abs(t.side)<.2&&Math.abs(t.shift)<.2&&t.y-ground(t.x,t.z)<4&&Y[1]>.5){const e=Q3.cross(Y,normal(t.x,t.z));
Tq=Q3.add(Tq,X,Q3.dot(e,X)*9*IN[0]-Q3.dot(t.om,X)*2*IN[0]);Tq=Q3.add(Tq,Z,Q3.dot(e,Z)*9*IN[2]-Q3.dot(t.om,Z)*2*IN[2])}
if(t.air&&!t.was&&Math.abs(t.side)>.6&&t.v[1]>2){t.v[1]*=.78;t.msg='SCRUB';t.msgT=1}t.was=t.air;
if(!t.air&&t.combo){t.pts+=t.combo;t.msg=`LANDED  +${t.combo}`;t.msgT=2;t.combo=0}
if(pop&&hit>1)t.v[1]+=1.5+3.5*pop;
// shell and wheels hitting terrain: impulses along the surface normal
const pts=HULL.concat(t.w.filter(w=>!w.off).map(w=>({p:[w.x,w.c-.55,w.z],r:.45,w})));
for(const h of pts){const rr=toW(A,h.p),p=Q3.add(pos,rr),pen=ground(p[0],p[2])+h.r-p[1];if(pen<=0)continue;
const n=normal(p[0],p[2]);if(h.w&&n[1]>.6&&Y[1]>.5)continue;touch++;
const vp=Q3.add(t.v,Q3.cross(t.om,rr)),vn=Q3.dot(vp,n),depth=Math.min(.5,pen*n[1]);
t.x+=n[0]*depth*.25;t.y+=n[1]*depth*.25;t.z+=n[2]*depth*.25;
if(vn>=0)continue;
const k=1+Q3.dot(n,Q3.cross(invI(A,Q3.cross(rr,n)),rr)),j=-vn*(vn<-3?1.25:1)/k;kick(rr,n.map(v=>v*j));
const tan=Q3.add(vp,n,-vn),sp=Math.hypot(...tan);if(sp>.01){const jt=Math.min(sp/k,j*(h.w?.3:.55));kick(rr,tan.map(v=>-v/sp*jt))}
if(-vn>7){impact(h.p,toL(A,n),-vn);if(h.w&&-vn>15&&!VEH.bike){loseWheel(h.w,p,-vn)}}}
t.air=!hit&&!touch;
if(t.air){t.airT+=dt;
const spin=cl((K.KeyQ?1:0)-(K.KeyE?1:0)+turn,1),pitch=cl(t.shift+(gas-back)*.3,1);
for(const [ax,u,top,acc] of trick?[[Y,spin,3,6]]:[[X,pitch,2.6,5],[Y,spin,3,6],[Z,-t.side,2.8,5]]){const rate=Q3.dot(t.om,ax);if(Math.abs(u)>.05)t.om=Q3.add(t.om,ax,cl(u*top-rate,acc*dt))}}
else{if(t.airT>.6&&Y[1]>.7){t.pts+=Math.round(t.airT*100);t.msg=`AIR ${t.airT.toFixed(1)} s  +${Math.round(t.airT*100)}`;t.msgT=2}t.airT=0}
const drag=.0006*Math.hypot(...t.v)+(hit?.008:0);
t.v=Q3.add(t.v,Q3.add(F,t.v,-drag),dt);t.om=Q3.add(t.om,invI(A,Tq),dt);
const damp=Math.exp(-(hit?.5:.05)*dt);t.om=t.om.map(v=>cl(v*damp,9));
t.x+=t.v[0]*dt;t.y+=t.v[1]*dt;t.z+=t.v[2]*dt;
const[ox,oy,oz]=t.om,[a,b,c,d]=t.q,h=dt/2;
const q=[a+h*(-ox*b-oy*c-oz*d),b+h*(ox*a+oy*d-oz*c),c+h*(-ox*d+oy*a+oz*b),d+h*(ox*c-oy*b+oz*a)],l=Math.hypot(...q);t.q=q.map(v=>v/l);
if(Math.hypot(Z[0],Z[2])>.5&&Y[1]>0)t.yaw=Math.atan2(Z[0],Z[2]);
t.spin+=fwd/R*dt;
for(const w of t.w)if(w.off){const o=w.off;o.v[1]-=G*dt;o.p=Q3.add(o.p,o.v,dt);const g=ground(o.p[0],o.p[2])+R;if(o.p[1]<g){o.p[1]=g;o.v[1]*=-.5;o.v[0]*=.985;o.v[2]*=.985}o.s+=Math.hypot(o.v[0],o.v[2])/R*dt}
collide();t.x=Math.max(-580,Math.min(580,t.x));t.z=Math.max(-600,Math.min(600,t.z));
if(t.y<ground(t.x,t.z)-2)t.y=ground(t.x,t.z)+1}
cv.style.cursor='grab';cv.style.touchAction='none';
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);look.down=true;look.vy=look.vp=0;cv.style.cursor='grabbing';sound()};
cv.onpointermove=e=>{if(!look.down)return;look.yaw-=e.movementX*.006;look.pitch=Math.max(-.3,Math.min(1.1,look.pitch+e.movementY*.004))};
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=()=>{if(!look.down)return;look.down=false;look.idle=0;cv.style.cursor='grab';
look.yaw=Math.atan2(Math.sin(look.yaw),Math.cos(look.yaw))};

// engine sound, synthesised
