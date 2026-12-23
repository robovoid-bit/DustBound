const PADKEYS={0:'Space',1:'KeyR',3:'KeyC',4:'ShiftLeft',5:'KeyF',8:'KeyM',9:'Start',15:'KeyN'};
// controller menu: D-pad or left stick moves, A selects, B or Start closes
let padSel=null,padWait=0;const padWas={},SWATCH=['#e8541a','#1464d8','#d61f26','#19a34a','#f2c200','#e8e8e8','#20242b','#7b2ff7'];
function padMenu(g,dt){const B=i=>!!(g&&g.buttons[i]&&g.buttons[i].pressed),ax=i=>g?g.axes[i]||0:0;
PAD.lx=PAD.ly=PAD.rx=PAD.ry=PAD.gas=PAD.brake=0;
const hit=i=>{const on=B(i),edge=on&&!(i in PADKEYS?PAD.held[i]:padWas[i]);if(i in PADKEYS)PAD.held[i]=on;else padWas[i]=on;return edge};
for(const i in PADKEYS)if(+i>1&&+i!==9)PAD.held[i]=B(+i);
const ok=hit(0),back=hit(1),start=hit(9);
if(back||start){if(padSel)padSel.classList.remove('pad');padSel=null;menu(false);return}
const items=[...document.querySelectorAll('#menu button,#menu input')].filter(e=>e.getClientRects().length);
if(!items.includes(padSel)){if(padSel)padSel.classList.remove('pad');padSel=items[0];if(padSel)padSel.classList.add('pad')}
if(!padSel)return;
const dx=B(15)||ax(0)>.5?1:B(14)||ax(0)<-.5?-1:0,dy=B(13)||ax(1)>.5?1:B(12)||ax(1)<-.5?-1:0;
padWait-=dt;if(!dx&&!dy)padWait=0;
else if(padWait<=0){padWait=.22;
if(dx&&padSel.type==='range'){dx>0?padSel.stepUp(padSel.id==='dial'?10:5):padSel.stepDown(padSel.id==='dial'?10:5);padSel.dispatchEvent(new Event('input'));padSel.dispatchEvent(new Event('change'))}
else{const mid=e=>{const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},p=mid(padSel);let best=null,score=1e9;
for(const e of items){if(e===padSel)continue;const q=mid(e),along=(q[0]-p[0])*dx+(q[1]-p[1])*dy,off=Math.abs((q[0]-p[0])*dy)+Math.abs((q[1]-p[1])*dx);
if(along>4&&along+off*2.5<score){score=along+off*2.5;best=e}}
if(best){padSel.classList.remove('pad');padSel=best;best.classList.add('pad');best.scrollIntoView({block:'nearest'})}}}
if(ok){if(padSel.type==='color'){padSel.value=SWATCH[(SWATCH.indexOf(padSel.value)+1)%SWATCH.length];padSel.dispatchEvent(new Event('input'))}
else padSel.click()}}
function pollPad(dt){const g=[...(navigator.getGamepads?navigator.getGamepads():[])].find(p=>p&&p.connected);
const dz=v=>Math.abs(v||0)<.12?0:(v-Math.sign(v)*.12)/.88;
if(mapOpen){padMap(g,dt);return}
if(window.paused){padMenu(g,dt);return}
PAD.lx=g?dz(g.axes[0]):0;PAD.ly=g?dz(g.axes[1]):0;PAD.rx=g?dz(g.axes[2]):0;PAD.ry=g?dz(g.axes[3]):0;
PAD.gas=g&&g.buttons[7]?g.buttons[7].value:0;PAD.brake=g&&g.buttons[6]?g.buttons[6].value:0;
for(const i in PADKEYS){const on=!!(g&&g.buttons[i]&&g.buttons[i].pressed);if(on!==!!PAD.held[i]){PAD.held[i]=on;dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:PADKEYS[i]==='Start'?(window.loading?'Enter':'Escape'):PADKEYS[i]}))}}
}
