const LEVELS=__LEVELS__;
const N=5,BS=500,CS=BS/N,DIRS={u:[-1,0],d:[1,0],l:[0,-1],r:[0,1]};
const PAR=LEVELS.reduce((s,l)=>s+l.par,0);
const encodeScore=s=>s.m*10000+Math.min(9999,Math.round(s.t*10)),decodeScore=n=>({m:Math.floor(n/10000),t:(n%10000)/10});
const beats=(a,b)=>a.m<b.m||(a.m===b.m&&a.t<b.t),demoScore={m:PAR+4,t:60};
const friendLine=f=>`Your friend put all 3 pictures back together in ${f.m} tilts. Beat that to unlock your spot.`;
const lostLine=(s,f)=>`${s.m} tilts. Your friend did it in ${f.m}${s.m===f.m?`, and ${(s.t-f.t).toFixed(1)}s faster`:''}.`;
const wonLine=s=>`${s.m} tilts in ${s.t.toFixed(1)}s. The best possible is ${PAR}. Your spot is unlocked.`;
const beatLine=(s,f)=>`${s.m} tilts. You beat your friend's ${f.m}.`;
const shareLine=s=>`I put them back together in ${s.m} tilts on choner. Can you do it in fewer?`;
$('box').style.aspectRatio='1';
let L=0,lv,tiles,moves=0,levelMoves=0,running=false,t0=0,last=0,anim=0,armed=true,done=0,pics=[];
/* ---- the pictures, drawn once and cut into tiles ---- */
function person(g,x,y,s,col,face){g.fillStyle=col;g.beginPath();g.arc(x,y-s*.62,s*.2,0,7);g.fill();
  g.beginPath();g.roundRect?g.roundRect(x-s*.2,y-s*.38,s*.4,s*.55,s*.16):g.rect(x-s*.2,y-s*.38,s*.4,s*.55);g.fill();
  g.strokeStyle=col;g.lineWidth=s*.11;g.lineCap='round';g.beginPath();g.moveTo(x-s*.08,y+s*.12);g.lineTo(x-s*.16,y+s*.45);g.moveTo(x+s*.08,y+s*.12);g.lineTo(x+s*.2,y+s*.42);
  g.moveTo(x+face*s*.15,y-s*.26);g.lineTo(x+face*s*.42,y-s*.36);g.stroke();}
function picture(i){const lv=LEVELS[i],rs=lv.goal.map(p=>p[0]),cs=lv.goal.map(p=>p[1]),r0=Math.min(...rs),c0=Math.min(...cs),
  w=(Math.max(...cs)-c0+1)*CS,h=(Math.max(...rs)-r0+1)*CS,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,i===2?'#FFE3C2':'#FFF4E8');sky.addColorStop(1,i===2?'#FDB46B':'#FFE0C2');g.fillStyle=sky;g.fillRect(0,0,w,h);
  if(i===2){const sg=g.createRadialGradient(w/2,h*.62,10,w/2,h*.62,w*.45);sg.addColorStop(0,'#FFF7E0');sg.addColorStop(.35,'#FD8302');sg.addColorStop(1,'rgba(253,91,1,0)');g.fillStyle=sg;g.fillRect(0,0,w,h);}
  g.fillStyle='rgba(0,24,39,.12)';g.fillRect(0,h*.82,w,h*.18);
  const s=CS*(i===2?1.05:.9),y=i===2?h*.74:h*.7;
  if(i===0){person(g,w*.3,y,s,'#FD6A02',1);person(g,w*.7,y,s,'#001827',-1);}
  if(i===1){person(g,w*.2,y,s,'#FD6A02',1);person(g,w*.8,y,s,'#001827',-1);const dg=g.createRadialGradient(w/2,y-s*.3,2,w/2,y-s*.3,s*.5);dg.addColorStop(0,'#FD8302');dg.addColorStop(.45,'#FD5B01');dg.addColorStop(1,'rgba(253,91,1,0)');g.fillStyle=dg;g.beginPath();g.arc(w/2,y-s*.3,s*.5,0,7);g.fill();}
  if(i===2){person(g,w*.36,y,s,'#FD6A02',1);person(g,w*.64,y,s,'#001827',1);g.font=`600 ${CS*.32}px Poppins,sans-serif`;g.textAlign='center';g.fillStyle='#001827';g.fillText('Meet & Move',w/2,h*.2);}
  return {c,r0,c0};}
function move(st,blocks,dir){const [dr,dc]=DIRS[dir];const t=st.map(x=>x.slice());const occ=new Set(t.map(x=>x[0]*N+x[1]));const bl=new Set(blocks.map(x=>x[0]*N+x[1]));
  const order=t.map((x,i)=>i).sort((a,b)=>(t[b][0]*dr+t[b][1]*dc)-(t[a][0]*dr+t[a][1]*dc));
  for(const i of order){let [r,c]=t[i];occ.delete(r*N+c);while(true){const nr=r+dr,nc=c+dc;if(nr<0||nc<0||nr>=N||nc>=N||bl.has(nr*N+nc)||occ.has(nr*N+nc))break;r=nr;c=nc;}t[i]=[r,c];occ.add(r*N+c);}return t;}
function load(i){L=i;lv=LEVELS[i];tiles=lv.start.map(p=>({r:p[0],c:p[1],fr:p[0],fc:p[1]}));levelMoves=0;done=0;$('ln').textContent=i+1;$('par').textContent=lv.par;$('mv').textContent=0;pips(i);}
function restart(){running=false;moves=0;load(0);$('clock').textContent='0 tilts';$('ov').classList.remove('off');$('go').disabled=false;draw(performance.now());}
function act(dir){if(!running||done||performance.now()-anim<170)return;const nt=move(tiles.map(t=>[t.r,t.c]),lv.blocks,dir);
  if(nt.every((p,i)=>p[0]===tiles[i].r&&p[1]===tiles[i].c))return;
  tiles.forEach((t,i)=>{t.fr=t.r;t.fc=t.c;t.r=nt[i][0];t.c=nt[i][1];});anim=performance.now();moves++;levelMoves++;
  $('mv').textContent=levelMoves;$('clock').textContent=moves+(moves===1?' tilt':' tilts');
  const [dr,dc]=DIRS[dir];$('box').style.transform=`rotateX(${-dr*8}deg) rotateY(${dc*8}deg)`;setTimeout(()=>{$('box').style.transform='';},160);
  navigator.vibrate&&navigator.vibrate(10);
  if(tiles.every((t,i)=>t.r===lv.goal[i][0]&&t.c===lv.goal[i][1])){done=performance.now();setTimeout(()=>navigator.vibrate&&navigator.vibrate([20,40,30]),180);}}
/* ---- input: tilt flicks, swipes, arrow keys ---- */
let sw=null;
cv.addEventListener('pointerdown',e=>{sw={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);});
cv.addEventListener('pointerup',e=>{if(!sw)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;sw=null;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;act(Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u'));});
addEventListener('keydown',e=>{const k={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r'}[e.key];if(k&&running){e.preventDefault();act(k);}});
$('reset').onclick=()=>{if(!running||done)return;tiles=lv.start.map(p=>({r:p[0],c:p[1],fr:p[0],fc:p[1]}));levelMoves=0;$('mv').textContent=0;};
$('go').onclick=async()=>{$('go').disabled=true;
  if(await startTilt()){$('how').textContent='Tilt your phone to slide every tile at once. Flick, then hold it flat again. Rebuild the picture in as few tilts as you can.';}
  else{inputMode=fine?'keys':'swipe';$('how').textContent=fine?'Use the arrow keys, or drag on the board, to slide every tile at once. Rebuild the picture in as few moves as you can.':'Swipe on the board to slide every tile at once. Rebuild the picture in as few swipes as you can.';}
  $('ov').classList.add('off');running=true;t0=last=performance.now();requestAnimationFrame(frame);};
function frame(now){if(!running)return;last=now;
  if(inputMode==='tilt'){const ax=Math.abs(tilt.x),ay=Math.abs(tilt.y);if(armed&&Math.max(ax,ay)>.5){armed=false;act(ax>ay?(tilt.x>0?'r':'l'):(tilt.y>0?'d':'u'));}if(Math.max(ax,ay)<.22)armed=true;}
  if(done&&now-done>1300){if(L<2){toast(['Together. 2 more.','Together. 1 more.'][L],1100);load(L+1);}else{running=false;draw(now);return finishGame({m:moves,t:(now-t0)/1000});}}
  draw(now);requestAnimationFrame(frame);}
function rr(g,x,y,w,h,r){g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);}
function draw(now){const Wc=cv.clientWidth,dpr=devicePixelRatio||1;if(!Wc)return;if(cv.width!==Math.round(Wc*dpr)){cv.width=cv.height=Math.round(Wc*dpr);}
  ctx.setTransform(dpr*Wc/BS,0,0,dpr*Wc/BS,0,0);ctx.fillStyle='#FFFFFF';ctx.fillRect(0,0,BS,BS);
  if(!pics[L])pics[L]=picture(L);const P=pics[L],pad=5;
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){ctx.fillStyle='#F4EFEA';rr(ctx,c*CS+pad,r*CS+pad,CS-2*pad,CS-2*pad,14);ctx.fill();}
  lv.goal.forEach(([r,c])=>{ctx.save();ctx.globalAlpha=.22;ctx.drawImage(P.c,(c-P.c0)*CS,(r-P.r0)*CS,CS,CS,c*CS+pad,r*CS+pad,CS-2*pad,CS-2*pad);ctx.restore();
    ctx.setLineDash([7,6]);ctx.strokeStyle='rgba(253,106,2,.55)';ctx.lineWidth=2.5;rr(ctx,c*CS+pad,r*CS+pad,CS-2*pad,CS-2*pad,14);ctx.stroke();ctx.setLineDash([]);});
  for(const [r,c] of lv.blocks){ctx.fillStyle='#001827';rr(ctx,c*CS+pad,r*CS+pad,CS-2*pad,CS-2*pad,14);ctx.fill();}
  const f=Math.min(1,(now-anim)/160),e=1-(1-f)**3,whole=done?Math.min(1,(now-done)/400):0;
  tiles.forEach((t,i)=>{const r=t.fr+(t.r-t.fr)*e,c=t.fc+(t.c-t.fc)*e,[gr,gc]=lv.goal[i],p=pad*(1-whole);
    ctx.save();ctx.shadowColor='rgba(0,24,39,.25)';ctx.shadowBlur=12*(1-whole);ctx.shadowOffsetY=5*(1-whole);rr(ctx,c*CS+p,r*CS+p,CS-2*p,CS-2*p,14*(1-whole));ctx.fillStyle='#fff';ctx.fill();ctx.restore();
    ctx.save();rr(ctx,c*CS+p,r*CS+p,CS-2*p,CS-2*p,14*(1-whole));ctx.clip();ctx.drawImage(P.c,(gc-P.c0)*CS,(gr-P.r0)*CS,CS,CS,c*CS+p,r*CS+p,CS-2*p,CS-2*p);ctx.restore();
    if(!done&&t.r===gr&&t.c===gc&&f>=1){ctx.strokeStyle='#FD6A02';ctx.lineWidth=3;rr(ctx,c*CS+pad,r*CS+pad,CS-2*pad,CS-2*pad,14);ctx.stroke();}});}
new ResizeObserver(()=>draw(performance.now())).observe(cv);
if(fine)$('ovp').textContent='Slide with the arrow keys, or drag on the board.';
