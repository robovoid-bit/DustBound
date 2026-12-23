const cv=document.getElementById('c'),gl=cv.getContext('webgl');
gl.getExtension('OES_standard_derivatives');gl.getExtension('OES_element_index_uint');
function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
const pr=gl.createProgram();
gl.attachShader(pr,sh(35633,`attribute vec3 p,an,ac,rg;uniform vec3 d[5],pivot,axis;uniform float bs;attribute vec2 au;varying vec2 vu;varying vec3 vn,vc;uniform mat4 VP,M;uniform float ps;varying vec3 w;void main(){vn=an;vc=ac;vu=au;vec3 o=p;float k=rg.y/200.;if(rg.x>.5&&rg.x<1.5)o+=d[0]*k;else if(rg.x>1.5&&rg.x<2.5)o+=d[1]*k;else if(rg.x>2.5&&rg.x<3.5)o+=d[2]*k;else if(rg.x>3.5)o+=d[3]*k;if(rg.z>.5){vec3 r=o-pivot;o=pivot+r*cos(bs)+cross(axis,r)*sin(bs)+axis*dot(axis,r)*(1.-cos(bs));}vec4 q=M*vec4(o,1.);w=q.xyz;gl_Position=VP*q;gl_PointSize=ps/gl_Position.w;}`));
gl.attachShader(pr,sh(35632,`#extension GL_OES_standard_derivatives:enable
precision highp float;varying vec3 w,vn,vc;uniform vec3 col,eye;uniform float mode,hz,tl,yw,sw,sh,time;uniform vec4 seg[13];uniform sampler2D leaf;varying vec2 vu;uniform float nf;
float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec3 fogc=vec3(.72,.73,.74);
if(mode>4.5){vec3 v=normalize(eye-w);float r=n2(w.xz*.6+time*.7)+n2(w.xz*1.7-time);
vec3 c=mix(vec3(.08,.26,.30),vec3(.55,.70,.85),pow(1.-max(v.y,0.),3.))+smoothstep(1.35,1.75,r)*.25;
gl_FragColor=vec4(mix(c,fogc,clamp((distance(w,eye)-110.)/250.,0.,1.)),.82);return;}
if(mode>3.5){gl_FragColor=vec4(0.,0.,0.,.38);return;}
if(mode>2.5){float y=gl_FragCoord.y/sh-hz-tl*(gl_FragCoord.x-sw*.5)/sh,az=yw-(gl_FragCoord.x-sw*.5)/sh*.95;
vec3 c=mix(fogc,vec3(.30,.50,.82),clamp(y*2.6,0.,1.));
float far=.05+.07*n2(vec2(az*4.,1.))+.02*n2(vec2(az*17.,3.));if(y<far)c=vec3(.52,.53,.62);
float near=.01+.07*n2(vec2(az*7.,9.))+.012*n2(vec2(az*31.,5.));if(y<near)c=vec3(.60,.50,.42);
gl_FragColor=vec4(c,1.);return;}
if(mode>1.5){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(col,.2*(1.-d));return;}
vec3 v=normalize(eye-w),n=normalize(cross(dFdx(w),dFdy(w))),s=normalize(vec3(-.5,.8,.35));if(dot(n,v)<0.)n=-n;
vec3 b=col;if(mode>.5&&mode<1.5){n=normalize(vn);b=vc*(.82+.22*n2(w.xz*1.3)+.14*n2(w.xz*6.));if(vu.x>-.5){vec4 lt=texture2D(leaf,vu);if(lt.a<.35)discard;b=vc*lt.rgb*1.45;}}
vec3 c=b*(mix(vec3(.45,.36,.28),vec3(.62,.68,.8),.5+.5*n.y)*.65+max(dot(n,s),0.)*.7);

if(mode<.5)c+=pow(max(dot(n,normalize(s+v)),0.),40.)*.22;
gl_FragColor=vec4(mix(c,fogc,clamp((distance(w,eye)-110.)/250.,0.,1.)*(1.-nf)),1.);}`));
gl.bindAttribLocation(pr,0,'p');gl.bindAttribLocation(pr,1,'an');gl.bindAttribLocation(pr,2,'ac');gl.bindAttribLocation(pr,4,'rg');gl.bindAttribLocation(pr,3,'au');gl.linkProgram(pr);gl.useProgram(pr);
const U={};for(const k of ['VP','M','col','eye','mode','ps','nf','hz','tl','yw','sw','sh','time','seg'])U[k]=gl.getUniformLocation(pr,k);
gl.enableVertexAttribArray(0);gl.enable(gl.DEPTH_TEST);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
// leaf and grass-blade textures, painted once
{const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');let n=7;const rnd=()=>(n=(n*16807)%2147483647)/2147483647;
g.strokeStyle='#8a7a5c';g.lineWidth=3;for(let i=0;i<9;i++){g.beginPath();g.moveTo(128,128);g.lineTo(30+rnd()*196,30+rnd()*196);g.stroke()}
for(let i=0;i<330;i++){const a=rnd()*6.283,r=Math.sqrt(rnd())*112,v=150+rnd()*105|0;g.save();g.translate(128+Math.cos(a)*r,128+Math.sin(a)*r);g.rotate(rnd()*6.283);g.fillStyle=`rgb(${v*.92|0},${v},${v*.82|0})`;
g.beginPath();g.ellipse(0,0,11+rnd()*5,4.5+rnd()*2,0,0,7);g.fill();g.strokeStyle='#0003';g.lineWidth=1;g.beginPath();g.moveTo(-10,0);g.lineTo(10,0);g.stroke();g.restore()}
for(let i=0;i<70;i++){const x=300+rnd()*168,h=90+rnd()*160,lean=(rnd()-.5)*90,v=150+rnd()*105|0;g.fillStyle=`rgb(${v},${v},${v*.8|0})`;g.beginPath();g.moveTo(x-5,256);g.quadraticCurveTo(x+lean*.2,256-h*.6,x+lean,256-h);g.quadraticCurveTo(x+lean*.3+3,256-h*.55,x+5,256);g.fill()}
gl.activeTexture(33988);const tx=gl.createTexture();gl.bindTexture(3553,tx);gl.texImage2D(3553,0,6408,6408,5121,c);gl.generateMipmap(3553);gl.texParameteri(3553,10241,9987);gl.texParameteri(3553,10242,33071);gl.texParameteri(3553,10243,33071);gl.activeTexture(33984);
gl.uniform1i(gl.getUniformLocation(pr,'leaf'),4)}
const buf=(d,t=34962)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,35044);return b};
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
const mesh={};for(const k in MODEL)mesh[k]=MODEL[k].map(m=>{const v=new Int16Array(bytes(m.v)),i=new Uint32Array(bytes(m.i));
const f=Float32Array.from(v,x=>x/1000);return{c:m.c,n:i.length,f,o:f.slice(),v:buf(f),i:buf(i,34963)}});
function upload(m){gl.bindBuffer(34962,m.v);gl.bufferData(34962,m.f,35048)}
function repair(){for(const m of mesh.body){m.f.set(m.o);upload(m)}}
function applyDents(){if(!dents.length)return;for(const m of mesh.body){const f=m.f,o=m.o;let changed=false;
for(let i=0;i<f.length;i+=3)for(const d of dents){const q=Math.hypot(o[i]-d.p[0],o[i+1]-d.p[1],o[i+2]-d.p[2]);if(q>1.3)continue;changed=true;
const k=d.k*(1-q/1.3)*(1+.6*Math.sin(o[i]*13+o[i+2]*9)*Math.sin(o[i+1]*11));for(let c=0;c<3;c++)f[i+c]=o[i+c]+Math.max(-.55,Math.min(.55,f[i+c]-o[i+c]+d.d[c]*k))}
if(changed)upload(m)}dents=[]}
function mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[j*4+i]+=a[k*4+i]*b[j*4+k];return o}
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],T=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];
const RX=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]};
const RY=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]};
const RZ=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]};
function draw(name,M){gl.uniformMatrix4fv(U.M,false,M);for(const m of mesh[name]){if(m.a){gl.enableVertexAttribArray(4);gl.bindBuffer(34962,m.a);gl.vertexAttribPointer(4,3,5121,false,0,0)}else gl.disableVertexAttribArray(4);gl.bindBuffer(34962,m.v);gl.vertexAttribPointer(0,3,5126,false,0,0);
gl.bindBuffer(34963,m.i);gl.uniform3fv(U.col,m.c);gl.drawElements(4,m.n,5125,0)}}

// ---- world ----
