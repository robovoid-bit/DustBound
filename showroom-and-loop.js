// ---- showroom: the vehicle on a turntable ----
let spinA=.7,spinIdle=9;const discs=[[],[]];
for(let i=0;i<48;i++){const a=i/48*6.2832,b=(i+1)/48*6.2832;discs[(i>>2)&1].push(0,0,0,Math.cos(a),0,Math.sin(a),Math.cos(b),0,Math.sin(b))}
const discB=discs.map(d=>({n:d.length/3,b:buf(new Float32Array(d))}));
{const m=document.getElementById('menu');let down=false;m.style.touchAction='none';
m.addEventListener('pointerdown',e=>{if(e.target===m){down=true;m.setPointerCapture(e.pointerId)}});
m.addEventListener('pointermove',e=>{if(down){spinA+=e.movementX*.01;spinIdle=0}});
m.addEventListener('pointerup',()=>down=false);m.addEventListener('pointercancel',()=>down=false)}
function showroom(dt,W,H,shift=-.6){spinIdle+=dt;if(spinIdle>1.5)spinA+=dt*.6;applyDents();
gl.clearColor(.09,.1,.12,1);gl.clear(16640);
const size=Math.max(AX,.95),e=[0,size*1.5+.7,size*4.8+2];let z=[0,e[1]-.35,e[2]];const l=Math.hypot(...z);z=z.map(v=>v/l);
const x=[1,0,0],y=Q3.cross(z,x),d=q=>Q3.dot(q,e),f=1/Math.tan(.4);
const view=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-d(x),-d(y),-d(z),1];
gl.uniformMatrix4fv(U.VP,false,mul([f*H/W,0,0,0,0,f,0,0,shift,0,-1.001,-1,0,0,-.4,0],view));gl.uniform3fv(U.eye,e);gl.uniform1f(U.mode,0);
const turn=RY(spinA),rad=size+1.1;
discB.forEach((q,i)=>obj(q.b,q.n,mul(mul(T(0,-R-.02,0),turn),[rad,0,0,0,0,1,0,0,0,0,rad,0,0,0,0,1]),i?[.30,.32,.36]:[.22,.24,.28]));
rig(null,0);draw('body',turn);gl.disableVertexAttribArray(4);
gl.disableVertexAttribArray(4);['fl','fr','rl','rr'].forEach((n,i)=>{if(VEH.bike&&i%2)return;draw(n,mul(turn,T(VEH.bike?0:(i%2?-HW:HW),VEH.hy,i<2?AX:-AX)))});
gl.uniformMatrix4fv(U.M,false,mul(turn,T(...VEH.ro)));for(const m of rider){gl.bindBuffer(34962,m.v);gl.vertexAttribPointer(0,3,5126,false,0,0);gl.bindBuffer(34963,m.i);gl.uniform3fv(U.col,m.c);gl.drawElements(4,m.n,5125,0)}}
// ---- loading screen garage parade ----
let parade=-1,paradeT=0;
const CLASS={rally:'Rally car',car:'4x4',tacoma:'Baja truck',trophy:'Trophy truck',crew:'Prerunner',bike:'Four-stroke dirt bike',bike2:'Two-stroke dirt bike',atv:'Sport ATV',quad4:'Utility ATV',utv:'Sport side-by-side',work:'Utility side-by-side',utv4:'Four-seat side-by-side'};
function lineup(W,H){const box=document.getElementById('lineup');GARAGE.forEach((g,i)=>{setVehicle(i,false,true);spinA=1.9;spinIdle=0;showroom(0,W,H,0);
const c=document.createElement('canvas');c.width=200;c.height=130;const q=Math.min(W,H*1.54)*.62;c.getContext('2d').drawImage(cv,W/2-q/2,H/2-q/3.1,q,q/1.54,0,0,200,130);
const d=document.createElement('figure');d.appendChild(c);d.append(g[0]);box.appendChild(d)})}
function paradeStep(dt,W,H){const L=document.getElementById('load');paradeT+=dt;const n=(paradeT/1.8|0)%GARAGE.length;
if(n!==parade){if(parade<0){paradeKeep=SAVE.veh;document.body.classList.add('showcase');lineup(W,H)}parade=n;[...document.getElementById('lineup').children].forEach((d,i)=>d.className=i===n?'on':'');setVehicle(n,false,true);const g=GARAGE[n];
$('pname').textContent=g[0];$('pclass').textContent=`${CLASS[g[1]]} · ${n+1} of ${GARAGE.length}`;$('pspeed').textContent=g[6]+' km/h';
$('bspeed').style.width=g[6]/240*100+'%';$('bpower').style.width=g[5]/1.35*100+'%';$('bsize').style.width=g[3]/1.9*100+'%'}
spinIdle=9;showroom(dt,W,H,-.3)}
let paradeKeep=0;
function paradeEnd(){if(parade<0)return;parade=-1;document.body.classList.remove('showcase');setVehicle(paradeKeep);reset(-85,-40,0);camYaw=0}
// ---- speed blur ("slow shutter"): smear the finished frame outward, more at the edges and at speed ----
let blurOn=true;
const bp=gl.createProgram();
gl.attachShader(bp,sh(35633,`attribute vec3 p;varying vec2 u;void main(){u=p.xy*.5+.5;gl_Position=vec4(p.xy,0.,1.);}`));
gl.attachShader(bp,sh(35632,`precision mediump float;varying vec2 u;uniform sampler2D s;uniform float k;
void main(){vec2 d=u-vec2(.5,.52);float r=dot(d,d);vec3 c=vec3(0.);for(int i=0;i<7;i++)c+=texture2D(s,u-d*(float(i)/6.)*k*smoothstep(.03,.4,r)).rgb;
gl_FragColor=vec4(c/7.*(1.-k*1.2*r),1.);}`));
gl.bindAttribLocation(bp,0,'p');gl.linkProgram(bp);
const bk=gl.getUniformLocation(bp,'k'),bq=buf(new Float32Array([-1,-1,0,3,-1,0,-1,3,0])),bt=gl.createTexture();
gl.bindTexture(3553,bt);for(const [n,v] of [[10242,33071],[10243,33071],[10241,9729],[10240,9729]])gl.texParameteri(3553,n,v);
function speedBlur(speed,W,H){const k=Math.min(.16,Math.max(0,speed-9)*.0045);if(!blurOn||k<.004)return;
gl.bindTexture(3553,bt);gl.copyTexImage2D(3553,0,6407,0,0,W,H,0);gl.useProgram(bp);gl.disable(gl.DEPTH_TEST);gl.uniform1f(bk,k);
gl.bindBuffer(34962,bq);gl.vertexAttribPointer(0,3,5126,false,0,0);gl.drawArrays(4,0,3);gl.enable(gl.DEPTH_TEST);gl.useProgram(pr)}
buildMap();
let last=performance.now(),acc=0;
function frame(now){
const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;pollPad(dt);if(!window.mapReady){requestAnimationFrame(frame);return}if(!window.loading&&!window.paused)acc+=dt;
while(acc>1/240){step(1/240);acc-=1/240}
raceStep(dt);wet=lakeIn(t.x,t.z)>0?Math.max(0,Math.min(1.5,LAKE.level-(t.y-.8))):0;if(wet){const k=Math.exp(-wet*.9*dt);t.v[0]*=k;t.v[2]*=k}
const W=innerWidth*devicePixelRatio|0,H=innerHeight*devicePixelRatio|0;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
gl.viewport(0,0,W,H);
if(!sat&&window.mapReady){satellite();requestAnimationFrame(frame);return}

if(window.loading&&document.getElementById('load')){paradeStep(dt,W,H);requestAnimationFrame(frame);return}

if(window.paused&&!document.getElementById('tv').hidden){showroom(dt,W,H);requestAnimationFrame(frame);return}
gl.clearColor(.72,.73,.74,1);gl.clear(16640);
camYaw+=Math.atan2(Math.sin(t.yaw-camYaw),Math.cos(t.yaw-camYaw))*Math.min(1,4*dt);
let [off,dist,up]=[[0,8.6,3.7],[-1.4,8,1.6],[-2.5,7,2],[0,8.6,3.7]][cam],a=camYaw+off+look.yaw+(t.swing+=((t.wrecked&&!t.rec?.8:0)-t.swing)*Math.min(1,2*dt))+Math.sin(now*.0007)*.05,rad=Math.hypot(dist,up),el=Math.max(.04,Math.min(1.35,Math.atan2(up,dist)+look.pitch));
if(!window.paused&&HW<.7){dist*=.62;up*=.68}
if(window.paused){const k=VEH.bike?.55:.8;dist*=k;up*=k*.7}
lookStep(dt);if(window.paused){look.yaw+=dt*.3;look.idle=0;look.vy=look.vp=0}t.shake*=Math.exp(-6*dt);t.msgT-=dt;
const e=[t.x-Math.sin(a)*Math.cos(el)*rad,t.y+Math.sin(el)*rad+Math.sin(now*.05)*t.shake*.25,t.z-Math.cos(a)*Math.cos(el)*rad];e[1]=Math.max(e[1],ground(e[0],e[2])+.8);
let z=[e[0]-t.x,e[1]-t.y-.7,e[2]-t.z];const l=Math.hypot(...z);z=z.map(v=>v/l);
let h=Math.hypot(z[2],z[0]),x=[z[2]/h,0,-z[0]/h],y=[z[1]*x[2],z[2]*x[0]-z[0]*x[2],-z[1]*x[0]];
if(cam===3){const[X,Y,Zf]=axes(t.q),p=look.pitch+.09,cy=Math.cos(look.yaw),sy=Math.sin(look.yaw);
for(let k=0;k<3;k++){e[k]=[t.x,t.y,t.z][k]+X[k]*VEH.eye[0]+Y[k]*(VEH.eye[1]+.35-CG)+Zf[k]*VEH.eye[2];z[k]=-(Math.cos(p)*(cy*Zf[k]+sy*X[k])-Math.sin(p)*Y[k])}
x=Q3.norm(Q3.cross(Y,z));y=Q3.cross(z,x)}
const dot=q=>q[0]*e[0]+q[1]*e[1]+q[2]*e[2],f=cam===3?1/Math.tan(.6):1/Math.tan(.43+Math.min(.14,Math.hypot(t.v[0],t.v[2])*.004)+(t.boost>0?.04:0));
const V=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x),-dot(y),-dot(z),1];
const P=[f*H/W,0,0,0,0,f,0,0,window.paused?-.62:0,0,-1.0006,-1,0,0,cam===3?-.2:-.4,0];
gl.uniformMatrix4fv(U.VP,false,mul(P,V));gl.uniform3fv(U.eye,e);
gl.disable(gl.DEPTH_TEST);gl.uniform1f(U.mode,3);gl.uniform1f(U.hz,.5+.5*f*z[1]/Math.max(.2,y[1]));gl.uniform1f(U.tl,-x[1]/Math.max(.2,y[1]));
gl.uniform1f(U.yw,cam===3?Math.atan2(-z[0],-z[2]):a);gl.uniform1f(U.sw,W);gl.uniform1f(U.sh,H);gl.uniformMatrix4fv(U.VP,false,I);const sky=buf(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,-1,0,1,1,0,-1,1,0]));obj(sky,6,I,[0,0,0]);gl.deleteBuffer(sky);
gl.enable(gl.DEPTH_TEST);gl.uniformMatrix4fv(U.VP,false,mul(P,V));
drawTiles();
gl.uniform1f(U.mode,0);
TRACKS.forEach(k=>{const n=k.p.length;arch(k.p[0],head(k.p[0],k.p[1]),[.1,.75,.2]);arch(k.p[n-1],head(k.p[n-2],k.p[n-1]),[.85,.1,.08],true)});
if(waypoint)obj(post,6,mul(T(waypoint.x,ground(waypoint.x,waypoint.z)-.2,waypoint.z),mul(RY(t.yaw),[3,0,0,0,0,14,0,0,0,0,1,0,0,0,0,1])),[.22,.74,.97]);
if(race){const q=TRACKS[race.k].p[race.i];obj(post,6,mul(T(q[0],ground(...q)-.2,q[1]),mul(RY(t.yaw),[1.5,0,0,0,0,3,0,0,0,0,1,0,0,0,0,1])),[1,.82,.2])}
gl.uniform1f(U.mode,0);
gl.enable(gl.BLEND);gl.uniform1f(U.mode,4);gl.depthMask(false);obj(shadow,6,mul(mul(T(t.x,ground(t.x,t.z)+.07,t.z),RY(t.yaw)),[Math.min(1,(HW+.15)/1.4),0,0,0,0,1,0,0,0,0,(AX+.5)/2.3,0,0,0,0,1]),[0,0,0]);gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform1f(U.mode,0);
applyDents();const[X_,Y_,Z_]=axes(t.q);let B=[...X_,0,...Y_,0,...Z_,0,t.x-Y_[0]*CG,t.y-Y_[1]*CG,t.z-Y_[2]*CG,1];
if(VEH.bike){B=mul(mul(mul(B,T(0,-R,0)),RZ(t.lean||0)),T(0,R,0))}
if(t.whip){const q=t.whip;B=mul(mul(B,RY(q)),RZ(-q*.5))}
const tv=t.w.map(w=>w.off?0:Math.max(-R*.35,Math.min(R*.35,w.c-.2)));rig(VEH.bike?[tv[0],tv[2]]:tv,t.steer);draw('body',B);gl.disableVertexAttribArray(4);rig(null,0);if(rider.length){const pz=t.pose==='SUPERMAN'?[.45,-.8,1.15]:t.pose==='NAC NAC'?[.15,-.15,-.1]:t.pose==='CAN CAN'?[.3,-.2,.1]:[0,0,0];gl.uniformMatrix4fv(U.M,false,mul(mul(B,T(VEH.ro[0]+t.side*.18+(t.pose==='CAN CAN'?.35:t.pose==='NAC NAC'?-.35:0),VEH.ro[1]+pz[0],VEH.ro[2]+pz[1]+t.shift*.22)),RX(pz[2])));for(const m of rider){gl.bindBuffer(34962,m.v);gl.vertexAttribPointer(0,3,5126,false,0,0);gl.bindBuffer(34963,m.i);gl.uniform3fv(U.col,m.c);gl.drawElements(4,m.n,5125,0)}}
['fl','fr','rl','rr'].forEach((n,i)=>{const w=VEH.bike?{...t.w[i],x:0}:t.w[i];if(VEH.bike&&i%2)return;draw(n,w.off?mul(T(...w.off.p),RX(w.off.s)):mul(mul(mul(B,T(w.x,w.c-.2+VEH.hy,w.z)),VEH.bike&&i<2?forkM(t.steer):RY(i<2?t.steer:0)),RX(t.spin)))});
if(cam===3&&VEH.wheel){const W0=mul(mul(B,T(.42,1.08,.62)),mul(RX(.35),RZ(-t.steer*4)));
for(let k=0;k<16;k++){const q=k/16*6.2832;obj(post,6,mul(mul(W0,T(Math.cos(q)*.19,Math.sin(q)*.19,0)),mul(RZ(q+1.571),[.27,0,0,0,0,.012,0,0,0,0,1,0,0,0,0,1])),[.05,.05,.06])}
for(const q of [0,3.1416,4.712])obj(post,6,mul(W0,mul(RZ(q),[.63,0,0,0,0,.009,0,0,0,0,1,0,.095,0,0,1])),[.55,.57,.6])}
chips=chips.filter(c=>(c.a+=dt)<2.5);for(const c of chips){c.v[1]-=9.81*dt;c.p=Q3.add(c.p,c.v,dt);const g=ground(c.p[0],c.p[2]);if(c.p[1]<g){c.p[1]=g;c.v=[c.v[0]*.5,-c.v[1]*.3,c.v[2]*.5]}
obj(post,6,mul(mul(T(...c.p),RY(c.a*9*c.s)),mul(RX(c.a*7),[c.s*.7,0,0,0,0,.05,0,0,0,0,1,0,0,0,0,1])),c.s>.9?[.8,.82,.85]:[.12,.12,.13])}
gl.enable(gl.BLEND);gl.uniform1f(U.mode,5);gl.uniform1f(U.time,now*.001);obj(waterB,water.length/3,T(0,LAKE.level,0),[0,0,0]);gl.disable(gl.BLEND);gl.uniform1f(U.mode,0);
const sp=Math.hypot(t.v[0],t.v[2]);
audioStep(dt);
if(!t.air&&sp>5&&dust.length<260&&!t.crash)for(const w of t.w.slice(2))dust.push({x:t.x+w.x*Math.cos(t.yaw)+w.z*Math.sin(t.yaw),y:t.y-.75,z:t.z-w.x*Math.sin(t.yaw)+w.z*Math.cos(t.yaw),a:0});
dust=dust.filter(d=>(d.a+=dt)<1.5);
gl.enable(gl.BLEND);gl.depthMask(false);gl.uniform1f(U.mode,2);gl.uniform3f(U.col,...(wet?[.85,.93,1]:[.66,.52,.38]));
gl.bindBuffer(34962,post);gl.vertexAttribPointer(0,3,5126,false,0,0);
for(const d of dust){gl.uniform1f(U.ps,H*(.7+d.a*3));gl.uniformMatrix4fv(U.M,false,T(d.x+.15,d.y+d.a*1.3,d.z));gl.drawArrays(0,0,1)}
gl.disable(gl.BLEND);gl.depthMask(true);
speedBlur(sp,W,H);drawGauge();
document.getElementById('info').textContent=`Air points ${t.pts} · ${race?TRACKS[race.k].name+' '+race.t.toFixed(1)+' s · checkpoint '+race.i+'/'+(TRACKS[race.k].p.length-1):note}${t.rev?' · CLUTCH '+Math.round(t.rev*100)+'%':''}${t.load?' · PRELOAD '+Math.round(t.load*100)+'%':''}${t.boost>0?' · BOOST':''}${t.msgT>0?' · '+t.msg:''}`;
drawMap();
requestAnimationFrame(frame)}
requestAnimationFrame(frame);
