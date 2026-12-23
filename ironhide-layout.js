// ---- MAP: Ironhide MX Park (all smooth slopes, no cliffs) ----
const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
const hash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5;return v-Math.floor(v)};
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),f=ease(x-i),g=ease(z-j);return(hash(i,j)*(1-f)+hash(i+1,j)*f)*(1-g)+(hash(i,j+1)*(1-f)+hash(i+1,j+1)*f)*g};
const HILL=[9999,9999,1,0];
const TRACKS=[{name:'Big Air Line',p:[[0,-8],[0,90],[0,190],[0,300]]},
{name:'Ironhide Nationals',p:[[-85,-40],[-90,110],[-90,240],[-130,285],[-180,250],[-170,60],[-215,40],[-250,90],[-250,180],[-250,270],[-295,280],[-298,140],[-298,0],[-285,-250],[-240,-285],[-210,-200],[-200,-60],[-160,-40],[-150,-250],[-100,-285],[-75,-220],[-85,-40]]},
{name:'Supercross',p:[[90,100],[190,100],[280,100],[296,118],[280,135],[190,135],[110,135],[94,152],[110,170],[190,170],[280,170],[296,188],[280,205],[190,205],[110,205],[94,222],[110,240],[190,240],[280,240],[296,258],[280,275],[190,275],[80,270],[68,180],[90,100]]},
{name:'Grand Desert Loop',p:[[0,-75],[0,-250],[0,-420],[-250,-480],[-500,-420],[-520,-100],[-480,250],[-500,500],[-200,520],[100,420],[350,480],[520,350],[430,80],[500,-200],[460,-480],[200,-500],[40,-380],[0,-75]]},
{name:'EnduroCross',p:[[80,-70],[140,-70],[205,-75],[205,-105],[140,-110],[90,-115],[95,-145],[200,-145],[190,-185],[110,-180],[65,-130],[80,-70]]}];
const smooth=p=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;for(let k=0;k<6;k++){const u=k/6;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*u+(2*a[q]-5*b[q]+4*c[q]-d[q])*u*u+(3*b[q]-a[q]-3*c[q]+d[q])*u*u*u)))}}o.push(p[p.length-1]);return o};
const LAKE={level:-.9,c:[[470,-40,55],[500,0,35]]};
const lakeIn=(x,z)=>Math.max(...LAKE.c.map(c=>c[2]-Math.hypot(x-c[0],z-c[1])));
// metal jumps: [x, z, heading, height, gap]; take-off, gap, then a matching landing ramp
const JUMPS=[];
// dirt jumps built into the ground: [x, z, heading, type]
const P=Math.PI/2,PROF={table:[[0,0],[5,.6],[10,2.6],[24,2.7],[36,0]],double:[[0,0],[4,.3],[8,1.2],[11,2.6],[14,0],[21,0],[24,2.2],[27,2],[40,0]],
triple:[[0,0],[5,.7],[11,3.2],[15,0],[21,1.7],[25,0],[30,2.6],[33,2.4],[48,0]],step:[[0,0],[6,.8],[11,2.6],[15,1],[20,3.6],[34,3.6],[52,0]],
big:[[0,0],[8,1],[16,4.8],[20,0],[34,0],[40,3.8],[45,3.5],[68,0]],whoops:[],rhythm:[],logs:[]},LEN={whoops:40,rhythm:54,logs:24};
for(const k in PROF)if(PROF[k].length)LEN[k]=PROF[k].at(-1)[0];
const DIRT=[[-36,20,0,'table'],[-36,80,0,'table'],[-36,145,0,'double'],[0,20,0,'double'],[0,85,0,'triple'],[0,165,0,'step'],[36,25,0,'big'],[36,120,0,'big'],[36,215,0,'table'],
[-90,15,0,'double'],[-90,90,0,'table'],[-90,165,0,'triple'],[-250,105,0,'table'],[-250,190,0,'double'],[-298,215,Math.PI,'double'],[-298,100,Math.PI,'step'],[-298,-60,Math.PI,'big'],
[125,100,P,'rhythm'],[215,100,P,'table'],[250,135,-P,'whoops'],[180,135,-P,'double'],[120,170,P,'triple'],[200,170,P,'double'],[255,205,-P,'rhythm'],[175,205,-P,'table'],[125,240,P,'whoops'],[200,240,P,'triple'],
[110,-70,P,'logs'],[165,-145,P,'logs'],[0,-190,Math.PI,'table'],[-480,180,0,'big']];
const MOUNDS=[[115,-225,18,4],[170,-265,24,6],[235,-225,16,3.5],[280,-280,28,8],[215,-295,20,-3],[100,-295,14,3]];
function dirtAt(x,z){let y=0;for(const [jx,jz,a,k] of DIRT){const dx=x-jx,dz=z-jz;if(Math.abs(dx)>75||Math.abs(dz)>75)continue;const L=LEN[k],f=dx*Math.sin(a)+dz*Math.cos(a),side=Math.abs(dx*Math.cos(a)-dz*Math.sin(a));if(f<0||f>L||side>10)continue;
let h=0;if(k==='whoops')h=.6*Math.abs(Math.sin(f*Math.PI/6));else if(k==='rhythm')h=1.1*Math.sin(f*Math.PI/10.8)**2;else if(k==='logs')h=.45*Math.max(0,Math.sin(f*Math.PI/6))**4;
else{const p=PROF[k];let i=1;while(p[i][0]<f)i++;h=p[i-1][1]+(p[i][1]-p[i-1][1])*(f-p[i-1][0])/(p[i][0]-p[i-1][0])}y=Math.max(y,h*ease((10-side)/4))}return y}
function jumpAt(x,z,[jx,jz,a,h,gap]){const dx=x-jx,dz=z-jz,f=dx*Math.sin(a)+dz*Math.cos(a),side=Math.abs(dx*Math.cos(a)-dz*Math.sin(a));
const L=h*4.2,L2=h*7;let y=0;
if(f>=-L&&f<=0)y=h*Math.pow((f+L)/L,1.6);else if(f>0&&f<h)y=h-f;else if(f>gap-h&&f<=gap)y=f-gap+h;else if(f>gap&&f<gap+L2)y=h*Math.pow(1-(f-gap)/L2,1.15);
return Math.max(0,Math.min(y,5+y-side))}
function ramps(x,z){let y=0;for(const j of JUMPS)if(Math.abs(x-j[0])<75&&Math.abs(z-j[1])<75)y=Math.max(y,jumpAt(x,z,j));return y}
// distance fields for the tracks
const DS=4,DN=501,FIELD=[],ARC=new Float32Array(DN*DN);
function stamp(){TRACKS.forEach((k,n)=>{const D=new Float32Array(DN*DN).fill(99),p=smooth(k.p);let run=0;
for(let s=1;s<p.length;s++){const a=p[s-1],b=p[s],ex=b[0]-a[0],ez=b[1]-a[1],l=ex*ex+ez*ez||1;
for(let j=Math.floor((Math.min(a[1],b[1])+640-24)/DS);j<=(Math.max(a[1],b[1])+640+24)/DS;j++)for(let i=Math.floor((Math.min(a[0],b[0])+640-24)/DS);i<=(Math.max(a[0],b[0])+640+24)/DS;i++){
if(i<0||j<0||i>=DN||j>=DN)continue;const x=i*DS-640-a[0],z=j*DS-640-a[1],u=Math.max(0,Math.min(1,(x*ex+z*ez)/l)),d=Math.hypot(x-ex*u,z-ez*u),q=j*DN+i;if(d<D[q]){D[q]=d;if(n===1)ARC[q]=run+u*Math.sqrt(l)}}run+=Math.sqrt(l)}FIELD[n]=D})}
function look4(D,x,z){const fx=Math.max(0,Math.min(DN-1.001,(x+640)/DS)),fz=Math.max(0,Math.min(DN-1.001,(z+640)/DS)),i=fx|0,j=fz|0,q=j*DN+i,u=fx-i,v=fz-j;return(D[q]*(1-u)+D[q+1]*u)*(1-v)+(D[q+DN]*(1-u)+D[q+DN+1]*u)*v}
const roadDist=(x,z)=>Math.min(...FIELD.map(D=>look4(D,x,z)));
function laneDist(x,z){let d=999;for(const [jx,jz,a,k] of DIRT){const dx=x-jx,dz=z-jz,f=Math.max(-12,Math.min(LEN[k]+20,dx*Math.sin(a)+dz*Math.cos(a)));d=Math.min(d,Math.hypot(dx-Math.sin(a)*f,dz-Math.cos(a)*f))}return d}
function biome(x,z){const out=ease((Math.max(Math.abs(x),Math.abs(z))-315)/70),w=ease((-x-250)/90),e=ease((x-300)/80);return [out*w*ease((60-z)/120),out*w*ease((z+60)/120),out*e]}
function shape(x,z){let h=7*(vn(x/120+5,z/120)-.5)+1.6*(vn(x/38,z/38)-.5);
const rd=roadDist(x,z),flat=Math.max(ease((30-laneDist(x,z))/18),ease((-Math.hypot(x,z+60)+110)/40),ease((26-rd)/14),ease((330-Math.max(Math.abs(x),Math.abs(z)))/40)*.8);h*=1-flat;
const [du,ca,fo]=biome(x,z),open=ease((rd-9)/30);
if(du){const p=(x*.8+z*.6)/75+vn(x/160,z/160)*2,q=p-Math.floor(p);h+=du*(q<.72?ease(q/.72):1-ease((q-.72)/.28))*13*(.25+.75*open)}
if(ca){const q=vn(x/90,z/90)*4,f=q-Math.floor(q);h+=ca*(Math.floor(q)+ease((f-.7)/.25))*7*open}
if(fo)h+=fo*5*vn(x/70,z/70)*open;
for(const [a,b,r,up] of MOUNDS){const d=Math.hypot(x-a,z-b);if(d<r)h+=up*ease(1-d/r)}
const L=lakeIn(x,z);if(L>-30){const k=ease((L+30)/30);h=h*(1-k)+(-2.2*ease(L/14))*k}
const m=rd;if(m<6)h-=.2*Math.exp(-((m-2)**2)/1.4);h+=dirtAt(x,z);
const e=Math.max(0,-x-570,x-570,Math.abs(z)-570);h+=Math.min(e*e*.008,22);
return h}
const onScan=()=>false;
