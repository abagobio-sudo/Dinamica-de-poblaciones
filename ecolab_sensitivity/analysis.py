import numpy as np
from scipy.integrate import solve_ivp
from pathlib import Path
# load original definitions without its report loop
exec(Path(__file__).with_name('original.py').read_text().split("print('m'")[0])
base=B.copy()
def run(kind,level,duration=12,horizon=60):
 def rhs(t,b,active):
  mm=m.copy(); kk=K.copy(); aa=np.array(a)
  if active:
   if kind=='disease': mm[2]+=level
   if kind=='drought': kk[0]*=level
   if kind=='rain': kk[0]*=level
  d=np.zeros(9);d[:8]=-mm*b[:8];d[:2]+=r*b[:2]*(1-b[:2]/kk);d[8]=np.dot(mm,b[:8])-lam*b[8]
  for (j,i,f,e),av in zip(edges,aa):
   F=av*b[i]*b[j]/(H[i]+sum(b[jj] for jj,ii,ff,ee in edges if ii==i));d[j]-=F;d[i]+=e*F;d[8]+=q*F
  F=ad*b[7]*b[8]/(H[7]+b[8]);d[8]+=(q-1)*F;d[7]+=.2*F
  return d
 b=base.copy(); out=[b.copy()]; b0=b.copy()
 for start,end,active in [(0,6,False),(6,6+duration,True),(6+duration,horizon,False)]:
  end=min(end,horizon)
  if end<=start: continue
  if start==6 and kind in ['lynx','mouse','fox']:
   b[{'lynx':6,'mouse':3,'fox':4}[kind]]*=level
  s=solve_ivp(lambda t,y:rhs(t,y,active),(start,end),b,t_eval=np.arange(start+1,end+1),rtol=1e-9,atol=1e-10,max_step=.1)
  assert s.success and np.isfinite(s.y).all() and (s.y>=0).all()
  out.extend(s.y.T);b=s.y[:,-1].copy()
 return np.array(out)/base*100-100
cases={'disease':[.05,.15,.3],'drought':[.75,.4,.15],'lynx':[.75,.4,0],'mouse':[1.5,2,3],'rain':[1.25,1.5,2],'fox':[1.5,2,3]}
print('Order P E C R Z L X D T; percent deviation from reference')
for k,levels in cases.items():
 for l in levels:
  x=run(k,l,12,60); peak=x[np.argmax(abs(x),axis=0),np.arange(9)]
  print(k,l,'m18',np.round(x[18],1),'m36',np.round(x[36],1),'peak60',np.round(peak,1))
