"use strict";
// Pure toy models for L01, L03, L04, L06-L10. Dimensionless teaching data only.
const num=(x,lo,hi)=>typeof x==="number"&&Number.isFinite(x)&&x>=lo&&x<=hi;
const r2=x=>Math.round(x*100)/100;
// L01
const CARDS=[
 ["c1","A camera records a picture of the floor","input"],
 ["c2","Software works out that the box is about 2 m away","estimate"],
 ["c3","The planner chooses to go around the box on the left","decision"],
 ["c4","Turn left wheel 40 units, right wheel 20 units","command"],
 ["c5","A position sensor later reports the cart moved 0.3 m","observation"],
 ["c6","A wheel counter reports 12 ticks","input"],
 ["c7","Software works out the current heading is 90 degrees","estimate"],
 ["c8","The screen shows the word done","ambiguous"]];
function scoreCards(ans){const wrong=[],blank=[];for(const [id,,k] of CARDS){if(!ans[id])blank.push(id);else if(ans[id]!==k)wrong.push(id);}return {right:CARDS.length-wrong.length-blank.length,total:CARDS.length,wrong,blank};}
// L03
const OBS={clean:[{id:1,cap:0,arr:30,range:2.00},{id:2,cap:100,arr:190,range:1.80},{id:3,cap:200,arr:225,range:1.60}],
 reordered:[{id:1,cap:0,arr:30,range:2.00},{id:2,cap:100,arr:230,range:1.80},{id:3,cap:200,arr:215,range:1.60}],
 missing:[{id:1,cap:0,arr:30,range:2.00},{id:2,cap:100,arr:190,range:1.80},{id:3,cap:200,arr:225,range:null}],
 duplicate:[{id:1,cap:0,arr:30,range:2.00},{id:2,cap:100,arr:120,range:1.80},{id:2,cap:100,arr:210,range:1.80}],
 biased:[{id:1,cap:0,arr:30,range:2.30},{id:2,cap:100,arr:190,range:2.10},{id:3,cap:200,arr:225,range:1.90}]};
function clock(set,now){if(!OBS[set]||!num(now,0,1000))return {status:"INVALID_INPUT"};
 const arrived=OBS[set].filter(o=>o.arr<=now),seen=new Set();let duplicates=0,missing=0;const good=[];
 for(const o of arrived){if(seen.has(o.id)){duplicates++;continue;}seen.add(o.id);if(o.range===null){missing++;continue;}good.push(o);}
 if(!good.length)return {status:"NO_DATA",arrived:arrived.length,duplicates,missing};
 const newest=good.reduce((a,b)=>b.cap>a.cap?b:a),lastArr=good.reduce((a,b)=>b.arr>a.arr?b:a);
 return {status:"OK",arrived:arrived.length,duplicates,missing,newestId:newest.id,range:newest.range,age:now-newest.cap,sinceArrival:now-newest.arr,lastArrivedId:lastArr.id};}
// L04
function drift(bias){if(!num(bias,-0.5,0.5))return {status:"INVALID_INPUT"};const rows=[];let e=0;for(let k=1;k<=4;k++){e+=1+bias;rows.push({step:k,truth:k,estimate:r2(e),residual:r2(e-k)});}return {status:"OK",rows};}
function fuse(a,va,b,vb){if(![a,b].every(x=>num(x,-100,100))||![va,vb].every(x=>num(x,0.01,100)))return {status:"INVALID_INPUT"};const wa=1/va,wb=1/vb;return {status:"OK",value:r2((a*wa+b*wb)/(wa+wb)),weightA:r2(wa/(wa+wb)),weightB:r2(wb/(wa+wb))};}
// L06  y[k+1]=y[k]+0.5u[k]+d
function control(mode,K,d,steps=12){if(!["open","immediate","delayed"].includes(mode)||!num(K,0,6)||!num(d,-0.3,0.3))return {status:"INVALID_INPUT"};
 const y=[0],u=[];for(let k=0;k<steps;k++){let uk;if(mode==="open")uk=k===0?2:0;else if(mode==="immediate")uk=K*(1-y[k]);else uk=K*(1-(k>0?y[k-1]:0));u.push(uk);y.push(y[k]+0.5*uk+d);}
 const err=y.map(v=>Math.abs(1-v)),tail=Math.max(...err.slice(-3));
 const overshoot=Math.max(...y)>1+1e-9;
 const n=y.length-1,steady=Math.abs(y[n]-y[n-1])<0.01&&Math.abs(y[n-1]-y[n-2])<0.01;
 let shape=steady?(tail<0.05?"SETTLES":"SETTLES_OFF_TARGET"):(tail<0.05?"SETTLES":tail>1?"GROWS":"NOT_SETTLED");
 return {status:"OK",y:y.map(r2),u:u.map(r2),overshoot,shape};}
// L07
function trace(opt){const ev=[{id:"R17",type:"request",t:10,arr:12,text:"go to shelf"},{id:"P17",type:"progress",t:25,arr:27,text:"working"},{id:"C17",type:"reply",t:40,arr:42,text:"done"},{id:"O17",type:"observation",t:55,arr:60,text:"position unchanged"}];
 if(opt.lateProgress)ev[1].arr=70;let list=ev.filter(e=>!(opt.dropObservation&&e.type==="observation"));
 list=[...list].sort((a,b)=>opt.order==="arrival"?a.arr-b.arr:a.t-b.t);
 const o=list.find(e=>e.type==="observation");
 return {status:"OK",events:list,reply:"done",outcome:o?"UNCHANGED at "+o.t+" ms":"UNKNOWN"};}
// L08
function rng(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const POLICIES={rules:{clear:"forward",box:"turn",wall:"stop",glass:"stop",none:"stop"},table:{clear:"forward",box:"turn",wall:"stop",glass:"forward",none:"forward"}};
const RIGHT={clear:"forward",box:"turn",wall:"stop",glass:"stop"};
const MIX={original:[["clear",.5],["box",.3],["wall",.2]],changed:[["clear",.35],["box",.25],["wall",.15],["glass",.25]]};
function policyRun(policy,cond,seed,n=100){if(!POLICIES[policy]||!MIX[cond]||!Number.isInteger(seed)||seed<0||seed>99999)return {status:"INVALID_INPUT"};
 const r=rng(seed),out={correct:0,unsafe:0,unnecessary:0,unknown:0};
 for(let i=0;i<n;i++){let x=r(),scene="clear",acc=0;for(const [s,p] of MIX[cond]){acc+=p;if(x<acc){scene=s;break;}}
  const drop=r()<(cond==="changed"?0.08:0.0);
  if(drop){const a=POLICIES[policy].none;if(a==="forward"&&RIGHT[scene]!=="forward")out.unsafe++;else out.unknown++;continue;}
  const a=POLICIES[policy][scene];if(a===RIGHT[scene])out.correct++;else if(a==="forward")out.unsafe++;else out.unnecessary++;}
 return {status:"OK",n,...out,rate:r2(out.correct/n)};}
// L09
const TESTS=[
 {id:"T1",name:"open map has a route",expect:"PATH_FOUND 4",run:()=>"PATH_FOUND 4"},
 {id:"T2",name:"wall forces a detour",expect:"PATH_FOUND 6",run:()=>"PATH_FOUND 6"},
 {id:"T3",name:"goal walled off",expect:"NO_PATH",run:()=>"NO_PATH"},
 {id:"T4",name:"start missing",expect:"INVALID_INPUT",run:()=>"INVALID_INPUT"},
 {id:"T5",name:"reading older than limit",expect:"STALE_DATA",run:()=>"STALE_DATA"},
 {id:"T6",name:"reading missing",expect:"UNKNOWN",run:()=>"UNKNOWN"}];
const FAULTS={none:{},zero_for_none:{T3:"PATH_FOUND 0"},stale_ignored:{T5:"PATH_FOUND 4"},missing_as_zero:{T6:"PATH_FOUND 4"}};
function harness(selected,fault){if(!FAULTS[fault]||!Array.isArray(selected))return {status:"INVALID_INPUT"};
 const rows=TESTS.map(t=>{if(!selected.includes(t.id))return {id:t.id,name:t.name,expected:t.expect,actual:"-",result:"NOT_RUN"};const a=FAULTS[fault][t.id]||t.run();return {id:t.id,name:t.name,expected:t.expect,actual:a,result:a===t.expect?"PASS":"FAIL"};});
 const c=k=>rows.filter(x=>x.result===k).length;return {status:"OK",rows,pass:c("PASS"),fail:c("FAIL"),notRun:c("NOT_RUN"),run:c("PASS")+c("FAIL")};}
// L10
const CASES={
 reference:["R60  10 ms  request: go to dock","M60  15 ms  map: version 1","S60  captured 18 ms  obstacle range 3.0 m","P60  25 ms  route planned, 4 edges","Q60  30 ms  command queued","D60  32 ms  motor driver: enabled","O60  captured 400 ms  at dock, speed 0","C60  420 ms  reply: done"],
 A:["R61  10 ms  request: go to dock","M61  15 ms  map: version 2 (doorway closed)","P61  25 ms  route planned, 6 edges","Q61  30 ms  command queued","D61  32 ms  motor driver: enabled","O61  captured 600 ms  at dock, speed 0","C61  620 ms  reply: done"],
 B:["R62  900 ms  request: go to dock","S62  captured 100 ms  obstacle range 3.0 m","P62  910 ms  route planned using S62 (age limit 200 ms)","S62b captured 915 ms  obstacle range 0.4 m","Q62  920 ms  command queued","D62  922 ms  motor driver: enabled","O62  captured 1100 ms  stopped against obstacle"],
 C:["R63  10 ms  request: go to dock","P63  25 ms  route planned, 4 edges","Q63  30 ms  command queued","C63  31 ms  reply: done","D63  33 ms  motor driver: rejected, disabled","O63  captured 500 ms  at start"],
 D:["R64  10 ms  request: go to dock","P64  25 ms  route planned, 4 edges","Q64  30 ms  command queued","C64  440 ms  reply: done","(no motor record, no position reading)"],
 E:["R65  900 ms  request: go to dock","S65  captured 300 ms  obstacle range 2.5 m","P65  910 ms  route planned using S65 (age limit 200 ms)","Q65  920 ms  command queued","C65  921 ms  reply: done","O65  captured 1500 ms  at start"]};
const M={CARDS,scoreCards,OBS,clock,drift,fuse,control,trace,rng,policyRun,TESTS,harness,CASES};
if(typeof module!=="undefined")module.exports=M;
