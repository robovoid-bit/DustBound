// ---- gauges ----
const gc=document.getElementById('gauge').getContext('2d');
function drawGauge(){const g=gc,TAU=Math.PI/180,ang=v=>(90+v*30)*TAU;g.clearRect(0,0,380,300);
const disc=(x,y,r)=>{g.fillStyle='rgba(12,13,15,.68)';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=3;g.stroke()};
const arc=(x,y,r,a,b,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,a,b);g.stroke()};
const txt=(s,x,y,px,c='#ddd')=>{g.fillStyle=c;g.font=`700 ${px}px system-ui`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)};
const needle=(x,y,a,len,hub)=>{g.strokeStyle='#e4251b';g.lineWidth=5;g.beginPath();g.moveTo(x-Math.cos(a)*14,y-Math.sin(a)*14);g.lineTo(x+Math.cos(a)*len,y+Math.sin(a)*len);g.stroke();g.fillStyle='#050505';g.beginPath();g.arc(x,y,hub,0,7);g.fill()};
const cx=215,cy=150,R0=136;disc(cx,cy,R0);arc(cx,cy,110,ang(6.5),ang(8.6),26,'rgba(190,30,25,.75)');
for(let v=0;v<=9;v+=.5){const a=ang(v),l=v%1?7:14;g.strokeStyle='#eee';g.lineWidth=v%1?2:3;g.beginPath();g.moveTo(cx+Math.cos(a)*(R0-6),cy+Math.sin(a)*(R0-6));g.lineTo(cx+Math.cos(a)*(R0-6-l),cy+Math.sin(a)*(R0-6-l));g.stroke();
if(v%2===0)txt(v,cx+Math.cos(a)*100,cy+Math.sin(a)*100,24)}
const health=t.w.filter(w=>!w.off).length/4;arc(cx,cy,R0+9,.12,1.57,11,'rgba(0,0,0,.6)');arc(cx,cy,R0+9,1.57-1.45*health,1.57,7,health<1?'#f0a020':'#eee');
needle(cx,cy,ang(rpm/1000),R0-14,25);
const kmh=Math.hypot(t.v[0],t.v[2])*3.6;txt(mph?'MPH':'KM/H',cx,cy+45,19,'#bbb');txt(Math.round(mph?kmh*.6214:kmh),cx,cy+78,38,'#fff');
g.fillStyle='rgba(20,21,24,.95)';g.beginPath();g.roundRect(292,118,84,66,30);g.fill();g.strokeStyle='#777';g.lineWidth=3;g.stroke();
txt(t.v[0]*Math.sin(t.yaw)+t.v[2]*Math.cos(t.yaw)<-1?'R':gear,334,153,46,'#fff');
disc(56,222,54);txt('0',30,232,18);txt('1',70,188,18);txt('BOOST',56,258,11,'#999');needle(56,222,(155+125*Math.max(t.rev,Math.min(1,t.boost)))*TAU,42,10);
if(t.air)txt('AIR',48,128,17,'#ffcc33');else if(K.Space)txt('BRAKE',48,128,17,'#ff5a3c')}
// ---- FM radio (live internet streams) ----
const STATIONS=[[88.6, 'Channel X', 'https://mediaworks.streamguys1.com/chx_net_icy'], [89.5, 'SomaFM Groove Salad', 'https://ice5.somafm.com/groovesalad-128-mp3'], [90.6, 'The Rock', 'https://digitalstreams.mediaworks.nz/rock_net_icy'], [92.6, 'RNZ Concert', 'https://radionz-ice.streamguys1.com/concert.mp3'], [93.4, 'The Breeze', 'https://mediaworks.streamguys1.com/breeze-akl-high_icy'], [95.4, 'SomaFM Drone Zone', 'https://ice5.somafm.com/dronezone-128-mp3'], [96.8, 'George FM', 'https://mediaworks.streamguys1.com/george_net_icy'], [98.2, 'SomaFM Lush', 'https://ice5.somafm.com/lush-128-mp3'], [99.0, 'Radio Hauraki', 'https://ais-nzme.streamguys1.com/nz_009_aac'], [101.3, 'RNZ National', 'https://radionz-ice.streamguys1.com/national.mp3'], [102.6, 'The Hits', 'https://ais-nzme.streamguys1.com/nz_005_aac'], [104.1, 'SomaFM DEF CON Radio', 'https://ice5.somafm.com/defcon-128-mp3'], [105.4, 'ZM', 'https://ais-nzme.streamguys1.com/nz_008_aac'], [106.7, 'World FM NZ', 'http://worldfm.nz:8882/worldfm.mp3'], [107.5, '95bFM', 'http://streams.95bfm.com/stream95']];
const radio=new Audio();radio.volume=.6;let station=0,playing=false;
const $=id=>document.getElementById(id);
function showRadio(status){const s=STATIONS[station];$('freq').textContent=s[0].toFixed(1);$('sname').textContent=s[1];if(status)$('sstat').textContent=status;$('dial').value=s[0];$('power').textContent=playing?'❚❚ Stop':'▶ Play';
$('chip').textContent=playing?`FM ${s[0].toFixed(1)} · ${s[1]}`:'Radio off (B)';[...$('presets').children].forEach((b,i)=>b.className=i===station?'on':'')}
function tune(i,play=playing){station=(i+STATIONS.length)%STATIONS.length;playing=play;radio.pause();if(play){radio.src=STATIONS[station][2];radio.play().catch(()=>showRadio('Press Play to start'))}showRadio(play?'Tuning…':'Off')}
radio.onplaying=()=>showRadio('Live');radio.onerror=()=>showRadio('Signal lost. Try another station');
STATIONS.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s[0].toFixed(1)+'  '+s[1];b.onclick=()=>tune(i,true);$('presets').appendChild(b)});
$('dial').oninput=e=>{const v=+e.target.value;$('freq').textContent=v.toFixed(1)};
$('dial').onchange=e=>{const v=+e.target.value;tune(STATIONS.reduce((b,s,i)=>Math.abs(s[0]-v)<Math.abs(STATIONS[b][0]-v)?i:b,0),true)};
$('power').onclick=()=>tune(station,!playing);$('prev').onclick=()=>tune(station-1,true);$('next').onclick=()=>tune(station+1,true);$('vol').oninput=e=>radio.volume=e.target.value;
// ---- pause menu ----
function menu(open){$('menu').style.display=open?'flex':'none';window.paused=open;for(const id of ['gauge','map','chip','menubtn'])$(id).style.visibility=open?'hidden':'';if(open)for(const k in K)K[k]=false;if(au)open?au.suspend():au.resume()}
$('menubtn').onclick=()=>menu(true);$('resume').onclick=()=>menu(false);
document.querySelectorAll('#tabs button[data-t]').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab').forEach(p=>p.hidden=p.id!==b.dataset.t);document.querySelectorAll('#tabs button').forEach(q=>q.className=q===b?'on':'')});
$('units').onclick=()=>{mph=!mph;$('units').textContent='Speed units: '+(mph?'MPH':'KM/H')};
$('engine').onclick=()=>{soundOn=!soundOn;$('engine').textContent='Engine and tyre sound: '+(soundOn?'on':'off')};
let begun=false;const begin=()=>{sound();if(!begun){begun=true;tune(station,true)}};
addEventListener('pointerdown',begin);
addEventListener('keydown',e=>{begin();if(e.code==='Escape'&&!e.repeat&&!window.loading)menu(!window.paused);if(e.code==='KeyN')tune(station+1,true);if(e.code==='KeyB')tune(station,!playing)});
showRadio('Off');
setVehicle(SAVE.veh);
// ---- garage and map screens, saved settings ----
const list=$('vlist');GARAGE.forEach((g,i)=>{const b=document.createElement('button');b.textContent=g[0];b.onclick=()=>{setVehicle(i,true);syncGarage()};list.appendChild(b)});
function syncGarage(){const i=VEH.i,g=GARAGE[i],P=paintOf(i);[...list.children].forEach((b,n)=>b.className=n===i?'on':'');
$('vinfo').textContent=`${g[0]} · ${g[6]} km/h · power ${Math.round(g[5]*100)}%`;for(const k of 'par'){const q=k==='a'?rider[0]:[mesh.body,mesh.fl].flat().find(m=>m.k===k);$('c'+k).value=P[k]||'#'+((q&&q.c)||[.6,.6,.6]).map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')}}
for(const k of 'par')$('c'+k).oninput=e=>{(SAVE.paint[VEH.i]||(SAVE.paint[VEH.i]={}))[k]=e.target.value;setVehicle(VEH.i,false);save()};
$('stock').onclick=()=>{delete SAVE.paint[VEH.i];setVehicle(VEH.i,false);syncGarage()};
mph=SAVE.mph;soundOn=SAVE.sound;radio.volume=$('vol').value=SAVE.vol;station=SAVE.station%STATIONS.length;
const labels=()=>{$('units').textContent='Speed units: '+(mph?'MPH':'KM/H');$('engine').textContent='Engine and tyre sound: '+(soundOn?'on':'off')};
for(const id of ['units','engine','vol','prev','next','power','presets','dial'])$(id).addEventListener(id==='vol'||id==='dial'?'change':'click',()=>{SAVE.mph=mph;SAVE.sound=soundOn;SAVE.vol=radio.volume;SAVE.station=station;save();labels()});
addEventListener('keyup',e=>{if(e.code==='KeyN'){SAVE.station=station;save()}});
$('menubtn').addEventListener('click',syncGarage);addEventListener('keydown',e=>{if(e.code==='Escape')syncGarage()});
$('blur').onclick=()=>{blurOn=!blurOn;SAVE.blur=blurOn;save();$('blur').textContent='Speed blur: '+(blurOn?'on':'off')};if(SAVE.blur===false)$('blur').onclick();
labels();showRadio('Off');syncGarage();
