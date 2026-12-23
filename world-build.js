const STEP=2.2,X0=-616,Z0=-616,NX=560,NZ=560,TILE=55;let HG=null,tiles=[];
function ground(x,z){if(!HG)return 0;const fx=Math.max(0,Math.min(NX-1.001,(x-X0)/STEP)),fz=Math.max(0,Math.min(NZ-1.001,(z-Z0)/STEP)),i=fx|0,j=fz|0,a=j*(NX+1)+i,u=fx-i,v=fz-j;
return Math.max((HG[a]*(1-u)+HG[a+1]*u)*(1-v)+(HG[a+NX+1]*(1-u)+HG[a+NX+2]*u)*v,ramps(x,z))}
async function buildMap(){const wait=()=>new Promise(r=>setTimeout(r));stamp();
const G=new Float32Array((NX+1)*(NZ+1));
for(let j=0;j<=NZ;j++){for(let i=0;i<=NX;i++)G[j*(NX+1)+i]=shape(X0+i*STEP,Z0+j*STEP);if(j%20==0){window.progress=.5*j/NZ;await wait()}}
HG=G;const at=(i,j)=>G[Math.max(0,Math.min(NZ,j))*(NX+1)+Math.max(0,Math.min(NX,i))],N=[],C=[];
for(let j=0;j<=NZ;j++){for(let i=0;i<=NX;i++){const x=X0+i*STEP,z=Z0+j*STEP,y=at(i,j),nx=at(i-1,j)-at(i+1,j),nz=at(i,j-1)-at(i,j+1),l=Math.hypot(nx,2*STEP,nz);N.push([nx/l,2*STEP/l,nz/l]);
let c=[.55,.40,.22];const mix=(d,k)=>c=c.map((v,q)=>v+(d[q]-v)*k);
mix([.33,.42,.17],ease((vn(x/55,z/55)-.42)*4));mix([.66,.50,.31],ease((vn(x/26+9,z/26)-.6)*5));mix([.50,.46,.40],ease((y-20)/9));
const rd=roadDist(x,z),m=look4(FIELD[1],x,z),B=biome(x,z);mix([.80,.62,.36],B[0]);mix(y%7>3.5?[.55,.25,.16]:[.72,.40,.24],B[1]);mix([.22,.32,.14],B[2]);mix([.62,.43,.26],ease((8-rd)/2));mix([.40,.23,.13],ease((12-m)/2));mix([.52,.33,.19],ease((9-laneDist(x,z))/3));mix([.40,.24,.13],Math.min(1,dirtAt(x,z)));
const L=lakeIn(x,z);mix([.30,.24,.15],ease((L+5)/6));
const rut=rd<6?.26*Math.max(0,1-Math.abs(rd-2)*.8)+.05*(vn(x*1.7,z*1.7)-.5):0,n=.9+.2*vn(x*.5,z*.5)-rut;C.push(c.map(v=>v*n))}
if(j%20==0){window.progress=.5+.25*j/NZ;await wait()}}
const bins=new Map,bin=(x,z)=>{const k=Math.floor(x/TILE)+','+Math.floor(z/TILE);if(!bins.has(k))bins.set(k,{x:(Math.floor(x/TILE)+.5)*TILE,z:(Math.floor(z/TILE)+.5)*TILE,d:[]});return bins.get(k).d};
for(let j=0;j<NZ;j++){const Z=Z0+j*STEP;for(let i=0;i<NX;i++){const d=bin(X0+i*STEP,Z),a=j*(NX+1)+i;for(const q of [a,a+1,a+NX+2,a,a+NX+2,a+NX+1]){const n=N[q],c=C[q];d.push(X0+q%(NX+1)*STEP,G[q],Z0+(q/(NX+1)|0)*STEP,n[0],n[1],n[2],c[0],c[1],c[2],-1,-1)}}if(j%40==0){window.progress=.75+.13*j/NZ;await wait()}}
function tris(d,pts,col){const [a,b,c]=pts,e=Q3.add(b,a,-1),f=Q3.add(c,a,-1);let n=Q3.norm(Q3.cross(e,f));if(n[1]<0)n=n.map(v=>-v);for(const p of pts)d.push(...p,...n,...col,-1,-1)}
// ---- foliage: leaf-textured cards on real trunks ----
function card(d,c,a,b,n,col,u0){for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])d.push(c[0]+a[0]*i+b[0]*j,c[1]+a[1]*i+b[1]*j,c[2]+a[2]*i+b[2]*j,...n,...col,u0+(i+1)*.248+.002,.99-(j+1)*.49)}
function limb(d,p,q,r0,r1,col){const u=Q3.norm(Q3.cross(Q3.add(q,p,-1),[.3,.1,.9])),w=Q3.norm(Q3.cross(Q3.add(q,p,-1),u));
for(let k=0;k<5;k++){const pt=(o,r,m)=>{const a=m*1.2566;return[0,1,2].map(i=>o[i]+(u[i]*Math.cos(a)+w[i]*Math.sin(a))*r)};const A=pt(p,r0,k),B=pt(p,r0,k+1),C=pt(q,r1,k+1),D=pt(q,r1,k);tris(d,[A,B,C],col);tris(d,[A,C,D],col)}}
function tree(x,y,z,s,pine,seed){const d=bin(x,z),R=i=>hash(seed,i),bark=[.27,.19,.13],tint=R(1);
limb(d,[x,y,z],[x,y+s*(pine?.95:.55),z],s*.04,s*(pine?.008:.022),bark);
if(pine){for(let k=0;k<8;k++){const h=.2+k*.1,rad=.34*(1-k/9);for(let m=0;m<5;m++){const a=m*1.2566+k*.7+R(k),o=[Math.cos(a),0,Math.sin(a)],sh=.7+k*.05;
card(d,[x+o[0]*s*rad*.55,y+s*(h+.03),z+o[2]*s*rad*.55],o.map((v,i)=>(i===1?-.35:v)*s*rad*.62),[-o[2]*s*rad*.55,s*.02,o[0]*s*rad*.55],Q3.norm([o[0],.8,o[2]]),[.16*sh+tint*.05,.30*sh+tint*.04,.17*sh],0)}}
card(d,[x,y+s*1.0,z],[s*.07,0,0],[0,s*.1,0],[0,1,0],[.2,.34,.19],0);return}
for(let k=0;k<4;k++){const a=k*1.57+R(k)*1.2;limb(d,[x,y+s*(.34+k*.05),z],[x+Math.cos(a)*s*.24,y+s*(.62+R(k+9)*.14),z+Math.sin(a)*s*.24],s*.016,s*.004,bark)}
for(let k=0;k<44;k++){const a=R(k*3+20)*6.283,v=R(k*3+21)*2-1,rr=Math.cbrt(R(k*3+22)),q=Math.sqrt(1-v*v)*rr,p=[Math.cos(a)*q*.36,v*rr*.27,Math.sin(a)*q*.36];
const b=R(k+200)*6.283,t1=[Math.cos(b)*.12*s,(R(k+300)-.5)*.14*s,Math.sin(b)*.12*s],t2=Q3.norm(Q3.cross(t1,[p[0],p[1]+.3,p[2]])).map(v=>v*.11*s),sh=.78+p[1]*1.1;
card(d,[x+p[0]*s,y+s*(.73+p[1]),z+p[2]*s],t1,t2,Q3.norm([p[0],p[1]+.18,p[2]]),[(.24+tint*.14)*sh,(.40+tint*.06)*sh,.16*sh],0)}}
function bush(x,y,z,s,seed){const d=bin(x,z);for(let k=0;k<9;k++){const a=hash(seed,k)*6.283,q=hash(seed,k+40)*.5*s,b=hash(seed,k+80)*6.283,sh=.75+hash(seed,k+9)*.4;
card(d,[x+Math.cos(a)*q,y+s*(.22+hash(seed,k+20)*.3),z+Math.sin(a)*q],[Math.cos(b)*s*.38,0,Math.sin(b)*s*.38],[-Math.sin(b)*s*.1,s*.3,Math.cos(b)*s*.1],Q3.norm([Math.cos(a),1.1,Math.sin(a)]),[.32*sh,.41*sh,.19*sh],0)}}
function tuft(x,y,z,s,a,col){const d=bin(x,z);for(let k=0;k<3;k++){const b=a+k*1.047;card(d,[x,y+s*.42,z],[Math.cos(b)*s*.6,0,Math.sin(b)*s*.6],[0,s*.46,0],[0,1,0],col,.5)}}

function add(v,x,y,z,sx,sy,sz,rot,col){const d=bin(x,z),c=Math.cos(rot),s=Math.sin(rot);for(let i=0;i<v.length;i+=9)tris(d,[0,3,6].map(k=>{const a=v[i+k]*sx,b=v[i+k+2]*sz;return[x+a*c+b*s,y+v[i+k+1]*sy,z-a*s+b*c]}),col)}
// steel decks, braces and yellow lips
for(const jp of JUMPS){const [jx,jz,a,h,gap]=jp,d=bin(jx,jz),S=Math.sin(a),Cs=Math.cos(a);
const pt=(f,s)=>{const x=jx+S*f+Cs*s,z=jz+Cs*f-S*s;return[x,Math.max(jumpAt(x,z,jp),ground(x,z)-ramps(x,z)*0)+.07,z]};
const strip=(f0,f1)=>{for(let f=f0,n=0;f<f1-.01;f+=1,n++){const g=Math.min(f1,f+1);for(const [s0,s1,col] of [[-5,5,n%2?[.55,.58,.62]:[.44,.47,.51]],[-5,-4.6,[.95,.72,.08]],[4.6,5,[.95,.72,.08]]]){
const up=s1-s0<1?.03:0,P=[pt(f,s0),pt(f,s1),pt(g,s1),pt(g,s0)].map(p=>[p[0],p[1]+up,p[2]]);tris(d,[P[0],P[1],P[2]],col);tris(d,[P[0],P[2],P[3]],col)}
for(const s of [-1,1]){const P=[pt(f,s*5),pt(g,s*5),pt(g,s*(5+jumpAt(...pt(g,0).filter((_,i)=>i!==1),jp))),pt(f,s*(5+jumpAt(...pt(f,0).filter((_,i)=>i!==1),jp)))];const col=n%3?[.20,.22,.25]:[.80,.20,.08];tris(d,[P[0],P[1],P[2]],col);tris(d,[P[0],P[2],P[3]],col)}}};
strip(-h*4.2,h);strip(gap-h,gap+h*7)}
const cube=[];for(const [a,b,c,e] of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]){const q=i=>[(i&1)-.5,(i>>1&1),(i>>2&1)-.5];cube.push(...q(a),...q(b),...q(c),...q(a),...q(c),...q(e))}
const rock=[];{const T=[[1,0,0],[0,0,1],[-1,0,0],[0,0,-1]];for(let i=0;i<4;i++)rock.push(...T[i],...T[(i+1)%4],0,.9,0,...T[(i+1)%4],...T[i],0,-.4,0)}
const trees=TREES.map(t=>({b:t.b.map(v=>v/1000),l:t.l.map(v=>v/1000)}));
COL.clear();let nt=0,nb=0,nr=0;for(let i=0;i<90000&&(nt<750||nb<2600||nr<350);i++){const x=(hash(i,1)-.5)*1180,z=(hash(i,2)-.5)*1180,q=hash(i,3);
if(onScan(x,z)||roadDist(x,z)<14||laneDist(x,z)<16||lakeIn(x,z)>-4||Math.hypot(x,z+60)<100)continue;const y=ground(x,z),B=biome(x,z),forest=B[0]+B[1]<.3&&(B[2]>.5||(vn(x/80+3,z/80)>.62&&Math.max(Math.abs(x),Math.abs(z))>310));
if(nt<750&&forest){nt++;const h=5+q*6;solid(x,z,Math.max(.3,h*.05),y+h);tree(x,y-.15,z,h,B[2]>.5||hash(i,5)<.3,i)}
else if(nr<350&&q<.12){nr++;const s=.3+q*6;if(s>.5)solid(x,z,s*.75,y+s*.75);add(rock,x,y-.15*s,z,s,s,s,q*90,[.52,.47,.40])}else if(nb<2600){nb++;const s=.6+q;bush(x,y-.05,z,s*1.1,i)}}
for(let i=0,n=0;i<60000&&n<13000;i++){const x=(hash(i,31)-.5)*1100,z=(hash(i,32)-.5)*1100;if(vn(x/17,z/17)<.42||roadDist(x,z)<7||laneDist(x,z)<9||lakeIn(x,z)>-2||Math.hypot(x,z+60)<60)continue;
const B=biome(x,z);if(B[0]+B[1]>.35)continue;n++;const q=hash(i,33),dry=vn(x/55,z/55)<.5;tuft(x,ground(x,z)-.05,z,.35+q*.45,q*6,dry?[.62,.52,.27]:[.36,.47,.18])}
// track dressing: tyre stacks and flags along the race tracks
for(const n of [0,1,2,3]){const p=smooth(TRACKS[n].p);for(let i=1;i<p.length-1;i+=2){const a=p[i-1],b=p[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ox=(b[1]-a[1])/l,oz=(a[0]-b[0])/l;
for(const s of [-13,13]){const x=p[i][0]+ox*s,z=p[i][1]+oz*s;if(roadDist(x,z)<11||laneDist(x,z)<10||lakeIn(x,z)>-3)continue;const y=ground(x,z);
solid(x,z,i%4===1?.2:.65,y+(i%4===1?3:1.3));if(i%4===1){add(cube,x,y,z,.12,3.4,.12,0,[.8,.8,.82]);add(cube,x,y+2.3,z,1.3,1,.08,Math.atan2(ox,oz),[[.95,.45,.05],[.1,.35,.85],[.9,.1,.1]][(i>>2)%3])}
else for(let k=0;k<3;k++)add(cube,x,y+k*.42,z,1.1,.38,1.1,k*.7,k===2?[.92,.92,.92]:[.09,.09,.1])}}}
// paddock: grandstands, transporters and tents beside the start
const prop=(x,z,w,h,l,col,rot=0,lift=0)=>{const c=Math.cos(rot),n=Math.sin(rot);if(roadDist(x,z)<8||laneDist(x,z)<9)return;if(lift<2){const long=Math.max(w,l),r=Math.max(.2,Math.min(w,l)/2),n2=Math.ceil(long/(r*1.6));for(let k=0;k<n2;k++){const o=n2<2?0:(k/(n2-1)-.5)*Math.max(0,long-2*r),a=w>l?o:0,b=w>l?0:o;solid(x+a*c+b*n,z-a*n+b*c,r,ground(x,z)+lift+h)}}let y=ground(x,z);for(const a of [-w/2,w/2])for(const b of [-l/2,l/2])y=Math.min(y,ground(x+a*c+b*n,z-a*n+b*c));add(cube,x,y+lift-(lift?0:.1),z,w,h+(lift?0:.1),l,rot,col)};
for(const [x,z,r] of [[55,-45,1.57],[55,-100,1.57],[-70,-55,1.57]])for(let k=0;k<5;k++){const o=k*1.3,X=x+(r?-o:0),Z=z+(r?0:o);prop(X,Z,24,1+k*.9,1.3,k%2?[.20,.35,.70]:[.75,.77,.80],r);if(k===4){prop(X,Z,25,.3,6,[.85,.2,.1],r,9);const c=Math.cos(r),n=Math.sin(r);for(const a of [-12,0,12])prop(X+a*c,Z-a*n,.3,9.1,.3,[.45,.47,.5],r)}}
for(let k=0;k<5;k++){const x=-68+k*9;prop(x,-135,3.2,3.4,13,k%2?[.93,.93,.95]:[.12,.13,.16],0,1);prop(x,-125.5,3,2.6,3,[.85,.2,.1],0,.6);
for(const dz of [-140,-138,-131,-125])for(const dx of [-1.4,1.4])prop(x+dx,dz,.55,1.15,1.1,[.05,.05,.06]);
prop(x,-108,5,.35,5,[[.95,.45,.05],[.1,.35,.85],[.9,.1,.1],[.95,.95,.95],[.1,.1,.1]][k],0,3);for(const s of [-2.3,2.3])prop(x+s,-108,.18,3,.18,[.5,.5,.5])}
for(const k of TRACKS)for(const [p,q] of [[k.p[0],k.p[1]],[k.p.at(-1),k.p.at(-2)]]){const a=Math.atan2(q[0]-p[0],q[1]-p[1]);for(const o of [-6,6]){const x=p[0]+o*Math.cos(a),z=p[1]-o*Math.sin(a);if(roadDist(x,z)>4.5&&laneDist(x,z)>4.5)solid(x,z,.25,ground(x,z)+5)}}
window.progress=.95;await wait();
for(const b of bins.values())tiles.push({x:b.x,z:b.z,n:b.d.length/11,b:buf(new Float32Array(b.d))});
reset(-85,-40,0);camYaw=0;window.progress=1;window.mapReady=true}
function drawTiles(){gl.uniformMatrix4fv(U.M,false,I);gl.uniform1f(U.mode,1);gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);gl.enableVertexAttribArray(3);
for(const q of tiles){if(!satShot&&Math.hypot(q.x-t.x,q.z-t.z)>370)continue;gl.bindBuffer(34962,q.b);gl.vertexAttribPointer(0,3,5126,false,44,0);gl.vertexAttribPointer(1,3,5126,false,44,12);gl.vertexAttribPointer(2,3,5126,false,44,24);gl.vertexAttribPointer(3,2,5126,false,44,36);gl.drawArrays(4,0,q.n)}
gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);gl.disableVertexAttribArray(3)}
// scenery meshes: scrub bush and power pole
const tri=[];for(let i=0;i<70;i++){const a=i*2.4,r=.15+(i*37%70)/100,y=.15+(i*53%60)/90,x=Math.cos(a)*r,z=Math.sin(a)*r;
tri.push(x,y,z,x*.4,0,z*.4,x+.3*Math.sin(a*3),y+.2,z+.3*Math.cos(a*5))}
const pole=[];for(const [x0,x1,y0,y1] of [[-.12,.12,0,9],[-1.1,1.1,8.2,8.4]])pole.push(x0,y0,0,x1,y0,0,x1,y1,0,x0,y0,0,x1,y1,0,x0,y1,0);
const bush=buf(new Float32Array(tri)),poleB=buf(new Float32Array(pole));
const shadow=buf(new Float32Array([-1.3,0,-2.6,1.3,0,-2.6,1.3,0,2.6,-1.3,0,-2.6,1.3,0,2.6,-1.3,0,2.6]));
function obj(b,n,M,c){gl.uniformMatrix4fv(U.M,false,M);gl.uniform3fv(U.col,c);gl.bindBuffer(34962,b);gl.vertexAttribPointer(0,3,5126,false,0,0);gl.drawArrays(4,0,n)}
const water=[];for(const [x,z,r] of LAKE.c)for(let i=0;i<32;i++){const a=i/32*6.2832,b=(i+1)/32*6.2832;water.push(x,0,z,x+Math.cos(a)*r,0,z+Math.sin(a)*r,x+Math.cos(b)*r,0,z+Math.sin(b)*r)}
const waterB=buf(new Float32Array(water));
