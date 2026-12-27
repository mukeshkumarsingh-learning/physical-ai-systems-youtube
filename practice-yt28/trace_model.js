function assess(run){
  const ids=new Set();
  for(const e of run.events){
    if(ids.has(e.id)) return {status:"INVALID",why:"duplicate event ID "+e.id};
    ids.add(e.id);
    if(!Number.isFinite(e.t)||e.t<0) return {status:"INVALID",why:"bad time on "+e.id};
    if(e.type==="observation"&&!(Number.isFinite(e.captured)&&e.captured>=0&&e.captured<=e.t))
      return {status:"INVALID",why:"capture time missing or after arrival on "+e.id};
  }
  const reply=run.events.find(e=>e.type==="reply");
  const obs=run.events.filter(e=>e.type==="observation"&&(e.job===undefined||e.job===run.job)).sort((a,b)=>b.captured-a.captured)[0];
  const other=run.events.find(e=>e.type==="observation"&&e.job!==undefined&&e.job!==run.job);
  if(!obs) return {status:"UNKNOWN",why:(other?other.id+" belongs to job "+other.job+". ":"")+"No observation for job "+run.job+". The state is unknown."};
  if(reply&&obs.captured<reply.t)
    return {status:"UNKNOWN_AFTER_REPLY",why:`At ${obs.captured} ms: ${obs.text}. Captured before the reply, so the state after it is unknown.`};
  return {status:"OBSERVED",why:`At ${obs.captured} ms: ${obs.text}.`+(reply?` That is ${obs.captured-reply.t} ms after the reply. Later state is unknown.`:"")};
}
if(typeof module!=="undefined") module.exports={assess};
