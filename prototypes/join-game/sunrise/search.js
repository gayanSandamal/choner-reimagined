const {trace}=require('./trace.js');const fs=require('fs');
function wins(lv){const w=[];let run=null;for(let a=2;a<=88;a+=.1){const r=trace(lv,a*Math.PI/180);const h=r.hit;if(h&&!run)run=[a,a,r.path.length-2];else if(h)run[1]=a;else if(run){w.push(run);run=null;}}if(run)w.push(run);return w;}
const R=(a,b)=>a+Math.random()*(b-a);
function rndMirror(box){const cx=R(box[0],box[2]),cy=R(box[1],box[3]),len=R(45,80),an=R(-.6,.6)+(box[4]||0);return [cx-Math.cos(an)*len/2,cy-Math.sin(an)*len/2,cx+Math.cos(an)*len/2,cy+Math.sin(an)*len/2].map(v=>Math.round(v));}
const base=JSON.parse(fs.readFileSync('levels.json','utf8'));
// L2: one mirror in the sky
const specs=[null,{boxes:[[110,25,230,70]],need:1},{boxes:[[30,20,150,80],[190,30,290,200,1.2]],need:2}];
for(const i of [2]){let best=null;
  for(let it=0;it<60000;it++){const lv={...base[i],mirrors:specs[i].boxes.map(rndMirror)};const w=wins(lv);if(!w.length)continue;
    const tot=w.reduce((s,x)=>s+x[1]-x[0]+.1,0);if(w.some(x=>x[2]<specs[i].need))continue;if(tot<1.2||tot>4)continue;
    const sc=-Math.abs(tot-2.2);if(!best||sc>best.sc)best={sc,lv,w};}
  if(best){base[i]=best.lv;console.log('L'+(i+1),JSON.stringify(best.lv.mirrors),best.w.map(x=>x.map(v=>+v.toFixed(1))));}else console.log('L'+(i+1),'none');}
fs.writeFileSync('levels.json',JSON.stringify(base));
