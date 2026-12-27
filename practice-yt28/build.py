"""Builds the single offline page from records.json and trace_model.js."""
from pathlib import Path
import json
H=Path(__file__).resolve().parent
page='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Trace demonstration: command, reply, observation</title><style>
body{font:17px/1.5 system-ui,sans-serif;max-width:760px;margin:0 auto;padding:16px;color:#142c3a}
h1{font-size:1.4rem}select,button{font:inherit;padding:8px;border-radius:8px}
table{border-collapse:collapse;width:100%%;table-layout:fixed;font-size:14px;margin:14px 0}td,th{border-bottom:1px solid #cdd9e0;padding:6px 4px;text-align:left;vertical-align:top;overflow-wrap:anywhere}
#out{background:#eef8f7;border:1px solid #cfe4e2;border-radius:8px;padding:12px;min-height:3em;overflow-wrap:anywhere;font-weight:600}
small{color:#4d6472}</style></head><body>
<h1>Command, reply, observation</h1>
<p><small>Invented teaching records on one simulated clock. No robot or network is involved. Predict first: what do you know about the state?</small></p>
<label for="run">Run</label> <select id="run"></select> <button id="check" type="button">Check my prediction</button>
<p><label><input type="checkbox" id="obs" checked> Include the observation</label></p>
<table><thead><tr><th>Event</th><th>Type</th><th>Captured</th><th>Arrived</th><th>Says</th></tr></thead><tbody id="rows"></tbody></table>
<div id="out" role="status"></div>
<script>const DATA=%s;</script><script>%s</script><script>
const $=i=>document.getElementById(i);
for(const r of DATA.runs){const o=document.createElement("option");o.value=r.run_id;o.textContent=r.run_id;$("run").append(o);}
const cur=()=>DATA.runs.find(r=>r.run_id===$("run").value);
const view=()=>({...cur(),events:cur().events.filter(e=>$("obs").checked||e.type!=="observation")});
function load(){$("rows").replaceChildren();for(const e of [...view().events].sort((a,b)=>a.t-b.t)){const tr=document.createElement("tr");
for(const v of [e.id+(e.job?" (job "+e.job+")":""),e.type,e.captured===undefined?"-":e.captured+" ms",e.t+" ms",e.text]){const td=document.createElement("td");td.textContent=v;tr.append(td);}$("rows").append(tr);}
$("out").textContent="Write your prediction, then check it.";}
$("run").onchange=load;$("obs").onchange=load;$("check").onclick=()=>{const a=assess(view());$("out").textContent=a.status+": "+a.why;};load();
</script></body></html>
'''
data=json.loads((H/'records.json').read_text())
(H/'trace_demo.html').write_text(page%(json.dumps(data,separators=(',',':')),(H/'trace_model.js').read_text()))
