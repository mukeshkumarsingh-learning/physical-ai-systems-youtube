"""Deterministic generation, standard library only. No external network."""
from pathlib import Path
from models import results
import json
HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
def build():
    data=json.loads((HERE/'fixtures.json').read_text())
    html=(HERE/'template.html').read_text()
    for placeholder,value in [('/* FIXTURES */','const FIXTURES='+json.dumps(data,separators=(',',':'))+';'),('/* MODELS */',(HERE/'models.js').read_text()),('/* UI */',(HERE/'ui.js').read_text())]:
        assert html.count(placeholder)==1;html=html.replace(placeholder,value)
    (ROOT/'learner'/'start_here.html').write_text(html)
    (ROOT/'solutions'/'reference_results.json').write_text(json.dumps(results(data),indent=2,allow_nan=False)+'\n')
if __name__=='__main__': build()
