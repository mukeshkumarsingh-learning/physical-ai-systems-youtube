"""Educational models for offline exercises. No real equipment interfaces."""
from math import sin,cos,radians,hypot,isfinite
from collections import deque
import json,sys
from pathlib import Path

def num(x, lo=-20, hi=20):
    return type(x) in (int,float) and isfinite(x) and lo<=x<=hi

def transform(d):
    keys=('ox','oy','theta','px','py')
    if not all(num(d.get(k),-180 if k=='theta' else -20,180 if k=='theta' else 20) for k in keys):
        return {'status':'INVALID_INPUT'}
    c,s=cos(radians(d['theta'])),sin(radians(d['theta']))
    x=d['ox']+c*d['px']-s*d['py']; y=d['oy']+s*d['px']+c*d['py']
    xr=x-d['ox'];yr=y-d['oy']
    return dict(status='OK',world=[x,y],inverse=[c*xr+s*yr,-s*xr+c*yr])

def reach(d):
    if not all(num(d.get(k),0.1 if k in ('a','b') else -20,10 if k in ('a','b') else 20) for k in ('a','b','x','y')):
        return {'status':'INVALID_INPUT'}
    a,b=d['a'],d['b'];r=hypot(d['x'],d['y'])
    return dict(status='REACHABLE' if abs(a-b)-1e-9<=r<=a+b+1e-9 else 'UNREACHABLE',radius=r,inner=abs(a-b),outer=a+b)

def bfs(grid):
    if not isinstance(grid,list) or len(grid)!=5 or any(type(row)!=str or len(row)!=5 or any(ch not in '.#?SGB' for ch in row) for row in grid):
        return {'status':'INVALID_MAP','distance':None,'path':[],'visited':[]}
    starts=[(r,c) for r,row in enumerate(grid) for c,ch in enumerate(row) if ch in 'SB']
    goals=[(r,c) for r,row in enumerate(grid) for c,ch in enumerate(row) if ch in 'GB']
    if len(starts)!=1 or len(goals)!=1:
        return {'status':'INVALID_ENDPOINTS','distance':None,'path':[],'visited':[]}
    s,g=starts[0],goals[0];q=deque([s]);prev={s:None};visited=[]
    while q:
        cur=q.popleft();visited.append(cur)
        if cur==g:
            path=[]
            while cur is not None:path.append(cur);cur=prev[cur]
            return {'status':'PATH_FOUND','distance':len(path)-1,'path':[list(v) for v in path[::-1]],'visited':[list(v) for v in visited]}
        for dr,dc in [(0,1),(1,0),(0,-1),(-1,0)]:
            nxt=(cur[0]+dr,cur[1]+dc);r,c=nxt
            if 0<=r<5 and 0<=c<5 and grid[r][c] not in '#?' and nxt not in prev:
                prev[nxt]=cur;q.append(nxt)
    return {'status':'NO_PATH','distance':None,'path':[],'visited':[list(v) for v in visited]}

def results(data):
    return {key:[{'id':x['id'],**f(x['grid'] if key=='maps' else x)} for x in data[key]] for key,f in [('frames',transform),('reach',reach),('maps',bfs)]}

if __name__=='__main__':
    path=Path(__file__).with_name('fixtures.json')
    print(json.dumps(results(json.loads(path.read_text())),indent=2,allow_nan=False))
