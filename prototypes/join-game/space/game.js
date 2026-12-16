const EARTH='__EARTH__'; /* NASA Blue Marble, public domain (NASA Goddard Space Flight Center) */
/* Warp Home: a 3D flight. Warp in, survive three 15s stages, arrive at Earth. Same obstacle pattern for everyone each day. */
const today=(()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();})();
let SEED=today;
const encodeScore=s=>`${s.p}-${s.seed}`;
const decodeScore=str=>{const [p,sd]=String(str).split('-');return {p:+p,seed:sd?+sd:today};};
const beats=(a,b)=>a.p>b.p,demoScore={p:600,seed:today};
const friendLine=f=>`Your friend made it home with ${f.p} points on today's flight. Beat that to unlock your spot.`;
const lostLine=(s,f)=>`${s.p} points. Your friend got ${f.p}, so you were ${f.p-s.p} behind.`;
const wonLine=s=>`Home with ${s.p} points. Your spot is unlocked.`;
const beatLine=(s,f)=>`${s.p} points. You beat your friend by ${s.p-f.p}.`;
const shareLine=s=>`I flew home to Earth with ${s.p} points on choner. Can you beat me?`;
$('box').style.aspectRatio='3/4';
$('go').textContent='Touch to go into warp speed';
const flash=document.createElement('div');flash.id='flash';$('box').insertBefore(flash,$('toast'));
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const STAGES=[
  {name:'Asteroid field',dur:15,speed:32,rock:.42,aim:.25,orb:1.1,alien:0,bg:0x02050B},
  {name:'The nebula',dur:15,speed:38,rock:.36,aim:.3,orb:1.0,alien:0,bg:0x0C0518},
  {name:'Alien patrol',dur:15,speed:34,rock:.75,aim:.2,orb:1.0,alien:2.4,bg:0x02060A}];
const LANE={x:3,y0:-.4,y1:1.4};
let R=rng(1),renderer,scene,camera,starGeo,starArr,sx,sy,sz,starV=8,cruise=8,ship,glows=[],earthG,globe,clouds,beacon,giant,redPlanet,nebulae=[];
let live=[],fx=[],rockGeos=[],rockMats=[],glowT,mode='idle',stage=0,st=0,spawnT=0,decoT=0,orbT=0,alienT=0,shields=3,maxSh=3,inv=0,stagePts=0,total=0;
let ringM,faceY=0,sdt=.016,perfN=0,perfS=0,pr=1,warp=null,arr=null,pauseT=0,losses=0,last=0,shake=0,hitFl=0,target={x:0,y:.5},ptr=null,keys={};
const NS=1400,V3=()=>new THREE.Vector3();
/* ---------- textures made in code (no downloads) ---------- */
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return new THREE.CanvasTexture(c);}
function makeGlow(){return canvasTex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});}
function makeCloud(seed){const r=rng(seed);return canvasTex(256,256,(x)=>{for(let i=0;i<46;i++){const cx=60+r()*136,cy=60+r()*136,rad=20+r()*70,g=x.createRadialGradient(cx,cy,0,cx,cy,rad);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256);}});}
function h3(x,y,z){let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;}
function vn(x,y,z){const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=x-xi,yf=y-yi,zf=z-zi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=zf*zf*(3-2*zf),L=(a,b,t)=>a+(b-a)*t;
  return L(L(L(h3(xi,yi,zi),h3(xi+1,yi,zi),u),L(h3(xi,yi+1,zi),h3(xi+1,yi+1,zi),u),v),L(L(h3(xi,yi,zi+1),h3(xi+1,yi,zi+1),u),L(h3(xi,yi+1,zi+1),h3(xi+1,yi+1,zi+1),u),v),w);}
function fbm(x,y,z,o){let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*vn(x*f,y*f,z*f);a*=.5;f*=2;}return s/(1-Math.pow(.5,o));}
function cloudTex(){const W=512,H=256,k=document.createElement('canvas');k.width=W;k.height=H;const y=k.getContext('2d'),cm=y.createImageData(W,H);
  for(let j=0;j<H;j++){const lat=(.5-j/H)*Math.PI,cl=Math.cos(lat),sl=Math.sin(lat);for(let i=0;i<W;i++){const lon=i/W*Math.PI*2,px=cl*Math.cos(lon)*2.1,py=sl*2.1,pz=cl*Math.sin(lon)*2.1,q=(j*W+i)*4;
    const c=fbm(px*1.8+40,py*2.6+11,pz*1.8+5,4),a=Math.max(0,Math.min(1,(c-.57)/.18));cm.data[q]=cm.data[q+1]=cm.data[q+2]=255;cm.data[q+3]=a*160;}}
  y.putImageData(cm,0,0);return new THREE.CanvasTexture(k);}
function bandTex(cols,seed){const r=rng(seed);return canvasTex(64,256,(x,w,h)=>{let yy=0;while(yy<h){const bh=4+r()*22;x.fillStyle=cols[Math.floor(r()*cols.length)];x.fillRect(0,yy,w,bh);yy+=bh;}x.globalAlpha=.25;for(let i=0;i<30;i++){x.fillStyle=cols[Math.floor(r()*cols.length)];x.fillRect(0,r()*h,w,2);}});}
/* ---------- scene ---------- */
function initGL(){try{renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});}catch(e){$('ovp').textContent='This prototype needs WebGL, which this browser has turned off.';return false;}
  pr=Math.min(1.75,devicePixelRatio||1);renderer.setPixelRatio(pr);scene=new THREE.Scene();scene.background=new THREE.Color(STAGES[0].bg);
  camera=new THREE.PerspectiveCamera(60,3/4,.1,1200);camera.position.set(0,1.7,5.2);
  scene.add(new THREE.AmbientLight(0x3A4A60,.7));const sun=new THREE.DirectionalLight(0xFFF1DC,1.25);sun.position.set(4,3,2);scene.add(sun);
  glowT=makeGlow();
  // stars: short lines along the flight axis, so speed turns them into streaks
  sx=new Float32Array(NS);sy=new Float32Array(NS);sz=new Float32Array(NS);starArr=new Float32Array(NS*6);
  for(let i=0;i<NS;i++){resetStar(i);sz[i]=-300*Math.random();}
  starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.BufferAttribute(starArr,3));
  scene.add(new THREE.LineSegments(starGeo,new THREE.LineBasicMaterial({color:0xDDE8FF,transparent:true,opacity:.9,fog:false})));
  // far planets for depth
  giant=new THREE.Mesh(new THREE.SphereGeometry(60,48,32),new THREE.MeshStandardMaterial({map:bandTex(['#C9A27A','#E2C49B','#A97E58','#EBD8B9','#B98F67'],3),roughness:1}));giant.position.set(-190,60,-760);giant.rotation.z=.35;scene.add(giant);
  redPlanet=new THREE.Mesh(new THREE.SphereGeometry(34,40,28),new THREE.MeshStandardMaterial({map:bandTex(['#8E3B2A','#B5543A','#6E2C22','#C46F4E'],9),roughness:1}));redPlanet.position.set(150,-30,-560);scene.add(redPlanet);
  // nebula clouds
  for(let i=0;i<14;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:makeCloud(20+i),color:[0x8A4FD8,0xD8457A,0xFD8302,0x4F6BD8][i%4],transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
    m.scale.setScalar(70+Math.random()*90);m.userData.base=[(Math.random()*2-1)*90,(Math.random()*2-1)*50,-60-Math.random()*400];m.position.set(...m.userData.base);scene.add(m);nebulae.push(m);}
  // rocks
  for(let k=0;k<5;k++)rockGeos.push(rockGeo(k));
  rockMats=[new THREE.MeshStandardMaterial({color:0x7A6E64,roughness:.95,flatShading:true}),new THREE.MeshStandardMaterial({color:0x5E5852,roughness:.95,flatShading:true}),new THREE.MeshStandardMaterial({color:0x8C7A68,roughness:.9,flatShading:true})];
  makeShip();makeEarth();
  resize();new ResizeObserver(resize).observe(cv);return true;}
function resetStar(i){const a=Math.random()*Math.PI*2,r=1.5+Math.pow(Math.random(),.7)*60;sx[i]=Math.cos(a)*r;sy[i]=.8+Math.sin(a)*r;sz[i]=-300;}
function resize(){if(!renderer)return;const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
function rockGeo(k){const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position,r=rng(100+k);const a=r()*6,b=r()*6,c=r()*6;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=h3(Math.round(x*50),Math.round(y*50),Math.round(z*50)+k*999);
    const f=.78+.22*Math.sin(3*x+a)*Math.sin(3*y+b)*Math.sin(3*z+c)+.16*h;p.setXYZ(i,x*f,y*f*(.75+k*.05),z*f);}
  g.computeVertexNormals();return g;}
const GEO={},MAT={},geo=(k,f)=>GEO[k]||(GEO[k]=f()),mat=(k,f)=>MAT[k]||(MAT[k]=f());
function sharedGlow(color,scale){const s=new THREE.Sprite(mat('g'+color,()=>new THREE.SpriteMaterial({map:glowT,color,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})));s.scale.setScalar(scale);return s;}
function glowSprite(color,scale){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));s.scale.setScalar(scale);return s;}
function makeShip(){ship=new THREE.Group();
  const white=new THREE.MeshStandardMaterial({color:0xC9D3DC,roughness:.4,metalness:.55}),orange=new THREE.MeshStandardMaterial({color:0xFD7A02,roughness:.4,metalness:.3,emissive:0x401800}),
    navy=new THREE.MeshStandardMaterial({color:0x163A57,roughness:.45,metalness:.5});
  const fwd=m=>{m.rotation.x=-Math.PI/2;return m;};
  const body=fwd(new THREE.Mesh(new THREE.CylinderGeometry(.16,.3,1.5,18),white));ship.add(body);
  const nose=fwd(new THREE.Mesh(new THREE.ConeGeometry(.16,.55,18),orange));nose.position.z=-1.02;ship.add(nose);
  const band=fwd(new THREE.Mesh(new THREE.CylinderGeometry(.245,.25,.14,18),orange));band.position.z=-.15;ship.add(band);
  const wing=new THREE.Mesh(new THREE.BoxGeometry(1.8,.05,.55),navy);wing.position.set(0,-.03,.28);ship.add(wing);
  for(const s of[-1,1]){const tip=new THREE.Mesh(new THREE.BoxGeometry(.08,.24,.5),orange);tip.position.set(s*.9,.06,.3);ship.add(tip);
    const eng=fwd(new THREE.Mesh(new THREE.CylinderGeometry(.1,.13,.55,14),navy));eng.position.set(s*.45,0,.55);ship.add(eng);
    const gl=glowSprite(0xFF9A3C,.5);gl.position.set(s*.45,0,.9);ship.add(gl);glows.push(gl);}
  const fin=new THREE.Mesh(new THREE.BoxGeometry(.04,.36,.42),orange);fin.position.set(0,.24,.5);ship.add(fin);
  const pit=new THREE.Mesh(new THREE.SphereGeometry(.15,18,12),new THREE.MeshStandardMaterial({color:0x0B1E2E,emissive:0x1E6FA8,emissiveIntensity:.55,metalness:.9,roughness:.12}));pit.scale.set(1,.75,2);pit.position.set(0,.15,-.38);ship.add(pit);
  const main=glowSprite(0xFF7A1A,.45);main.position.set(0,-.02,.95);ship.add(main);glows.push(main);
  
  ship.scale.setScalar(.8);ship.position.set(0,.5,0);scene.add(ship);}
function makeEarth(){const RE=30;earthG=new THREE.Group();
  const map=new THREE.TextureLoader().load(EARTH,t=>{t.anisotropy=renderer.capabilities.getMaxAnisotropy();if(mode==='idle'){earthG.visible=true;earthG.position.set(0,0,-1100);renderer.render(scene,camera);earthG.visible=false;}});
  globe=new THREE.Mesh(new THREE.SphereGeometry(RE,96,64),new THREE.MeshStandardMaterial({map,roughness:.9,metalness:0}));earthG.add(globe);
  const lat=6.93*Math.PI/180,phi=(79.85+180)/360*Math.PI*2;faceY=-Math.atan2(-Math.cos(phi),Math.sin(phi));globe.rotation.y=faceY;
  clouds=new THREE.Mesh(new THREE.SphereGeometry(RE*1.012,64,48),new THREE.MeshStandardMaterial({map:cloudTex(),transparent:true,depthWrite:false,roughness:1}));earthG.add(clouds);
  const atm=new THREE.Mesh(new THREE.SphereGeometry(RE*1.06,64,48),new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,
    vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-abs(dot(vN,vV)),2.6);gl_FragColor=vec4(.35,.65,1.,1.)*f*1.5;}'}));earthG.add(atm);
  beacon=glowSprite(0xFFFFFF,7);beacon.position.set(-Math.cos(phi)*Math.cos(lat)*RE,Math.sin(lat)*RE,Math.sin(phi)*Math.cos(lat)*RE).multiplyScalar(1.04);globe.add(beacon);const core=glowSprite(0xFFFFFF,2.6);beacon.add(core);core.scale.setScalar(.45);ringM=new THREE.Mesh(new THREE.RingGeometry(.9,1,48),new THREE.MeshBasicMaterial({color:0xFFE2B8,transparent:true,depthWrite:false}));ringM.position.copy(beacon.position);ringM.lookAt(beacon.position.clone().multiplyScalar(2));globe.add(ringM);
  earthG.visible=false;scene.add(earthG);}
/* ---------- objects ---------- */
function add(o){o.age=0;o.s=o.m.scale.x;if(o.k!=='bolt')o.m.scale.setScalar(.001);scene.add(o.m);live.push(o);return o;}
function kill(o){o.dead=1;scene.remove(o.m);}
function clearAll(){live.forEach(kill);live=[];fx.forEach(f=>scene.remove(f.m));fx=[];}
function spawnRock(deco){const S=STAGES[stage];let x,y,size;
  if(deco){const a=Math.random()*Math.PI*2,r=8+Math.random()*24;x=Math.cos(a)*r;y=.5+Math.sin(a)*r*.7;size=1+Math.random()*2.6;}
  else{const aim=R()<S.aim,a1=R(),a2=R();size=.45+R()*.7;
    if(aim){x=clamp(ship.position.x+(a1-.5)*.8,-LANE.x,LANE.x);y=clamp(ship.position.y+(a2-.5)*.4,LANE.y0,LANE.y1);}
    else{x=(a1*2-1)*LANE.x;y=LANE.y0+a2*(LANE.y1-LANE.y0);}}
  const m=new THREE.Mesh(rockGeos[Math.floor(Math.random()*5)],rockMats[Math.floor(Math.random()*3)]);m.scale.setScalar(size);m.position.set(x,y,-150);
  m.rotation.set(Math.random()*6,Math.random()*6,0);add({k:'rock',m,r:size,deco,rx:(Math.random()-.5)*2.4,ry:(Math.random()-.5)*2.4,v:S.speed*(deco?.9:1)});}
function spawnOrb(){const S=STAGES[stage],g=new THREE.Group();g.add(new THREE.Mesh(geo('orb',()=>new THREE.SphereGeometry(.2,16,12)),mat('orb',()=>new THREE.MeshBasicMaterial({color:0xFFB04A}))));g.add(sharedGlow(0xFD7A02,1.6));
  g.position.set((R()*2-1)*LANE.x,LANE.y0+R()*(LANE.y1-LANE.y0),-150);add({k:'orb',m:g,r:.2,v:S.speed});}
function spawnAlien(){const S=STAGES[stage],g=new THREE.Group();
  const hull=new THREE.Mesh(geo('hull',()=>new THREE.SphereGeometry(1,24,12)),mat('hull',()=>new THREE.MeshStandardMaterial({color:0x58707A,metalness:.7,roughness:.32})));hull.scale.set(1,.26,1);g.add(hull);
  const dome=new THREE.Mesh(geo('dome',()=>new THREE.SphereGeometry(.4,18,10,0,Math.PI*2,0,Math.PI/2)),mat('dome',()=>new THREE.MeshStandardMaterial({color:0x103038,emissive:0x2FD0BE,emissiveIntensity:.8,metalness:.5,roughness:.2})));dome.position.y=.12;g.add(dome);
  const ring=new THREE.Mesh(geo('ring',()=>new THREE.TorusGeometry(1,.05,6,28)),mat('ring',()=>new THREE.MeshBasicMaterial({color:0x6FFFEA})));ring.rotation.x=Math.PI/2;g.add(ring);
  const gl=sharedGlow(0x2FD0BE,3);g.add(gl);g.scale.setScalar(1.35);
  const x0=(R()*2-1)*2.2,y0=.4+R()*.9;g.position.set(x0,y0,-150);add({k:'alien',m:g,r:1.3,ph:0,t:0,x0,fire:.5,v:S.speed*.7});}
function spawnBolt(from){const g=new THREE.Group();g.add(new THREE.Mesh(geo('bolt',()=>new THREE.SphereGeometry(.12,10,8)),mat('bolt',()=>new THREE.MeshBasicMaterial({color:0xC8FFF6}))));g.add(sharedGlow(0x2FE8D0,1.2));
  g.position.copy(from);const vel=ship.position.clone().sub(from).normalize().multiplyScalar(24);add({k:'bolt',m:g,r:.14,vel,age:0});if(snd.ac)snd.zap();}
function boom(pos,color,s){const m=glowSprite(color,.5);m.position.copy(pos);scene.add(m);fx.push({m,t:0,d:.45,s});}
/* ---------- flow ---------- */
function hud(){$('sh').textContent='●'.repeat(Math.max(0,shields))+'○'.repeat(Math.max(0,maxSh-shields));$('pt').textContent=total+stagePts;}
function setEnv(i){const S=STAGES[i];scene.background.setHex(S.bg);scene.fog=i===1?new THREE.FogExp2(0x1A0B2E,.011):null;
  nebulae.forEach((n,k)=>{n.userData.op=i===1?.55:(k%5===0?.16:0);n.material.opacity=0;n.position.set(...n.userData.base);});giant.visible=i===0;redPlanet.visible=i===2;}
function prepStage(i){stage=i;st=0;R=rng(SEED*10+i);clearAll();shields=maxSh;stagePts=0;spawnT=.6;orbT=1.2;alienT=1.2;decoT=0;inv=0;setEnv(i);cruise=STAGES[i].speed*.8;earthG.visible=false;
  pips(i);$('ln').textContent=i+1;hud();$('clock').textContent=STAGES[i].dur.toFixed(1)+'s';}
function startWarp(d,atPeak,atEnd){mode='warp';warp={t:0,d,atPeak,atEnd,peaked:0};snd.warp(d);navigator.vibrate&&navigator.vibrate([20,60,90]);}
function beginPlay(){mode='play';toast(`Stage ${stage+1}: ${STAGES[stage].name}`,1500);}
function stageClear(){total+=stagePts+shields*100;stagePts=0;hud();
  if(stage<2){toast(`Stage ${stage+1} cleared`,900);startWarp(2.2,()=>prepStage(stage+1),beginPlay);}
  else startWarp(2.8,prepArrive,()=>{mode='arrive';arr={t:0};toast("Colombo. Someone's waiting.",2200);});}
function stageFail(){mode='pause';pauseT=.9;toast('Shields down. Try this stage again.',1400);}
function prepArrive(){clearAll();scene.fog=null;scene.background.setHex(0x02050B);nebulae.forEach(n=>{n.userData.op=0;n.material.opacity=0;});giant.visible=redPlanet.visible=false;cruise=6;
  earthG.visible=true;earthG.position.set(0,-4,-170);pips(3);$('clock').textContent='Earth';}
function hit(o){if(inv>0)return;shields--;inv=1.2;shake=.4;hitFl=.55;snd.hit();navigator.vibrate&&navigator.vibrate([40,30,40]);boom(o.m.position,0xFF7A3A,4);kill(o);hud();if(shields<=0)stageFail();}
/* ---------- sound (made in code) ---------- */
const snd={ac:null,hum:null,nb:null,
  init(){try{const AC=window.AudioContext||window.webkitAudioContext;this.ac=new AC();this.out=this.ac.createGain();this.out.gain.value=.55;this.out.connect(this.ac.destination);
    const o=this.ac.createOscillator(),f=this.ac.createBiquadFilter(),g=this.ac.createGain();o.type='sawtooth';o.frequency.value=46;f.type='lowpass';f.frequency.value=150;g.gain.value=.05;o.connect(f).connect(g).connect(this.out);o.start();this.hum=g;
    const b=this.ac.createBuffer(1,this.ac.sampleRate,this.ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=b;}catch(e){this.ac=null;}},
  env(node,t,peak,a,d){const g=this.ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);node.connect(g).connect(this.out);return g;},
  noise(t,d){const n=this.ac.createBufferSource();n.buffer=this.nb;n.loop=true;n.start(t);n.stop(t+d+.05);return n;},
  warp(d){if(!this.ac)return;const t=this.ac.currentTime,f=this.ac.createBiquadFilter();f.type='bandpass';f.Q.value=1.3;f.frequency.setValueAtTime(180,t);f.frequency.exponentialRampToValueAtTime(3200,t+d*.55);f.frequency.exponentialRampToValueAtTime(140,t+d);
    this.noise(t,d).connect(f);this.env(f,t,.55,d*.52,d*.48);const o=this.ac.createOscillator();o.frequency.setValueAtTime(55,t);o.frequency.exponentialRampToValueAtTime(380,t+d*.55);o.frequency.exponentialRampToValueAtTime(45,t+d);this.env(o,t,.4,d*.52,d*.48);o.start(t);o.stop(t+d+.05);},
  hit(){if(!this.ac)return;const t=this.ac.currentTime,f=this.ac.createBiquadFilter();f.type='lowpass';f.frequency.value=700;this.noise(t,.4).connect(f);this.env(f,t,.7,.01,.35);},
  orb(){if(!this.ac)return;const t=this.ac.currentTime,o=this.ac.createOscillator();o.type='sine';o.frequency.setValueAtTime(880,t);o.frequency.exponentialRampToValueAtTime(1500,t+.1);this.env(o,t,.16,.01,.14);o.start(t);o.stop(t+.2);},
  zap(){if(!this.ac)return;const t=this.ac.currentTime,o=this.ac.createOscillator();o.type='square';o.frequency.setValueAtTime(900,t);o.frequency.exponentialRampToValueAtTime(220,t+.18);this.env(o,t,.05,.01,.17);o.start(t);o.stop(t+.22);},
  stop(){if(this.ac&&this.hum)this.hum.gain.setTargetAtTime(0,this.ac.currentTime,.3);}};
/* ---------- input ---------- */
addEventListener('pointermove',e=>{if(inputMode!=='mouse')return;const r=cv.getBoundingClientRect();target.x=clamp((e.clientX-(r.left+r.width/2))/(r.width*.42))*LANE.x;
  target.y=clamp(.5-clamp((e.clientY-(r.top+r.height*.62))/(r.height*.32)),LANE.y0,LANE.y1);});
cv.addEventListener('pointerdown',e=>{if(inputMode!=='drag')return;ptr={x:e.clientX,y:e.clientY,tx:target.x,ty:target.y};cv.setPointerCapture(e.pointerId);});
cv.addEventListener('pointermove',e=>{if(inputMode!=='drag'||!ptr)return;target.x=clamp(ptr.tx+(e.clientX-ptr.x)/40,-LANE.x,LANE.x);target.y=clamp(ptr.ty-(e.clientY-ptr.y)/60,LANE.y0,LANE.y1);});
cv.addEventListener('pointerup',()=>{ptr=null;});
addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')&&mode!=='idle'){keys[e.key]=1;e.preventDefault();if(inputMode==='mouse')inputMode='keys';}});
addEventListener('keyup',e=>{keys[e.key]=0;});
$('go').onclick=async()=>{if(!renderer)return;$('go').disabled=true;snd.init();
  if(await startTilt())$('how').textContent='Tilt your phone to steer. Dodge everything and grab the orange orbs.';
  else if(fine){inputMode='mouse';$('how').textContent='Move your mouse to steer, or use the arrow keys. Dodge everything and grab the orange orbs.';}
  else{inputMode='drag';$('how').textContent='Drag on the screen to steer. Dodge everything and grab the orange orbs.';}
  $('ov').classList.add('off');startWarp(3.2,()=>prepStage(0),beginPlay);};
/* ---------- loop ---------- */
const tmp=V3(),bw=V3();
function update(dt,now){const tt=now/1000;
  if(inputMode==='keys'){target.x=clamp(target.x+((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*5*dt,-LANE.x,LANE.x);target.y=clamp(target.y+((keys.ArrowUp?1:0)-(keys.ArrowDown?1:0))*3*dt,LANE.y0,LANE.y1);}
  if(inputMode==='tilt'){const k=Math.min(1,dt*12),dz=v=>Math.abs(v)<.04?0:v;target.x+=(clamp(dz(tilt.x)*1.15)*LANE.x-target.x)*k;target.y+=(clamp(.5+dz(tilt.y)*1.1,LANE.y0,LANE.y1)-target.y)*k;}
  let fov=60,wf=0;
  if(mode==='warp'){warp.t+=dt;const k=Math.min(1,warp.t/warp.d),P=.55;
    if(k<P){const a=k/P;starV=10+720*a*a*a;fov=60+42*a*a;shake=Math.max(shake,a*a*.12);wf=a>.8?(a-.8)/.2:0;}
    else{if(!warp.peaked){warp.peaked=1;warp.atPeak();}const u=(k-P)/(1-P);starV=720*Math.pow(1-u,3)+cruise*u;fov=102-42*(1-Math.pow(1-u,2));wf=Math.max(0,1-u*2.6);}
    if(k>=1){const e=warp.atEnd;warp=null;e();}}
  else starV+=(cruise-starV)*Math.min(1,dt*2);
  camera.fov=fov;camera.updateProjectionMatrix();
  // stars
  const len=clamp(starV*.03,.12,70);
  for(let i=0;i<NS;i++){sz[i]+=starV*dt;if(sz[i]>6){resetStar(i);sz[i]-=Math.random()*20;}const q=i*6;starArr[q]=starArr[q+3]=sx[i];starArr[q+1]=starArr[q+4]=sy[i];starArr[q+2]=sz[i];starArr[q+5]=sz[i]-len;}
  starGeo.attributes.position.needsUpdate=true;
  // ship
  if(mode!=='arrive'&&mode!=='done'){const p=ship.position;p.x+=(target.x-p.x)*Math.min(1,dt*7);p.y+=(target.y-p.y)*Math.min(1,dt*7);
    const rz=clamp(-(target.x-p.x)*.5,-.7,.7),rx=clamp((target.y-p.y)*.35,-.3,.3),kk=Math.min(1,dt*8);ship.rotation.z+=(rz-ship.rotation.z)*kk;ship.rotation.x+=(rx-ship.rotation.x)*kk;ship.position.y+=Math.sin(tt*2.2)*.002;}
  glows.forEach((g,k)=>{const base=k===glows.length-1?.45:.5,boost=mode==='warp'?1+starV/300:1;g.scale.setScalar(base*boost*(.9+Math.random()*.2));});
  if(inv>0){inv-=dt;ship.visible=Math.floor(inv*14)%2===0;if(inv<=0)ship.visible=true;}
  // world objects
  const W=mode==='warp'?starV:null;
  for(const o of live){if(o.dead)continue;const m=o.m;if(o.k!=='bolt'&&o.age<.6){o.age+=dt;const k=Math.min(1,o.age/.6);m.scale.setScalar(o.s*k*k*(3-2*k));}
    if(o.k==='rock'){m.position.z+=(W||o.v)*dt;m.rotation.x+=o.rx*dt;m.rotation.y+=o.ry*dt;}
    else if(o.k==='orb'){m.position.z+=(W||o.v)*dt;}
    else if(o.k==='bolt'){if(W)m.position.z+=W*dt;else m.position.addScaledVector(o.vel,dt);o.age+=dt;if(o.age>4)kill(o);}
    else if(o.k==='alien'){m.rotation.y+=dt*1.5;if(W)m.position.z+=W*dt;
      else if(o.ph===0){m.position.z+=o.v*dt;if(m.position.z>-20){o.ph=1;o.t=0;}}
      else if(o.ph===1){o.t+=dt;m.position.x=clamp(o.x0+2*Math.sin(o.t*1.7),-LANE.x,LANE.x);o.fire-=dt;if(o.fire<=0&&mode==='play'){o.fire=.85;spawnBolt(m.position);}if(o.t>2.6)o.ph=2;}
      else{m.position.z+=o.v*1.8*dt;m.position.y+=1.4*dt;}}
    if(m.position.z>8)kill(o);}
  if(mode==='play'){const S=STAGES[stage];st+=dt;$('clock').textContent=Math.max(0,S.dur-st).toFixed(1)+'s';
    if(st<S.dur-1.6){spawnT-=dt;if(spawnT<=0){spawnT=S.rock*(.7+R()*.6);spawnRock(false);}
      orbT-=dt;if(orbT<=0){orbT=S.orb*(.8+R()*.4);spawnOrb();}
      if(S.alien){alienT-=dt;if(alienT<=0){alienT=S.alien;spawnAlien();}}}
    decoT-=dt;if(decoT<=0){decoT=.3;spawnRock(true);}
    const sp=ship.position;
    for(const o of live){if(o.dead||o.deco)continue;const d=o.m.position.distanceTo(sp);
      if(o.k==='orb'){if(d<.9){stagePts+=50;snd.orb();boom(o.m.position,0xFD8302,2.5);kill(o);hud();}}
      else if(d<o.r*.8+.36)hit(o);
      if(mode!=='play')break;}
    if(mode==='play'&&st>=S.dur)stageClear();}
  else if(mode==='pause'){pauseT-=dt;if(pauseT<=0)startWarp(1.6,()=>prepStage(stage),beginPlay);}
  else if(mode==='arrive'){arr.t+=dt;const t=arr.t,e=1-Math.pow(1-Math.min(1,t/4),3);earthG.position.set(0,-4+e*1.5,-170+e*125);globe.rotation.y=faceY-.35*(1-e);clouds.rotation.y=faceY+.3+t*.03;
    beacon.material.opacity=.7+.3*Math.sin(t*6);beacon.scale.setScalar(7+Math.sin(t*6)*1.5);const rp=(t*.8)%1;ringM.scale.setScalar(1+rp*7);ringM.material.opacity=1-rp;
    if(t>1.6){beacon.getWorldPosition(bw);ship.position.lerp(bw,Math.min(1,dt*.9*(t-1.2)));ship.scale.setScalar(Math.max(.05,.8-(t-1.6)*.28));}
    if(t>3.9)wf=Math.min(1,(t-3.9)/.5);
    if(t>4.6){mode='done';snd.stop();finishGame({p:total,seed:SEED});}}
  else if(mode==='idle'){ship.position.x=Math.sin(tt*.8)*.3;ship.rotation.z=-Math.cos(tt*.8)*.12;}
  live=live.filter(o=>!o.dead);
  for(const f of fx){f.t+=dt;const k=f.t/f.d;f.m.scale.setScalar(.5+k*f.s);f.m.material.opacity=1-k;if(k>=1){scene.remove(f.m);f.dead=1;}}fx=fx.filter(f=>!f.dead);
  nebulae.forEach(n=>{const op=n.userData.op||0;if(op>0){n.position.z+=(mode==='warp'?starV*.5:cruise*.35)*dt;if(n.position.z>20)n.position.z-=460;const z=n.position.z;n.material.opacity=op*clamp((z+460)/90,0,1)*clamp((20-z)/70,0,1);}else n.material.opacity=0;});
  // camera
  const p=ship.position;shake*=Math.pow(.02,dt);hitFl=Math.max(0,hitFl-dt*1.6);
  camera.position.set(p.x*.5+(Math.random()-.5)*shake,p.y*.5+1.7+(Math.random()-.5)*shake,5.2);
  if(mode==='arrive'||mode==='done')camera.lookAt(0,0,-20);else camera.lookAt(p.x*.6,p.y*.45+.45,-8);
  if(wf>0){flash.style.background=mode==='arrive'?'#FFC27A':'#EAF4FF';flash.style.opacity=wf;}
  else if(hitFl>0){flash.style.background='#FF4A2A';flash.style.opacity=hitFl*.6;}else flash.style.opacity=0;}
function frame(now){const raw=Math.min(.05,(now-last)/1000||.016);last=now;sdt+=(raw-sdt)*.3;
  if(renderer){if(mode==='play'){perfN++;perfS+=raw;if(perfN===90){if(perfS/90>.024&&pr>1){pr=1;renderer.setPixelRatio(1);resize();}perfN=perfS=0;}}update(sdt,now);renderer.render(scene,camera);}requestAnimationFrame(frame);}
function prewarm(){const keep=R;R=rng(9);stage=2;spawnRock(false);spawnOrb();spawnAlien();spawnBolt(new THREE.Vector3(0,0,-60));boom(new THREE.Vector3(0,0,-900),0xFFFFFF,1);
  live.forEach(o=>{o.m.position.z=-900;o.m.scale.setScalar(1);});renderer.render(scene,camera);scene.fog=new THREE.FogExp2(0x1A0B2E,.011);renderer.render(scene,camera);scene.fog=null;clearAll();stage=0;R=keep;}
function restart(){mode='idle';warp=null;arr=null;SEED=friend!==null&&friend.seed?friend.seed:today;maxSh=friend!==null&&losses>=2?4:3;total=0;stagePts=0;shields=maxSh;
  if(!renderer)return;clearAll();stage=0;setEnv(0);cruise=8;earthG.visible=false;ship.visible=true;ship.scale.setScalar(.8);ship.position.set(0,.5,0);target.x=0;target.y=.5;inv=0;
  hud();pips(0);$('ln').textContent=1;$('clock').textContent='15.0s';$('ov').classList.remove('off');$('go').disabled=false;
  if(friend!==null&&losses>=2)$('ovp').textContent='Extra shield added for this try.';}
$('again').addEventListener('click',()=>{losses++;});
if(initGL()){prewarm();requestAnimationFrame(frame);}else $('go').disabled=true;
if(fine)$('ovp').textContent='Move your mouse to steer. Arrow keys work too.';
