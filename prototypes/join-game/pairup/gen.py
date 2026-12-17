import random, json, sys
def ham(n, iters=4000, rnd=random):
    # serpentine start, then backbite moves for a random Hamiltonian path
    p=[]
    for r in range(n):
        row=[(r,c) for c in range(n)]
        p+= row if r%2==0 else row[::-1]
    for _ in range(iters):
        if rnd.random()<.5: p.reverse()
        end=p[-1]; nb=[(end[0]+d[0],end[1]+d[1]) for d in ((1,0),(-1,0),(0,1),(0,-1))]
        nb=[x for x in nb if 0<=x[0]<n and 0<=x[1]<n]
        x=rnd.choice(nb); i=p.index(x)
        if i==len(p)-2: continue
        p=p[:i+1]+p[i+1:][::-1]
    return p
def cut(p,k,rnd):
    L=len(p)
    for _ in range(500):
        cuts=sorted(rnd.sample(range(3,L-2),k-1))
        segs=[]; prev=0
        for c in cuts+[L]: segs.append(p[prev:c]); prev=c
        if all(len(s)>=3 for s in segs): return segs
def straight(s):  # segment that is a straight line is boring
    rs={x[0] for x in s}; cs={x[1] for x in s}
    return len(rs)==1 or len(cs)==1
def manh(a,b): return abs(a[0]-b[0])+abs(a[1]-b[1])
def score(segs):
    # prefer: few straight segments, endpoints not adjacent, detours (path longer than manhattan)
    s=0
    for g in segs:
        if straight(g): s-=3
        if manh(g[0],g[-1])<=1: s-=5
        s+= (len(g)-1-manh(g[0],g[-1]))
    return s
rnd=random.Random(int(sys.argv[1]) if len(sys.argv)>1 else 7)
out=[]
for n,k in ((4,3),(5,5),(6,6)):
    best=None
    for _ in range(300):
        segs=cut(ham(n,rnd=rnd),k,rnd)
        if not segs: continue
        sc=score(segs)
        if best is None or sc>best[0]: best=(sc,segs)
    segs=best[1]
    out.append({"n":n,"pairs":[[list(g[0]),list(g[-1])] for g in segs],"sol":[[list(x) for x in g] for g in segs]})
    grid=[['.']*n for _ in range(n)]
    for i,g in enumerate(segs):
        for x in g: grid[x[0]][x[1]]='abcdef'[i]
        grid[g[0][0]][g[0][1]]=grid[g[-1][0]][g[-1][1]]='ABCDEF'[i]
    print(n,best[0]); print('\n'.join(''.join(r) for r in grid))
json.dump(out,open('levels.json','w'))
