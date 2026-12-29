const m=require('./models.js'),assert=require('assert');let n=0;const eq=(a,b)=>{n++;assert.deepStrictEqual(a,b)};
let k=m.clock("clean",240);eq([k.age,k.sinceArrival,k.newestId],[40,15,3]);
k=m.clock("reordered",240);eq([k.newestId,k.lastArrivedId,k.age],[3,2,40]);
k=m.clock("missing",240);eq([k.missing,k.newestId,k.age],[1,2,140]);
k=m.clock("duplicate",240);eq([k.duplicates,k.newestId,k.age],[1,2,140]);
eq(m.clock("clean",10).status,"NO_DATA");eq(m.clock("clean",NaN).status,"INVALID_INPUT");
eq(m.drift(0.1).rows.map(r=>r.estimate),[1.1,2.2,3.3,4.4]);eq(m.drift(0.1).rows[3].residual,0.4);
eq(m.fuse(3,1,5,4).value,3.4);eq(m.fuse(3,0,5,4).status,"INVALID_INPUT");
eq(m.control("delayed",1,0).y.slice(1,4),[0.5,1,1.25]);eq(m.control("delayed",3,0).y.slice(1,4),[1.5,3,2.25]);eq(m.control("delayed",5,0).y.slice(1,4),[2.5,5,1.25]);
for(const [mode,K,d] of [["open",1,0],["open",1,-0.1],["immediate",1,0],["immediate",1,-0.1],["immediate",5,0],["delayed",1,0],["delayed",3,0],["delayed",5,0]]){const r=m.control(mode,K,d);console.log(mode,K,d,r.shape,r.overshoot,r.y.join(" "));}
eq(m.trace({order:"time"}).outcome,"UNCHANGED at 55 ms");eq(m.trace({order:"time",dropObservation:true}).outcome,"UNKNOWN");
eq(m.trace({order:"arrival",lateProgress:true}).events.map(e=>e.id),["R17","C17","O17","P17"]);
for(const p of ["rules","table"])for(const c of ["original","changed"]){const r=m.policyRun(p,c,7);console.log(p,c,JSON.stringify(r));eq(r.correct+r.unsafe+r.unnecessary+r.unknown,100);eq(m.policyRun(p,c,7),r);}
const all=m.TESTS.map(t=>t.id);eq(m.harness(all,"none").pass,6);eq(m.harness(all,"zero_for_none").fail,1);let h=m.harness(["T1"],"none");eq([h.run,h.notRun],[1,5]);
eq(m.scoreCards({}).right,0);
console.log("PASS",n,"checks");
