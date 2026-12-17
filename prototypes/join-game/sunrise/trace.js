// shared ray tracer: also pasted into the page
function rectSegs(x,y,w,h){return [[x,y,x+w,y],[x+w,y,x+w,y+h],[x+w,y+h,x,y+h],[x,y+h,x,y]];}
function hitSeg(px,py,dx,dy,s){const [x1,y1,x2,y2]=s,ex=x2-x1,ey=y2-y1,den=dx*ey-dy*ex;if(Math.abs(den)<1e-9)return null;
  const t=((x1-px)*ey-(y1-py)*ex)/den,u=((x1-px)*dy-(y1-py)*dx)/den;return t>1e-6&&u>=0&&u<=1?t:null;}
function trace(lv,ang,W=300,H=400){let px=lv.sun[0],py=lv.sun[1],dx=Math.cos(ang),dy=-Math.sin(ang);const path=[[px,py]];
  const segs=[];for(const m of lv.mirrors)segs.push({s:m,k:'m'});for(const b of lv.blocks)for(const s of rectSegs(...b))segs.push({s,k:'b'});
  for(const s of rectSegs(...lv.target))segs.push({s,k:'t'});for(const s of rectSegs(0,0,W,H))segs.push({s,k:'b'});
  for(let n=0;n<8;n++){let best=null;for(const g of segs){const t=hitSeg(px,py,dx,dy,g.s);if(t!==null&&(!best||t<best.t))best={t,g};}
    if(!best)break;px+=dx*best.t;py+=dy*best.t;path.push([px,py]);
    if(best.g.k==='t')return{hit:true,path};if(best.g.k==='b')return{hit:false,path};
    const [x1,y1,x2,y2]=best.g.s;let nx=-(y2-y1),ny=x2-x1;const l=Math.hypot(nx,ny);nx/=l;ny/=l;const dot=dx*nx+dy*ny;dx-=2*dot*nx;dy-=2*dot*ny;px+=dx*.01;py+=dy*.01;}
  return{hit:false,path};}
if(typeof module!=='undefined')module.exports={trace};
