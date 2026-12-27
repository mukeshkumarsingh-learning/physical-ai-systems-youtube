"use strict";
// Pure models. All values are abstract toy units; never connects to equipment.
const bounded=(x,lo,hi)=>typeof x==="number" && Number.isFinite(x)&&x>=lo&&x<=hi;
function transform(d){
  if(!["ox","oy","theta","px","py"].every(k=>bounded(d[k],k==="theta"?-180:-20,k==="theta"?180:20)))return {status:"INVALID_INPUT"};
  const a=d.theta*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  const x=d.ox+c*d.px-s*d.py,y=d.oy+s*d.px+c*d.py;
  const dx=x-d.ox,dy=y-d.oy;
  return {status:"OK",world:[x,y],inverse:[c*dx+s*dy,-s*dx+c*dy]};
}
function reach(d){
  if(!["a","b","x","y"].every(k=>bounded(d[k],k==="a"||k==="b"?0.1:-20,k==="a"||k==="b"?10:20)))return {status:"INVALID_INPUT"};
  const radius=Math.hypot(d.x,d.y),inner=Math.abs(d.a-d.b),outer=d.a+d.b;
  return {status:radius>=inner-1e-9&&radius<=outer+1e-9?"REACHABLE":"UNREACHABLE",radius,inner,outer};
}
function bfs(grid){
  const fail=(status,visited=[])=>({status,distance:null,path:[],visited});
  if(!Array.isArray(grid)||grid.length!==5||grid.some(r=>typeof r!=="string"||!/^[.#?SGB]{5}$/.test(r)))return fail("INVALID_MAP");
  const starts=[],goals=[];
  for(let i=0;i<25;i++){let ch=grid[Math.floor(i/5)][i%5];if("SB".includes(ch))starts.push(i);if("GB".includes(ch))goals.push(i);}
  if(starts.length!==1||goals.length!==1)return fail("INVALID_ENDPOINTS");
  const start=starts[0],goal=goals[0],parent=new Map([[start,-1]]),queue=[start],visited=[];
  const pair=i=>[Math.floor(i/5),i%5];
  for(let head=0;head<queue.length;head++){
    const n=queue[head],r=Math.floor(n/5),c=n%5;visited.push(pair(n));
    if(n===goal){const path=[];let v=n;while(v!==-1){path.push(pair(v));v=parent.get(v);}path.reverse();return {status:"PATH_FOUND",distance:path.length-1,path,visited};}
    for(const [dr,dc] of [[0,1],[1,0],[0,-1],[-1,0]]){
      const rr=r+dr,cc=c+dc,m=rr*5+cc;
      if(rr>=0&&rr<5&&cc>=0&&cc<5&&!"#?".includes(grid[rr][cc])&&!parent.has(m)){parent.set(m,n);queue.push(m);}
    }
  }
  return fail("NO_PATH",visited);
}
if(typeof module!=="undefined")module.exports={transform,reach,bfs};
