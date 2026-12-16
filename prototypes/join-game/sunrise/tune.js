const {trace}=require('./trace.js');
const L=JSON.parse(require('fs').readFileSync('levels.json','utf8'));
L.forEach((lv,i)=>{const wins=[];let run=null;for(let a=2;a<=88;a+=.05){const h=trace(lv,a*Math.PI/180).hit;if(h&&!run)run=[a,a];else if(h)run[1]=a;else if(run){wins.push(run);run=null;}}if(run)wins.push(run);
  console.log('L'+(i+1),wins.map(w=>`${w[0].toFixed(1)}-${w[1].toFixed(1)} (${(w[1]-w[0]).toFixed(1)}deg) bounces ${trace(lv,(w[0]+w[1])/2*Math.PI/180).path.length-2}`).join(' | ')||'NO SOLUTION');});
