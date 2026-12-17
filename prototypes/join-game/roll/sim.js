const fs=require('fs');const src=fs.readFileSync('src.html','utf8');
const grab=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);return src.slice(i,j);};
const code=grab('const BW=','let L=0')+grab('function collideWall','/* ---- drawing')
  .replace(/navigator\.vibrate/g,'false');
const harness=`
const performance={now:()=>T*1000};let T=0;
let L=0,lv,balls=[],tilt={x:0,y:0},inputMode='ctl',hold=0,lastBump=0,keys={};
const clamp=(v,a=-1,b=1)=>Math.max(a,Math.min(b,v));
${code}
function load(i){L=i;lv=LEVELS[i];balls=lv.balls.map(([x,y])=>({x,y,vx:0,vy:0}));hold=0;}
const cl=v=>Math.max(-1,Math.min(1,v));
function step(){for(let n=0;n<4;n++)physics(1/240);T+=1/60;}
function holdT(x,y,s){for(let k=0;k<s*60;k++){tilt.x=x;tilt.y=y;step();if(hold>.6)return true;}return false;}
function pdC(tx,ty,s){for(let k=0;k<s*60;k++){const b=balls,cx=(b[0].x+b[1].x)/2,cy=(b[0].y+b[1].y)/2,vx=(b[0].vx+b[1].vx)/2,vy=(b[0].vy+b[1].vy)/2;
  tilt.x=cl((tx-cx)/40-vx/160);tilt.y=cl((ty-cy)/40-vy/160);step();if(hold>.6)return true;if(Math.hypot(tx-cx,ty-cy)<10&&Math.hypot(vx,vy)<30)return false;}return false;}
function pdFar(s){const [tx,ty]=lv.ring;for(let k=0;k<s*60;k++){const b=balls,d=b.map(q=>Math.hypot(tx-q.x,ty-q.y)),f=d[0]>d[1]?b[0]:b[1];
  if(Math.max(...d)<26){tilt.x=tilt.y=0;}else{tilt.x=cl(.75*((tx-f.x)/50-f.vx/200));tilt.y=cl(.75*((ty-f.y)/50-f.vy/200));}step();if(hold>.6)return true;}return false;}
const pos=()=>balls.map(b=>Math.round(b.x)+','+Math.round(b.y)).join(' ');
const plans=[
  ()=>holdT(0,.6,1.2)||pdC(150,350,6),
  ()=>holdT(0,1,1)||holdT(-1,0,2)||pdFar(12),
  ()=>holdT(-1,0,1.8)||pdC(150,385,2.5)||pdC(92,250,3)||pdC(92,160,3)||pdC(150,170,3)||pdFar(15),
];
for(let i=0;i<3;i++){load(i);T=0;const ok=plans[i]();console.log('L'+(i+1),ok?'SOLVED':'fail','t='+T.toFixed(1)+'s',pos(),'hold',hold.toFixed(2));}
`;
eval(harness);
eval(harness.replace(/for\(let i=0;i<3;i\+\+\)\{load.*$/m,'')+`
load(0);T=0;holdT(0,1,.8);console.log('a',pos());holdT(-1,0,1.5);console.log('b',pos());holdT(0,1,.6);console.log('c',pos());pdC(150,330,4);console.log('d',pos(),hold);
for(let k=0;k<8;k++){pdFar(.5);console.log('e',pos(),balls.map(b=>Math.round(Math.hypot(b.x-150,b.y-325))));}
`);
