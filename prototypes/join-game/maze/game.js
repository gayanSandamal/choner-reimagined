/* Night Run: a 3D maze. Same maze for everyone each day; a challenge link carries its day. */
const today=(()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();})();
let SEED=today;
const encodeScore=s=>`${Math.round(s.t*10)}-${s.seed}`;
const decodeScore=str=>{const [t,sd]=String(str).split('-');return {t:+t/10,seed:sd?+sd:today};};
const beats=(a,b)=>a.t<b.t,demoScore={t:45,seed:today};
const friendLine=f=>`Your friend reached their partner in ${f.t.toFixed(1)}s on this maze. Beat that to unlock your spot.`;
const lostLine=(s,f)=>`${s.t.toFixed(1)}s. You were ${(s.t-f.t).toFixed(1)}s behind your friend's ${f.t.toFixed(1)}s.`;
const wonLine=s=>`All 3 runs in ${s.t.toFixed(1)}s. Your spot is unlocked.`;
const beatLine=(s,f)=>`${s.t.toFixed(1)}s. You beat your friend by ${(f.t-s.t).toFixed(1)}s.`;
const shareLine=s=>`I found my partner in ${s.t.toFixed(1)}s in today's choner maze. Can you find a faster way?`;
$('box').style.aspectRatio='3/4';
const SIZES=[4,6,8],PATROLS=[0,1,2],EXCUSES=['Too tired','Tomorrow',"It's raining",'Not today','Too busy'];
const R0=.28,ACC=15,VMAX=5.5;
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
/* ---- maze: recursive backtracker on an n x n cell grid, drawn into a (2n+1)^2 tile grid ---- */
function makeMaze(n,rand){const T=2*n+1,g=Array.from({length:T},()=>Array(T).fill(1));const seen=new Set();const st=[[0,0]];seen.add(0);g[1][1]=0;
  while(st.length){const [r,c]=st[st.length-1];const nb=[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([a,b])=>a>=0&&b>=0&&a<n&&b<n&&!seen.has(a*n+b));
    if(!nb.length){st.pop();continue;}const [a,b]=nb[Math.floor(rand()*nb.length)];seen.add(a*n+b);g[2*a+1][2*b+1]=0;g[r+a+1][c+b+1]=0;st.push([a,b]);}
  // a few extra openings so there is more than one way through (faster routes to discover)
  for(let k=0;k<n;k++){const r=1+Math.floor(rand()*(T-2)),c=1+Math.floor(rand()*(T-2));if(g[r][c]===1&&((r%2===1&&c%2===0)||(r%2===0&&c%2===1)))g[r][c]=0;}
  return g;}
function bfs(g,from){const T=g.length,d=Array.from({length:T},()=>Array(T).fill(-1)),prev={};const q=[from];d[from[0]][from[1]]=0;
  while(q.length){const [r,c]=q.shift();for(const [a,b] of [[r-1,c],[r+1,c],[r,c-1],[r,c+1]])if(g[a]&&g[a][b]===0&&d[a][b]<0){d[a][b]=d[r][c]+1;prev[a*T+b]=[r,c];q.push([a,b]);}}return{d,prev};}
function patrols(g,k,rand,start,goal){const T=g.length,runs=[];
  for(let r=1;r<T-1;r++){let c=1;while(c<T-1){if(g[r][c]===0){let e=c;while(e+1<T-1&&g[r][e+1]===0)e++;if(e-c>=3)runs.push({r,a:c,b:e,h:1});c=e+1;}else c++;}}
  for(let c=1;c<T-1;c++){let r=1;while(r<T-1){if(g[r][c]===0){let e=r;while(e+1<T-1&&g[e+1][c]===0)e++;if(e-r>=3)runs.push({c,a:r,b:e,h:0});r=e+1;}else r++;}}
  const ok=runs.filter(u=>!(u.h?(u.r===start[0]&&start[1]>=u.a&&start[1]<=u.b)||(u.r===goal[0]&&goal[1]>=u.a&&goal[1]<=u.b):(u.c===start[1]&&start[0]>=u.a&&start[0]<=u.b)||(u.c===goal[1]&&goal[0]>=u.a&&goal[0]<=u.b)));
  const out=[];while(out.length<k&&ok.length){out.push(ok.splice(Math.floor(rand()*ok.length),1)[0]);}return out;}
/* ---- three.js scene ---- */
let renderer,scene,camera,world,ball,ballLight,goalMesh,goalLight,beacon,trailLine,hintDots=[];
let L=0,g,T,start,goal,pats=[],pos={x:0,z:0},vel={x:0,z:0},hist=[],trail=[],trails=[],running=false,t0=0,last=0,merging=0,losses=0,keys={},ptr=null,bumpT=0,lastHint=0;
function initGL(){try{renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});}catch(e){$('ovp').textContent='This prototype needs WebGL, which this browser has turned off.';return false;}
  renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));scene=new THREE.Scene();scene.background=new THREE.Color(0x06121C);scene.fog=new THREE.FogExp2(0x06121C,.07);
  camera=new THREE.PerspectiveCamera(50,3/4,.1,100);scene.add(new THREE.AmbientLight(0x2A3C55,.9));const moon=new THREE.DirectionalLight(0x6F8FB8,.35);moon.position.set(-3,8,2);scene.add(moon);
  resize();new ResizeObserver(resize).observe(cv);return true;}
function resize(){if(!renderer)return;const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
function windowTex(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#17344D';x.fillRect(0,0,64,64);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){const on=Math.random()<.35;x.fillStyle=on?'#FFB45C':'#0E2436';x.fillRect(8+i*18,12+j*26,10,14);}const t=new THREE.CanvasTexture(c);return t;}
function textTex(word){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#3A1D1A';x.fillRect(0,0,256,128);
  x.strokeStyle='#FF6B5A';x.lineWidth=8;x.strokeRect(4,4,248,120);x.fillStyle='#FFD9D2';x.font='700 38px Poppins,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(word,128,66);return new THREE.CanvasTexture(c);}
function build(i){if(world){scene.remove(world);world.traverse(o=>{o.geometry&&o.geometry.dispose();});}
  world=new THREE.Group();scene.add(world);const rand=rng(SEED*7+i*131);const n=SIZES[i];g=makeMaze(n,rand);T=g.length;start=[1,1];
  const {d}=bfs(g,start);let best=[1,1];for(let r=1;r<T;r+=2)for(let c=1;c<T;c+=2)if(d[r][c]>d[best[0]][best[1]])best=[r,c];goal=best;
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(T,T),new THREE.MeshStandardMaterial({color:0x0C1D2A,roughness:.9}));floor.rotation.x=-Math.PI/2;floor.position.set(T/2,0,T/2);world.add(floor);
  const lines=[];for(let r=0;r<T;r++)for(let c=0;c<T;c++)if(g[r][c]===0){if(g[r][c+1]===0)lines.push(c+.5,.01,r+.5,c+1.5,.01,r+.5);if(g[r+1]&&g[r+1][c]===0)lines.push(c+.5,.01,r+.5,c+.5,.01,r+1.5);}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lines,3));world.add(new THREE.LineSegments(lg,new THREE.LineDashedMaterial({color:0x31506A,dashSize:.12,gapSize:.12})).computeLineDistances());
  const walls=[];for(let r=0;r<T;r++)for(let c=0;c<T;c++)if(g[r][c]===1)walls.push([r,c]);
  const side=new THREE.MeshStandardMaterial({map:windowTex(),roughness:.8}),top=new THREE.MeshStandardMaterial({color:0x24486A,roughness:.6});
  const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1.25,1),[side,side,top,top,side,side],walls.length);const m=new THREE.Matrix4();
  walls.forEach(([r,c],k)=>{const h=1+((r*31+c*17)%5)*.12;m.makeScale(1,h,1);m.setPosition(c+.5,h*.625,r+.5);im.setMatrixAt(k,m);});world.add(im);
  ball=new THREE.Mesh(new THREE.SphereGeometry(R0,32,24),new THREE.MeshStandardMaterial({color:0xFD7A02,emissive:0xFD5B01,emissiveIntensity:.9,roughness:.35}));world.add(ball);
  ballLight=new THREE.PointLight(0xFFAA55,2.1,5.5,2);world.add(ballLight);
  goalMesh=new THREE.Mesh(new THREE.SphereGeometry(R0,32,24),new THREE.MeshStandardMaterial({color:0xDDEEFF,emissive:0x8FC2FF,emissiveIntensity:.9}));goalMesh.position.set(goal[1]+.5,R0,goal[0]+.5);world.add(goalMesh);
  goalLight=new THREE.PointLight(0x9CC9FF,1.6,5.5,2);goalLight.position.set(goal[1]+.5,1.2,goal[0]+.5);world.add(goalLight);
  beacon=new THREE.Mesh(new THREE.CylinderGeometry(.2,.35,7,16,1,true),new THREE.MeshBasicMaterial({color:0x9CC9FF,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
  beacon.position.set(goal[1]+.5,3.5,goal[0]+.5);world.add(beacon);
  pats=patrols(g,PATROLS[i],rand,start,goal).map((u,k)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(.8,.8,.8),new THREE.MeshStandardMaterial({map:textTex(EXCUSES[(k+i)%EXCUSES.length]),emissive:0x5A1A12,emissiveIntensity:.6}));
    world.add(mesh);return{...u,mesh,word:EXCUSES[(k+i)%EXCUSES.length],ph:rand()*Math.PI*2,x:0,z:0};});
  trailLine=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xFD8302,transparent:true,opacity:.75}));world.add(trailLine);
  hintDots=[];for(let k=0;k<4;k++){const h=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshBasicMaterial({color:0xFFD27A,transparent:true,opacity:0}));world.add(h);hintDots.push(h);}
  pos={x:start[1]+.5,z:start[0]+.5};vel={x:0,z:0};hist=[];trail=[[pos.x,pos.z]];merging=0;$('ln').textContent=i+1;pips(i);place(0);}
function place(t){ball.position.set(pos.x,R0,pos.z);ballLight.position.set(pos.x,.9,pos.z);
  for(const p of pats){const s=(Math.sin(t*1.25+p.ph)+1)/2,v=p.a+.5+(p.b-p.a)*s;if(p.h){p.x=v;p.z=p.r+.5;}else{p.x=p.c+.5;p.z=v;}p.mesh.position.set(p.x,.4,p.z);p.mesh.rotation.y=t*.8;}
  const cx=pos.x,cz=pos.z;camera.position.lerp(new THREE.Vector3(cx,6.2,cz+3.9),.12);camera.lookAt(cx,0,cz-.4);
  world.rotation.set(0,0,0);beacon.material.opacity=.12+.06*Math.sin(t*2.4);goalMesh.position.y=R0+.06*Math.sin(t*3);}
/* ---- physics ---- */
function hitBox(bx,bz,hw){const cx=clamp(pos.x,bx-hw,bx+hw),cz=clamp(pos.z,bz-hw,bz+hw);let dx=pos.x-cx,dz=pos.z-cz,d=Math.hypot(dx,dz);return d<R0?{dx,dz,d}:null;}
function step(dt,t){let ax=0,az=0;
  if(inputMode==='keys'){ax=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);az=(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0);}else{ax=tilt.x;az=tilt.y;}
  vel.x+=ax*ACC*dt;vel.z+=az*ACC*dt;vel.x*=1-1.6*dt;vel.z*=1-1.6*dt;const sp=Math.hypot(vel.x,vel.z);if(sp>VMAX){vel.x*=VMAX/sp;vel.z*=VMAX/sp;}
  pos.x+=vel.x*dt;pos.z+=vel.z*dt;
  const r0=Math.floor(pos.z),c0=Math.floor(pos.x);
  for(let r=r0-1;r<=r0+1;r++)for(let c=c0-1;c<=c0+1;c++){if(!g[r]||g[r][c]!==1)continue;const h=hitBox(c+.5,r+.5,.5);if(!h)continue;
    let {dx,dz,d}=h;if(d===0){dx=0;dz=-1;d=1;}const nx=dx/d,nz=dz/d;pos.x+=nx*(R0-d);pos.z+=nz*(R0-d);const vn=vel.x*nx+vel.z*nz;if(vn<0){vel.x-=1.3*vn*nx;vel.z-=1.3*vn*nz;if(-vn>2.2&&navigator.vibrate)navigator.vibrate(6);}}
  for(const p of pats){if(hitBox(p.x,p.z,.4)&&t-bumpT>1){bumpT=t;const back=hist.find(h=>t-h.t<1.6)||hist[0];if(back){pos.x=back.x;pos.z=back.z;}vel.x=vel.z=0;
      toast(`"${p.word}" sent you back.`,1200);navigator.vibrate&&navigator.vibrate([30,30,30]);}}}
/* ---- input ---- */
addEventListener('pointermove',e=>{if(inputMode!=='mouse')return;const r=cv.getBoundingClientRect();tilt.x=clamp((e.clientX-(r.left+r.width/2))/(r.width*.38));tilt.y=clamp((e.clientY-(r.top+r.height/2))/(r.height*.38));});
cv.addEventListener('pointerdown',e=>{if(inputMode!=='drag')return;ptr={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);});
cv.addEventListener('pointermove',e=>{if(inputMode!=='drag'||!ptr)return;tilt.x=clamp((e.clientX-ptr.x)/60);tilt.y=clamp((e.clientY-ptr.y)/60);});
cv.addEventListener('pointerup',()=>{if(inputMode==='drag'){ptr=null;tilt.x=tilt.y=0;}});
addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')&&running){keys[e.key]=1;e.preventDefault();if(inputMode==='mouse')inputMode='keys';}});
addEventListener('keyup',e=>{keys[e.key]=0;});
$('go').onclick=async()=>{if(!renderer)return;$('go').disabled=true;
  if(await startTilt()){$('how').textContent="Tilt your phone to run through the dark streets. Find your partner's light."}
  else if(fine){inputMode='mouse';$('how').textContent="Move your mouse toward where you want to run, or use the arrow keys. Find your partner's light.";}
  else{inputMode='drag';$('how').textContent="Drag on the screen to run through the dark streets. Find your partner's light."}
  $('ov').classList.add('off');running=true;t0=last=performance.now();requestAnimationFrame(frame);};
/* ---- loop ---- */
function frame(now){if(!running)return;const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000;
  if(!merging){for(let k=0;k<4;k++)step(dt/4,t);hist.push({t,x:pos.x,z:pos.z});if(hist.length>200)hist.shift();
    const lp=trail[trail.length-1];if(Math.hypot(pos.x-lp[0],pos.z-lp[1])>.15){trail.push([pos.x,pos.z]);trailLine.geometry.setFromPoints(trail.map(([x,z])=>new THREE.Vector3(x,.03,z)));}
    if(Math.hypot(pos.x-(goal[1]+.5),pos.z-(goal[0]+.5))<.55){merging=now;navigator.vibrate&&navigator.vibrate([20,40,30]);}
    $('clock').textContent=t.toFixed(1)+'s';
    if(friend!==null&&losses>=2&&now-lastHint>400){lastHint=now;hint();}}
  else{const f=Math.min(1,(now-merging)/700);pos.x+=((goal[1]+.5)-pos.x)*.2;pos.z+=((goal[0]+.5)-pos.z)*.2;ballLight.intensity=1.6+f*3;goalMesh.scale.setScalar(1-f*.9);
    if(f>=1){trails[L]=trail.slice();if(L<2){toast(['Found them. 2 more runs.','Found them. 1 more run.'][L],1200);L++;build(L);}else{running=false;card();return finishGame({t,seed:SEED});}}}
  place(t);renderer.render(scene,camera);requestAnimationFrame(frame);}
function hint(){const {prev}=bfs(g,goal),T2=T;let cur=[Math.floor(pos.z),Math.floor(pos.x)];
  for(const h of hintDots){const p=prev[cur[0]*T2+cur[1]];if(!p){h.material.opacity=0;continue;}cur=p;h.position.set(cur[1]+.5,.12,cur[0]+.5);h.material.opacity=.9;}}
/* ---- the share card: your route, without the walls ---- */
function card(){const c=document.createElement('canvas');c.width=600;c.height=600;const x=c.getContext('2d');x.fillStyle='#06121C';x.fillRect(0,0,600,600);
  const tr=trails[2]||trail,xs=tr.map(p=>p[0]),zs=tr.map(p=>p[1]),mnx=Math.min(...xs),mxx=Math.max(...xs),mnz=Math.min(...zs),mxz=Math.max(...zs),s=380/Math.max(mxx-mnx,mxz-mnz,1);
  const ox=300-(mnx+mxx)/2*s,oz=290-(mnz+mxz)/2*s;x.lineCap=x.lineJoin='round';
  for(const [w,col] of [[16,'rgba(253,131,2,.25)'],[6,'#FD8302']]){x.strokeStyle=col;x.lineWidth=w;x.beginPath();tr.forEach(([a,b],k)=>k?x.lineTo(ox+a*s,oz+b*s):x.moveTo(ox+a*s,oz+b*s));x.stroke();}
  const e=tr[tr.length-1];x.fillStyle='#DDEEFF';x.beginPath();x.arc(ox+e[0]*s,oz+e[1]*s,12,0,7);x.fill();x.fillStyle='#FD5B01';x.beginPath();x.arc(ox+tr[0][0]*s,oz+tr[0][1]*s,10,0,7);x.fill();
  x.fillStyle='#F5F2EF';x.font='700 30px Poppins,sans-serif';x.fillText('My route to them',36,62);x.font='500 22px Poppins,sans-serif';x.fillStyle='#93A3AD';
  x.fillText(`${((performance.now()-t0)/1000).toFixed(1)}s · choner`,36,560);
  let img=$('cardImg');if(!img){img=document.createElement('img');img.id='cardImg';img.alt='Your route through the maze';img.style.cssText='width:100%;border-radius:20px;margin-top:18px';$('wonP').after(img);}img.src=c.toDataURL('image/png');}
function restart(){running=false;if(friend!==null&&friend.seed)SEED=friend.seed;else SEED=today;if(!renderer)return;L=0;trails=[];build(0);
  $('clock').textContent='0.0s';$('ov').classList.remove('off');$('go').disabled=false;place(0);camera.position.set(pos.x,6.2,pos.z+3.9);place(0);renderer.render(scene,camera);}
$('again').addEventListener('click',()=>{losses++;});
if(!initGL()){$('go').disabled=true;}
if(fine)$('ovp').textContent="Move your mouse toward where you want to run. Arrow keys work too.";
