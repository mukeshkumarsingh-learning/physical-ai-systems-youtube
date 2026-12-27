"""Check actual generated fixtures; independent distance oracle vs Python and JS."""
import json,math,random,subprocess,sys,hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
from models import transform,reach,bfs,results
data=json.loads((ROOT/'tools/fixtures.json').read_text())
n=0
def ck(test):
    global n
    if not test: raise AssertionError(f'check {n+1} failed')
    n+=1
def close(a,b):return math.isclose(a,b,rel_tol=1e-9,abs_tol=1e-9)
# independent 2D orthogonal / norm checks
for d,expected in zip(data['frames'][:4],[(3,3),(3,5),(1,2),(5,-3)]):
    out=transform(d)
    ck(all(close(a,b) for a,b in zip(out['world'],expected)))
    ck(all(close(a,b) for a,b in zip(out['inverse'],[d['px'],d['py']])))
ck(all(close(a,b) for a,b in zip(transform(data['frames'][4])['world'],[0,math.sqrt(2)])))
rng=random.Random(193)
frames=[dict(ox=rng.uniform(-20,20),oy=rng.uniform(-20,20),px=rng.uniform(-20,20),py=rng.uniform(-20,20),theta=rng.uniform(-180,180)) for _ in range(100)]
for d in frames:
    out=transform(d); dx,dy=[out['world'][i]-d[k] for i,k in enumerate(['ox','oy'])]
    ck(close(math.hypot(dx,dy),math.hypot(d['px'],d['py'])))
    ck(all(close(a,b) for a,b in zip(out['inverse'],[d['px'],d['py']])))
badframes=[{},dict(ox=None,oy=0,px=0,py=0,theta=0),dict(ox=0,oy=0,px=21,py=0,theta=0),dict(ox=0,oy=0,px=0,py=0,theta=181),dict(ox=True,oy=0,px=0,py=0,theta=0)]
for d in badframes:ck(transform(d)['status']=='INVALID_INPUT')
for d,want in zip(data['reach'],['UNREACHABLE','REACHABLE','REACHABLE','REACHABLE','UNREACHABLE']):ck(reach(d)['status']==want)
badreach=[{},dict(a=0,b=1,x=0,y=0),dict(a=2,b=1,x=21,y=0),dict(a='2',b=1,x=0,y=0)]
for d in badreach:ck(reach(d)['status']=='INVALID_INPUT')
# Independent repeated-distance relaxation over all unblocked graph cells, not BFS.
def oracle(g):
    cells={(r,c):g[r][c] for r in range(5) for c in range(5) if g[r][c] not in '#?'}
    starts=[k for k,v in cells.items() if v in 'SB'];goals=[k for k,v in cells.items() if v in 'GB']
    if len(starts)!=1 or len(goals)!=1:return 'INVALID_ENDPOINTS',None
    d={k:math.inf for k in cells};d[starts[0]]=0
    for _ in range(25):
        before=d.copy()
        for u in d:
            for v in d:
                if abs(u[0]-v[0])+abs(u[1]-v[1])==1:
                    d[u]=min(d[u],before[v]+1)
        if before==d:break
    return ('PATH_FOUND',int(d[goals[0]])) if math.isfinite(d[goals[0]]) else ('NO_PATH',None)
maps=[x['grid'] for x in data['maps']]
for _ in range(200):
    g=[[rng.choices('.#?',[6,3,1])[0] for _ in range(5)] for _ in range(5)];g[0][0]='S';g[4][4]='G';maps.append([''.join(row) for row in g])
for g in maps:
    result=bfs(g);ck((result['status'],result['distance'])==oracle(g))
    if result['status']=='PATH_FOUND':
        p=result['path'];ck(len(p)==result['distance']+1);ck(g[p[0][0]][p[0][1]] in 'SB' and g[p[-1][0]][p[-1][1]] in 'GB')
        ck(all(g[r][c] not in '#?' for r,c in p));ck(all(abs(a[0]-b[0])+abs(a[1]-b[1])==1 for a,b in zip(p,p[1:])))
    else:ck(not result['path'] and result['distance'] is None)
    ck(len({tuple(p) for p in result['visited']})==len(result['visited']))
badmaps=[[],["S...G"]*4,["S...G"]*5,["S...G","..Z..",".....",".....","....."],None]
for g in badmaps:ck(bfs(g)['status'] in ('INVALID_MAP','INVALID_ENDPOINTS'))
# Run JS models with the same input, compare structural/parity and all floating-point leaves.
payload={'frames':data['frames']+frames+badframes,'reach':data['reach']+badreach,'maps':maps+badmaps}
js="""const m=require('./tools/models.js');let p=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(JSON.stringify({frames:p.frames.map(m.transform),reach:p.reach.map(m.reach),maps:p.maps.map(m.bfs)}));"""
got=json.loads(subprocess.check_output(['node','-e',js],input=json.dumps(payload),text=True,cwd=ROOT))
want={'frames':list(map(transform,payload['frames'])),'reach':list(map(reach,payload['reach'])),'maps':list(map(bfs,payload['maps']))}
def compare(a,b):
    if isinstance(a,dict):return set(a)==set(b) and all(compare(a[k],b[k]) for k in a)
    if isinstance(a,list):return len(a)==len(b) and all(compare(x,y) for x,y in zip(a,b))
    if type(a) in (int,float):return type(b) in (int,float) and close(a,b)
    return a==b
for key in want:
    for a,b in zip(got[key],want[key]):ck(compare(a,b))
# Actual output deterministic and inline scripts syntactically valid
paths=[ROOT/'learner'/'start_here.html',ROOT/'solutions'/'reference_results.json']
before=[hashlib.sha256(p.read_bytes()).hexdigest() for p in paths]
subprocess.run([sys.executable,str(ROOT/'tools/generate.py')],check=True)
ck(before==[hashlib.sha256(p.read_bytes()).hexdigest() for p in paths])
ck(compare(json.loads(paths[1].read_text()),results(data)))
import re
blocks=re.findall(r'<script>(.*?)</script>',paths[0].read_text(),re.S)
ck(len(blocks)==3)
for script in blocks:subprocess.run(['node','--check'],input=script,text=True,check=True);ck(True)
print(f'PASS: {n} assertions; {len(payload["frames"])} frame inputs, {len(payload["reach"])} reach inputs, {len(payload["maps"])} map inputs; independent shortest-distance oracle, JS/Python parity, deterministic file rebuild, JS syntax.')
print('LIMIT: interactive DOM/browser/visual checks not run; no physical robot, no learner validation.')
