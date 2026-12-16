const fs=require('fs');const N=5;const D={u:[-1,0],d:[1,0],l:[0,-1],r:[0,1]};
function move(st,blocks,dir){const [dr,dc]=D[dir];const t=st.map(x=>x.slice());const occ=new Set(t.map(x=>x[0]*N+x[1]));const bl=new Set(blocks.map(x=>x[0]*N+x[1]));
  const order=t.map((x,i)=>i).sort((a,b)=>(t[b][0]*dr+t[b][1]*dc)-(t[a][0]*dr+t[a][1]*dc));
  for(const i of order){let [r,c]=t[i];occ.delete(r*N+c);while(true){const nr=r+dr,nc=c+dc;if(nr<0||nc<0||nr>=N||nc>=N||bl.has(nr*N+nc)||occ.has(nr*N+nc))break;r=nr;c=nc;}t[i]=[r,c];occ.add(r*N+c);}return t;}
const key=s=>s.map(x=>x[0]*N+x[1]).join(',');
function reach(start,blocks){const seen=new Map([[key(start),{s:start,p:''}]]);let q=[start];while(q.length){const nq=[];for(const s of q){const p=seen.get(key(s)).p;for(const m of 'udlr'){const n=move(s,blocks,m),k=key(n);if(!seen.has(k)){seen.set(k,{s:n,p:p+m});nq.push(n);}}}q=nq;}return seen;}
const shapes={row:t=>t.every((x,i)=>i===0||(x[0]===t[0][0]&&x[1]===t[0][1]+i)),sq:t=>t[1][0]===t[0][0]&&t[1][1]===t[0][1]+1&&t[2][0]===t[0][0]+1&&t[2][1]===t[0][1]&&t[3][0]===t[0][0]+1&&t[3][1]===t[0][1]+1};
const R=n=>Math.floor(Math.random()*n);
function make(k,blocks,shape,minL,maxL){let best=null;
  for(let it=0;it<3000;it++){const used=new Set(blocks.map(b=>b[0]*N+b[1]));const st=[];while(st.length<k){const r=R(N),c=R(N);if(used.has(r*N+c))continue;used.add(r*N+c);st.push([r,c]);}
    const all=reach(st,blocks);for(const {s,p} of all.values()){if(p.length<minL||p.length>maxL||!shapes[shape](s))continue;
      // start must not already show the shape
      if(shapes[shape](st))continue;const sc=p.length;if(!best||sc>best.par||(sc===best.par&&Math.random()<.3))best={start:st,goal:s,par:p.length,sol:p};}
    if(best&&best.par===maxL)break;}
  return best;}
const out=[make(2,[],'row',2,3),make(3,[[3,1],[1,3]],'row',4,6),make(4,[[2,2],[0,1]],'sq',5,8)];
out.forEach(o=>console.log(o?`par ${o.par} ${o.sol} start ${JSON.stringify(o.start)} goal ${JSON.stringify(o.goal)}`:'none'));
fs.writeFileSync('levels.json',JSON.stringify(out.map((o,i)=>({start:o.start,goal:o.goal,par:o.par,blocks:[[],[[3,1],[1,3]],[[2,2],[0,1]]][i]}))));
