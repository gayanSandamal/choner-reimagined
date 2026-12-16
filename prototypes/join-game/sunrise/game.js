const LEVELS=__LEVELS__;
const TIPS=['Aim the sunlight at their window.','A building is in the way. Bounce the light off the mirror.','Two mirrors this time.'];
const W=300,H=400,A0=3,A1=89;
const encodeScore=s=>Math.round(s*10),decodeScore=n=>n/10,beats=(a,b)=>a<b,demoScore=30;
const friendLine=f=>`Your friend woke them up in ${f.toFixed(1)}s. Beat that to unlock your spot.`;
const lostLine=(s,f)=>`${s.toFixed(1)}s. You were ${(s-f).toFixed(1)}s behind your friend's ${f.toFixed(1)}s.`;
const wonLine=s=>`All 3 woken up in ${s.toFixed(1)}s. Your spot is unlocked.`;
const beatLine=(s,f)=>`${s.toFixed(1)}s. You beat your friend by ${(f-s).toFixed(1)}s.`;
const shareLine=s=>`It's 5:59am and someone's still asleep. I woke them up in ${s.toFixed(1)}s on choner.`;
$('box').style.aspectRatio='3/4';
function rectSegs(x,y,w,h){return [[x,y,x+w,y],[x+w,y,x+w,y+h],[x+w,y+h,x,y+h],[x,y+h,x,y]];}
function hitSeg(px,py,dx,dy,s){const [x1,y1,x2,y2]=s,ex=x2-x1,ey=y2-y1,den=dx*ey-dy*ex;if(Math.abs(den)<1e-9)return null;
  const t=((x1-px)*ey-(y1-py)*ex)/den,u=((x1-px)*dy-(y1-py)*dx)/den;return t>1e-6&&u>=0&&u<=1?t:null;}
function trace(lv,ang){let px=lv.sun[0],py=lv.sun[1],dx=Math.cos(ang),dy=-Math.sin(ang);const path=[[px,py]],hitM=[];
  const segs=[];lv.mirrors.forEach((m,i)=>segs.push({s:m,k:'m',i}));for(const b of lv.blocks)for(const s of rectSegs(...b))segs.push({s,k:'b'});
  for(const s of rectSegs(...lv.target))segs.push({s,k:'t'});for(const s of rectSegs(0,0,W,H))segs.push({s,k:'b'});
  for(let n=0;n<8;n++){let best=null;for(const g of segs){const t=hitSeg(px,py,dx,dy,g.s);if(t!==null&&(!best||t<best.t))best={t,g};}
    if(!best)break;px+=dx*best.t;py+=dy*best.t;path.push([px,py]);
    if(best.g.k==='t')return{hit:true,path,hitM};if(best.g.k==='b')return{hit:false,path,hitM};hitM.push(best.g.i);
    const [x1,y1,x2,y2]=best.g.s;let nx=-(y2-y1),ny=x2-x1;const l=Math.hypot(nx,ny);nx/=l;ny/=l;const dot=dx*nx+dy*ny;dx-=2*dot*nx;dy-=2*dot*ny;px+=dx*.01;py+=dy*.01;}
  return{hit:false,path,hitM};}
/* where the solutions are, so a near miss gets a gentle pull (aim assist) */
const WINS=LEVELS.map(lv=>{const w=[];let run=null;for(let a=A0;a<=A1;a+=.1){const h=trace(lv,a*Math.PI/180).hit;if(h&&!run)run=[a,a];else if(h)run[1]=a;else if(run){w.push((run[0]+run[1])/2);run=null;}}if(run)w.push((run[0]+run[1])/2);return w;});
let L=0,lv,aim=40,cur=40,running=false,t0=0,last=0,hold=0,lit=0,ptr=null;
const STARS=Array.from({length:40},()=>[Math.random()*W,Math.random()*170,Math.random()*1.2+.3]);
function load(i){L=i;lv=LEVELS[i];hold=0;lit=0;$('ln').textContent=i+1;$('tip').textContent=TIPS[i];pips(i);}
function restart(){running=false;load(0);aim=cur=40;$('clock').textContent='0.0s';$('ov').classList.remove('off');$('go').disabled=false;draw(performance.now());}
function setFromPoint(e){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
  aim=clamp(Math.atan2(lv.sun[1]-y,x-lv.sun[0])*180/Math.PI,A0,A1);}
addEventListener('pointermove',e=>{if(inputMode==='mouse')setFromPoint(e);});
cv.addEventListener('pointerdown',e=>{if(inputMode!=='drag')return;ptr=e.pointerId;cv.setPointerCapture(e.pointerId);setFromPoint(e);});
cv.addEventListener('pointermove',e=>{if(inputMode==='drag'&&ptr!==null)setFromPoint(e);});
cv.addEventListener('pointerup',()=>{ptr=null;});
addEventListener('keydown',e=>{if(!running)return;if(e.key==='ArrowLeft'||e.key==='ArrowUp'){aim=clamp(aim+.6,A0,A1);e.preventDefault();}if(e.key==='ArrowRight'||e.key==='ArrowDown'){aim=clamp(aim-.6,A0,A1);e.preventDefault();}});
$('go').onclick=async()=>{$('go').disabled=true;
  if(await startTilt()){$('how').textContent='Tilt your phone left and right to aim the first sunlight at their window.';}
  else if(fine){inputMode='mouse';$('how').textContent='Point your mouse where you want the sunlight to go. Get it into their window.';}
  else{inputMode='drag';$('how').textContent='Touch where you want the sunlight to go. Get it into their window.';}
  $('ov').classList.add('off');running=true;t0=last=performance.now();requestAnimationFrame(frame);};
function frame(now){if(!running)return;const dt=Math.min(.05,(now-last)/1000);last=now;
  if(inputMode==='tilt')aim=clamp(46-tilt.x*44,A0,A1);
  let eff=aim;const near=WINS[L].reduce((b,c)=>Math.abs(c-aim)<Math.abs(b-aim)?c:b,999);if(Math.abs(near-aim)<2.5)eff=aim+(near-aim)*.6;
  if(!lit){cur+=(eff-cur)*Math.min(1,dt*12);const r=trace(lv,cur*Math.PI/180);hold=r.hit?hold+dt:0;
    if(hold>.45){lit=now;navigator.vibrate&&navigator.vibrate([20,40,30]);}
    $('clock').textContent=((now-t0)/1000).toFixed(1)+'s';}
  else if(now-lit>1500){if(L<2){toast(['Woke 1. 2 more.','Woke 2. 1 more.'][L],1100);load(L+1);}else{running=false;draw(now);return finishGame((now-t0)/1000);}}
  draw(now);requestAnimationFrame(frame);}
function draw(now){const Wc=cv.clientWidth,Hc=cv.clientHeight,dpr=devicePixelRatio||1;if(!Wc)return;
  if(cv.width!==Math.round(Wc*dpr)){cv.width=Math.round(Wc*dpr);cv.height=Math.round(Hc*dpr);}ctx.setTransform(dpr*Wc/W,0,0,dpr*Hc/H,0,0);
  const day=lit?Math.min(1,(now-lit)/1200):0;
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,day?'#2B4A6B':'#0B2238');g.addColorStop(.55,'#4A3D6B');g.addColorStop(.85,'#FD8302');g.addColorStop(1,'#FFC98A');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  if(day){ctx.fillStyle=`rgba(255,214,150,${day*.35})`;ctx.fillRect(0,0,W,H);}
  for(const [x,y,s] of STARS){ctx.fillStyle=`rgba(255,255,255,${(.5+.4*Math.sin(now/600+x))*(1-day)})`;ctx.fillRect(x,y,s,s);}
  const [sx,sy]=lv.sun,sg=ctx.createRadialGradient(sx,sy,4,sx,sy,90);sg.addColorStop(0,'rgba(255,240,200,1)');sg.addColorStop(.25,'rgba(255,190,90,.7)');sg.addColorStop(1,'rgba(253,131,2,0)');
  ctx.fillStyle=sg;ctx.beginPath();ctx.arc(sx,sy,90,0,7);ctx.fill();ctx.fillStyle='#FFF4D6';ctx.beginPath();ctx.arc(sx,sy,15,0,7);ctx.fill();
  for(const [x,y,w,h] of lv.blocks){ctx.fillStyle='#001827';ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,[4,4,0,0]):ctx.rect(x,y,w,h);ctx.fill();
    ctx.fillStyle='rgba(255,200,120,.16)';for(let wy=y+12;wy<y+h-8;wy+=18)for(let wx=x+8;wx<x+w-8;wx+=14)if(((wx*7+wy*3)|0)%5)ctx.fillRect(wx,wy,5,7);}
  const r=running||lit?trace(lv,cur*Math.PI/180):{path:[],hitM:[]};
  if(r.path.length>1){ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap=ctx.lineJoin='round';
    for(const [lw,c] of [[14,'rgba(255,170,60,.18)'],[6,'rgba(255,200,110,.45)'],[2.2,'rgba(255,248,220,1)']]){ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();r.path.forEach(([x,y],k)=>k?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();}ctx.restore();}
  lv.mirrors.forEach((m,i)=>{const on=r.hitM.includes(i);ctx.lineCap='round';ctx.strokeStyle=on?'#FFFFFF':'#BFE6FF';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(m[0],m[1]);ctx.lineTo(m[2],m[3]);ctx.stroke();
    ctx.strokeStyle='rgba(0,24,39,.35)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(m[0],m[1]+4);ctx.lineTo(m[2],m[3]+4);ctx.stroke();});
  const [tx,ty,tw,th]=lv.target,faceL=lv.blocks.some(b=>Math.abs(b[0]+b[2]-tx)<1),ww=18,wx=faceL?tx+tw-ww:tx,wy=ty-2,wh=th+4;
  ctx.fillStyle=lit?'#FFD27A':(hold>0?'#6B5A3A':'#1D2F40');ctx.fillRect(wx,wy,ww,wh);
  if(lit){const gl=ctx.createRadialGradient(wx+ww/2,wy+wh/2,2,wx+ww/2,wy+wh/2,40);gl.addColorStop(0,'rgba(255,210,122,.8)');gl.addColorStop(1,'rgba(255,210,122,0)');ctx.fillStyle=gl;ctx.fillRect(wx-40,wy-40,ww+80,wh+80);
    ctx.fillStyle='#001827';const hx=wx+ww/2,hy=wy+wh-12;ctx.beginPath();ctx.arc(hx,hy-6,3.2,0,7);ctx.fill();ctx.fillRect(hx-3,hy-2,6,10);
    const wave=Math.sin(now/120)*.6;ctx.strokeStyle='#001827';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(hx+2,hy);ctx.lineTo(hx+2+Math.cos(-1.2+wave)*6,hy+Math.sin(-1.2+wave)*6);ctx.stroke();}
  ctx.strokeStyle='#FD8302';ctx.lineWidth=1.5;ctx.strokeRect(wx,wy,ww,wh);
  if(L===0&&!lit){ctx.font='600 10px Poppins,sans-serif';ctx.textAlign='center';ctx.fillStyle='#FFE2B8';ctx.fillText('them',wx+ww/2,wy-6);}
  ctx.font='700 13px Poppins,sans-serif';ctx.textAlign='left';ctx.fillStyle='rgba(255,255,255,.85)';ctx.fillText(lit?'6:00am':'5:59am',12,22);}
new ResizeObserver(()=>draw(performance.now())).observe(cv);
if(fine)$('ovp').textContent='Point with your mouse to aim the light. Arrow keys work too.';
