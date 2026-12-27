"use strict";
const el=id=>document.getElementById(id),val=id=>{let s=el(id).value;return s.trim()===""?NaN:Number(s);},fmt=x=>Math.abs(x)<1e-9?"0":Number(x.toFixed(4)).toString();
const set=(id,v)=>el(id).textContent=v;
function populate(id,items){for(const d of items){const o=document.createElement("option");o.value=d.id;o.textContent=d.id.replaceAll("_"," ");el(id).append(o);}}
populate("fpreset",FIXTURES.frames);populate("rpreset",FIXTURES.reach);populate("mpreset",FIXTURES.maps);
const pick=(kind,id)=>FIXTURES[kind].find(d=>d.id===el(id).value);
let lastF=null,lastR=null,lastM=null,grid=[],shown=0,revealAll=false;
function basePlot(id,min,max){const cv=el(id),ctx=cv.getContext("2d");ctx.clearRect(0,0,480,480);const pad=42,span=max-min,scale=(480-pad*2)/span, X=x=>pad+(x-min)*scale,Y=y=>480-pad-(y-min)*scale;
 const line=(x1,y1,x2,y2,color,width=1,dash=[])=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(X(x1),Y(y1));ctx.lineTo(X(x2),Y(y2));ctx.stroke();ctx.setLineDash([]);};
 const label=(x,y,t,color="#142c3a")=>{ctx.fillStyle=color;ctx.font="15px system-ui";ctx.fillText(t,X(x)+5,Y(y)-5);};
 const dot=(x,y,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(X(x),Y(y),5,0,Math.PI*2);ctx.fill();};
 const step=span>30?10:span>15?5:span>8?2:1;
 for(let n=Math.ceil(min/step)*step;n<=max;n+=step){line(n,min,n,max,"#e2eaf0");line(min,n,max,n,"#e2eaf0");}
 if(min<=0&&max>=0){line(min,0,max,0,"#7c929e",1.6);line(0,min,0,max,"#7c929e",1.6);label(max-.5,0,"X");label(0,max-.4,"Y");}
 return {ctx,X,Y,scale,line,label,dot};
}
function getF(){return Object.fromEntries(["ox","oy","theta","px","py"].map(k=>[k,val(k)]));}
function loadF(){const d=pick("frames","fpreset");for(const k of ["ox","oy","theta","px","py"])el(k).value=d[k];lastF=null;set("fout","Predict the world point before calculating.");basePlot("plot",-5,8);}
function fcalc(){const d=getF(),r=transform(d);lastF={input:d,...r};if(r.status!=="OK"){set("fout","Invalid input: use finite numbers within stated limits.");basePlot("plot",-5,8);return;}
 const [x,y]=r.world,[u,v]=r.inverse,a=d.theta*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 const max=Math.max(4,Math.abs(x)+2,Math.abs(y)+2,Math.abs(d.ox)+2,Math.abs(d.oy)+2),p=basePlot("plot",-max,max);
 p.line(d.ox,d.oy,d.ox+1.7*c,d.oy+1.7*s,"#087c83",3);p.label(d.ox+1.7*c,d.oy+1.7*s,"x′","#087c83");
 p.line(d.ox,d.oy,d.ox-1.7*s,d.oy+1.7*c,"#c06b22",3);p.label(d.ox-1.7*s,d.oy+1.7*c,"y′","#925014");
 p.line(d.ox,d.oy,x,y,"#506b7c",2,[6,4]);p.dot(d.ox,d.oy,"#103c4c");p.dot(x,y,"#087c83");p.label(x,y,"P");
 set("fout",`World point: (${fmt(x)}, ${fmt(y)})\nInverse check: (${fmt(u)}, ${fmt(v)}) local\nRotate by ${fmt(d.theta)}°, then add world origin (${fmt(d.ox)}, ${fmt(d.oy)}).`);
}
function getR(){return {a:val("a"),b:val("b"),x:val("rx"),y:val("ry")};}
function loadR(){const d=pick("reach","rpreset");el("a").value=d.a;el("b").value=d.b;el("rx").value=d.x;el("ry").value=d.y;lastR=null;set("rout","Predict the radius and ideal reach.");basePlot("reachplot",-5,5);}
function rcalc(){const d=getR(),r=reach(d);lastR={input:d,...r};if(r.status==="INVALID_INPUT"){set("rout","Invalid input: positive link lengths and finite target within stated limits.");basePlot("reachplot",-5,5);return;}
 const max=Math.max(4,r.outer+1,r.radius+1),p=basePlot("reachplot",-max,max),ctx=p.ctx;
 ctx.fillStyle="#d6f7e9";ctx.beginPath();ctx.arc(p.X(0),p.Y(0),r.outer*p.scale,0,2*Math.PI);ctx.arc(p.X(0),p.Y(0),r.inner*p.scale,0,2*Math.PI,true);ctx.fill("evenodd");
 p.line(-max,0,max,0,"#7c929e");p.line(0,-max,0,max,"#7c929e");p.line(0,0,d.x,d.y,"#506b7c",2,[6,4]);p.dot(d.x,d.y,r.status==="REACHABLE"?"#087c83":"#b34329");p.label(d.x,d.y,"target");
 set("rout",`${r.status} (ideal geometry only)\nTarget radius: ${fmt(r.radius)}\nIdeal radial range: [${fmt(r.inner)}, ${fmt(r.outer)}]\nNo collision, joint-limit or motion validation.`);
}
function loadM(){grid=pick("maps","mpreset").grid.map(r=>r.split(""));clearM();drawGrid();}
function clearM(){lastM=null;shown=0;revealAll=false;set("mout","Predict the route length or explain why there is no path.");buttons();}
function buttons(){el("next").disabled=!lastM||shown>=lastM.visited.length;el("show").disabled=!lastM;el("mexport").disabled=!lastM;}
function drawGrid(){
 const pset=new Set((lastM&&revealAll?lastM.path:[]).map(x=>x.join(","))),vset=new Set((lastM?lastM.visited.slice(0,shown):[]).map(x=>x.join(",")));
 const focused=document.activeElement?.dataset?.cell;el("grid").replaceChildren();
 grid.forEach((row,r)=>row.forEach((ch,c)=>{const b=document.createElement("button"),key=r+","+c,mark=ch==="."?"·":ch; b.type="button";b.dataset.cell=key;b.className="cell"+(ch==="#"?" block":ch==="?"?" unknown":pset.has(key)?" route":vset.has(key)?" seen":"")+("SGB".includes(ch)?" endpoint":"");const t=document.createElement("span");t.textContent=mark;b.append(t);const small=document.createElement("small");small.textContent=key;b.append(small);
 const label={".":"free","#":"blocked","?":"unknown",S:"start",G:"goal",B:"start and goal"}[ch];b.setAttribute("aria-label",`Row ${r}, column ${c}, ${label}${pset.has(key)?", path":vset.has(key)?", expanded":""}`);b.onclick=()=>edit(r,c,el("mode").value);el("grid").append(b);}));
 if(focused)el("grid").querySelector('[data-cell="'+focused+'"]')?.focus();buttons();
}
function edit(r,c,mode){
 if(mode==="S"||mode==="G"){const other=mode==="S"?"G":"S";for(let i=0;i<5;i++)for(let j=0;j<5;j++){if(grid[i][j]==="B")grid[i][j]=other;else if(grid[i][j]===mode)grid[i][j]=".";}
 grid[r][c]=grid[r][c]===other?"B":mode;
 }else{grid[r][c]=mode;}
 clearM();drawGrid();
}
function plan(){lastM=bfs(grid.map(r=>r.join("")));shown=0;revealAll=false;
 if(lastM.status.startsWith("INVALID"))set("mout",lastM.status+": exactly one start and one goal required; B means both.");
 else set("mout","Search calculated in the toy model. Reveal expansion steps or complete result.");
 drawGrid();}
function reveal(){if(!lastM)return;shown=Math.min(lastM.visited.length,shown+1);if(shown===lastM.visited.length){finish();return;}set("mout",`Expanded ${shown} / ${lastM.visited.length}: (${lastM.visited[shown-1].join(",")})`);drawGrid();}
function finish(){if(!lastM)return;shown=lastM.visited.length;revealAll=true;
 set("mout",lastM.status==="PATH_FOUND"?`PATH_FOUND · ${lastM.distance} edges, ${lastM.path.length} cells\n${lastM.path.map(x=>"("+x.join(",")+")").join(" → ")}\nExpanded: ${shown}. Toy plan only, not executed motion.`:lastM.status==="NO_PATH"?`NO_PATH · queue exhausted after ${shown} expanded cells. Unknown cells treated unavailable.`:lastM.status+" · exactly one start and one goal required.");drawGrid();}
function download(name,value){const blob=new Blob([JSON.stringify(value,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
el("fpreset").onchange=loadF;el("freset").onclick=loadF;el("fcalc").onclick=fcalc;el("rpreset").onchange=loadR;el("rreset").onclick=loadR;el("rcalc").onclick=rcalc;
for(const id of ["ox","oy","theta","px","py"])el(id).oninput=()=>{lastF=null;set("fout","Input changed; calculate again.");basePlot("plot",-5,8);};
for(const id of ["a","b","rx","ry"])el(id).oninput=()=>{lastR=null;set("rout","Input changed; check again.");basePlot("reachplot",-5,5);};
el("mpreset").onchange=loadM;el("mreset").onclick=loadM;el("search").onclick=plan;el("next").onclick=reveal;el("show").onclick=finish;
el("fexport").onclick=()=>download("L02_synthetic_results.json",{fixture:FIXTURES.version,frame:lastF,reach:lastR,note:FIXTURES.notice});
el("mexport").onclick=()=>{if(lastM)download("L05_synthetic_results.json",{fixture:FIXTURES.version,grid:grid.map(r=>r.join("")),...lastM,note:FIXTURES.notice});};
loadF();loadR();loadM();
