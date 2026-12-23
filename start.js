window.loading=true;
{const L=document.getElementById('load'),imgs=L.querySelectorAll('img'),go=document.getElementById('go'),tip=document.getElementById('tip'),
tips=['Lean the rider into a corner for more grip','Preload: rider down, then up at the lip','Tap the clutch on a corner exit for a burst','Hold the trick button in the air, then move the rider','R puts you back on your wheels'];
let start=0,done=false,n=-1,timer;
const show=()=>{const e=(performance.now()-start)/1000,k=Math.floor(e/4);
if(k!==n){n=k;imgs.forEach((m,i)=>m.className=i===k%imgs.length?'on':'');tip.textContent=tips[k%tips.length]}
const p=Math.min(1,e/5,window.progress||0);document.getElementById('fill').style.width=p*100+'%';
if(p===1){go.style.display='block';go.textContent='PRESS ENTER TO DRIVE'}};
const begin=()=>{if(start)return finish();start=performance.now();go.style.display='none';timer=setInterval(show,100)};
const finish=()=>{if(done||!window.mapReady||performance.now()-start<2000)return;done=true;clearInterval(timer);L.style.opacity=0;window.loading=false;paradeEnd();setTimeout(()=>L.remove(),1000)};
go.onclick=()=>{begin();go.blur()};
addEventListener('keydown',e=>{if(!done&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();if(!e.repeat)begin()}})}
