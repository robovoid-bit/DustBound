let race=null,best={},note='Drive through a green arch to start a timed run',wet=0;
const head=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
const COL=new Map();
function solid(x,z,r,top){const k=Math.floor(x/10)+','+Math.floor(z/10);if(!COL.has(k))COL.set(k,[]);COL.get(k).push([x,z,r,top])}
function collide(){const Z=axes(t.q)[2],l=Math.hypot(Z[0],Z[2])||1,fx=Z[0]/l,fz=Z[2]/l,vr=VEH.bike?.45:HW+.1;
for(const o of VEH.bike?[.8,0,-.8]:[AX,0,-AX]){const px=t.x+fx*o,pz=t.z+fz*o,ci=Math.floor(px/10),cj=Math.floor(pz/10);
for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++)for(const [x,z,r,top] of COL.get(i+','+j)||[]){const dx=t.x+fx*o-x,dz=t.z+fz*o-z,d=Math.hypot(dx,dz),pen=r+vr-d;if(pen<=0||d<.001||t.y-.8>top)continue;
const nx=dx/d,nz=dz/d,vn=t.v[0]*nx+t.v[2]*nz;t.x+=nx*pen;t.z+=nz*pen;if(vn>=0)continue;
kick([fx*o*.5,0,fz*o*.5],[-vn*1.15*nx,0,-vn*1.15*nz]);if(-vn>7)impact([0,0,o],toL(t.A,[nx,0,nz]),-vn)}}}
function raceStep(dt){if(race){race.t+=dt;const p=TRACKS[race.k].p,q=p[race.i];
if(Math.hypot(t.x-q[0],t.z-q[1])<(race.i===p.length-1?8:11)){if(++race.i===p.length){const n=TRACKS[race.k].name,first=!best[n],rec=first||race.t<best[n];if(rec)best[n]=race.t;
note=`${n} finished: ${race.t.toFixed(1)} s${rec?' (best)':', best '+best[n].toFixed(1)+' s'}`;race=null}}}
TRACKS.forEach((k,n)=>{if(Math.hypot(t.x-k.p[0][0],t.z-k.p[0][1])<6&&(!race||race.k!==n||race.i===1))race={k:n,i:1,t:0}})}
function arch(p,a,col,stripes){const y=ground(p[0],p[1]);for(const x of [-6,6]){const q=[p[0]+x*Math.cos(a),p[1]-x*Math.sin(a)];obj(post,6,mul(mul(T(q[0],ground(...q),q[1]),RY(a)),[1.4,0,0,0,0,1.7,0,0,0,0,1,0,0,0,0,1]),col)}
for(let i=0;i<8;i++)obj(post,6,mul(mul(T(p[0],y+4.3,p[1]),RY(a)),mul(T(-5.25+i*1.5,0,0),[5,0,0,0,0,.3,0,0,0,0,1,0,0,0,0,1])),stripes&&i%2?[.95,.95,.95]:col)}
let satShot=false;
// ---- Fortnite-style minimap, compass and full map (map "north" = +z) ----
const map=document.getElementById('mini').getContext('2d'),compass=document.getElementById('compass').getContext('2d');
const full=document.getElementById('full'),fc=full.getContext('2d'),HALF=600,TEX=1024;
let sat=null,waypoint=null,mapOpen=false,cursor={u:450,v:450},padA=false;
const uv=(x,z,size)=>[(HALF-x)/(2*HALF)*size,(HALF-z)/(2*HALF)*size];
// photograph the real world from straight above, once
function satellite(){satShot=true;cv.width=cv.height=TEX;gl.viewport(0,0,TEX,TEX);gl.clearColor(.45,.36,.24,1);gl.clear(16640);
gl.uniformMatrix4fv(U.VP,false,[-1/HALF,0,0,0, 0,0,-1/200,0, 0,1/HALF,0,0, 0,0,0,1]);gl.uniform3f(U.eye,0,900,0);gl.uniform1f(U.nf,1);drawTiles();gl.uniform1f(U.nf,0);
sat=document.createElement('canvas');sat.width=sat.height=TEX;const g=sat.getContext('2d');g.drawImage(cv,0,0);satShot=false;
g.fillStyle='#2b78a0';for(const c of LAKE.c){g.beginPath();g.arc(...uv(c[0],c[1],TEX),c[2]/(2*HALF)*TEX,0,7);g.fill()}
g.lineJoin=g.lineCap='round';for(const k of TRACKS){g.beginPath();for(const p of k.p)g.lineTo(...uv(p[0],p[1],TEX));g.strokeStyle='#5a3d22';g.lineWidth=7;g.stroke();g.strokeStyle='#e3bd82';g.lineWidth=3;g.stroke()}
g.strokeStyle='#ffffff22';g.lineWidth=1;for(let i=1;i<8;i++){g.beginPath();g.moveTo(i*TEX/8,0);g.lineTo(i*TEX/8,TEX);g.moveTo(0,i*TEX/8);g.lineTo(TEX,i*TEX/8);g.stroke()}}
function dot(g,x,y,r,col){g.fillStyle=col;g.strokeStyle='#0f172a';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke()}
function arrow(g,x,y,a,s){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#fff';g.strokeStyle='#0f172a';g.lineWidth=2.5;g.beginPath();g.moveTo(0,-s);g.lineTo(s*.72,s*.8);g.lineTo(0,s*.35);g.lineTo(-s*.72,s*.8);g.closePath();g.fill();g.stroke();g.restore()}
function dashed(g,a,b){g.setLineDash([6,5]);g.strokeStyle='#38bdf8';g.lineWidth=2.5;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.setLineDash([])}
function drawMap(){if(!sat)return;if(waypoint&&Math.hypot(t.x-waypoint.x,t.z-waypoint.z)<18)waypoint=null;
const W=220,H=W/2,ppm=W/260,g=map,heading=-t.yaw;g.clearRect(0,0,W,W);g.fillStyle='#4a3b27';g.fillRect(0,0,W,W);
g.save();g.translate(H,H);g.rotate(t.yaw);const k=2*HALF/TEX*ppm;g.scale(k,k);const p=uv(t.x,t.z,TEX);g.drawImage(sat,-p[0],-p[1]);g.restore();
const near=(x,z)=>{const dx=(t.x-x)*ppm,dy=(t.z-z)*ppm,c=Math.cos(t.yaw),s=Math.sin(t.yaw);let X=dx*c-dy*s,Y=dx*s+dy*c;const d=Math.hypot(X,Y),m=H-14;if(d>m){X*=m/d;Y*=m/d}return[H+X,H+Y]};
if(race){const q=TRACKS[race.k].p[race.i];dot(g,...near(q[0],q[1]),6,'#ffd23f')}
if(waypoint){const q=near(waypoint.x,waypoint.z);dashed(g,[H,H],q);dot(g,...q,6,'#38bdf8')}
arrow(g,H,H,0,11);
const c=compass,deg=((heading*57.2958)%360+360)%360;c.clearRect(0,0,220,22);c.textAlign='center';c.textBaseline='middle';
for(let d=0;d<360;d+=15){const off=((d-deg+540)%360)-180;if(Math.abs(off)>70)continue;const n={0:'N',45:'NE',90:'E',135:'SE',180:'S',225:'SW',270:'W',315:'NW'}[d];
c.fillStyle=n?'#fff':'#94a3b8';c.font=`${n?800:600} ${n?12:9}px system-ui`;c.fillText(n||d,110+off*1.55,12)}c.fillStyle='#38bdf8';c.fillRect(109,0,2,5);
if(mapOpen)drawFull()}
function drawFull(){const S=full.width,g=fc;g.drawImage(sat,0,0,S,S);const me=uv(t.x,t.z,S);
g.textAlign='center';g.textBaseline='middle';g.font='800 14px system-ui';
for(const k of [...TRACKS.map(k=>({n:k.name,p:k.p[0]})),{n:'Lake',p:[LAKE.x,LAKE.z]}]){const q=uv(k.p[0],k.p[1],S);dot(g,...q,5,'#4ade80');g.lineWidth=4;g.strokeStyle='#0f172ad0';g.strokeText(k.n.toUpperCase(),q[0],q[1]-15);g.fillStyle='#fff';g.fillText(k.n.toUpperCase(),q[0],q[1]-15)}
if(waypoint){const q=uv(waypoint.x,waypoint.z,S);dashed(g,me,q);dot(g,...q,9,'#38bdf8')}
arrow(g,...me,-t.yaw,14);
if(padA){g.strokeStyle='#fff';g.lineWidth=2;const{u,v}=cursor;g.beginPath();g.arc(u,v,11,0,7);g.moveTo(u-18,v);g.lineTo(u+18,v);g.moveTo(u,v-18);g.lineTo(u,v+18);g.stroke()}}
function setPoint(u,v){const S=full.width,x=HALF-u/S*2*HALF,z=HALF-v/S*2*HALF;waypoint=waypoint&&Math.hypot(waypoint.x-x,waypoint.z-z)<35?null:{x,z}}
function toggleMap(open=!mapOpen){if(window.loading||!sat||(open&&window.paused&&!mapOpen))return;mapOpen=open;window.paused=open;for(const k in K)K[k]=false;document.getElementById('fullmap').style.display=open?'flex':'none';
const p=uv(t.x,t.z,full.width);cursor={u:p[0],v:p[1]};if(open)drawFull()}
full.onclick=e=>{const r=full.getBoundingClientRect();padA=false;setPoint((e.clientX-r.left)/r.width*full.width,(e.clientY-r.top)/r.height*full.height)};
document.getElementById('mini').onclick=()=>toggleMap(true);document.getElementById('closemap').onclick=()=>toggleMap(false);
addEventListener('keydown',e=>{if(e.code==='KeyM'||e.code==='Tab'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)toggleMap()}else if(mapOpen){e.stopImmediatePropagation();if(e.code==='Escape')toggleMap(false)}},true);
let padHeld=false;
function padMap(g,dt){const B=i=>!!(g&&g.buttons[i]&&g.buttons[i].pressed),ax=i=>g&&Math.abs(g.axes[i])>.15?g.axes[i]:0;
if(ax(0)||ax(1)){padA=true;cursor.u=Math.max(0,Math.min(full.width,cursor.u+ax(0)*420*dt));cursor.v=Math.max(0,Math.min(full.height,cursor.v+ax(1)*420*dt))}
const a=B(0);if(a&&!padHeld){padA=true;setPoint(cursor.u,cursor.v)}padHeld=a;
const view=B(8),b=B(1),st=B(9);if((view&&!PAD.held[8])||(b&&!PAD.held[1])||(st&&!PAD.held[9]))toggleMap(false);for(const i in PADKEYS)PAD.held[i]=B(+i)}
const post=buf(new Float32Array([-.15,0,0,.15,0,0,.15,3,0,-.15,0,0,.15,3,0,-.15,3,0]));
