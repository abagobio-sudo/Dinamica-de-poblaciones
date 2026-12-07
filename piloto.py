import numpy as np
from scipy.integrate import solve_ivp
# P,E,C,R,Z,L,X,D,T,W. Biomasa seca kg/km2; W adimensional.
E=[(0,2,12.,.20),(1,3,5.,.18),(2,4,.08,.25),(3,4,.04,.25),(3,5,.03,.25),(2,6,.04,.25)]
def model(p=0.1,e=0.1,feed=2,pred=4):
 B=np.array([10000*p,1500*e,30,8,.5,.15,.25,100,1000,.8]); H=np.array([5000*p,750*e,19,4,15,500]); K=2*B[:2]; q=.45
 edges=[(j,i,f*(feed if i<4 else pred),eff) for j,i,f,eff in E]; m=np.zeros(8);m[:2]=[.03,.04];m[7]=.05
 a=[f*(H[i-2]+sum(B[jj] for jj,ii,ff,ee in edges if ii==i))/(B[i]*B[j]) for j,i,f,eff in edges]
 for i in range(2,7):m[i]=(sum(f*eff for j,k,f,eff in edges if k==i)-sum(f for j,k,f,eff in edges if j==i))/B[i]
 fd=25.; ad=fd*(H[5]+B[8])/(B[7]*B[8]); lam=(np.dot(m,B[:8])+q*sum(f for j,i,f,eff in edges)+q*fd-fd)/B[8]
 r=np.array([(m[j]*B[j]+sum(f for jj,i,f,eff in edges if jj==j))/(B[j]*(1-B[j]/K[j])) for j in range(2)])
 assert min(m)>0 and lam>0
 def rhs(t,b,temp=20,rain=1):
  w=b[9];k=K*np.array([.15+.85*w/.8,.35+.65*w/.8]);d=np.zeros(10);d[:8]=-m*b[:8];d[:2]+=r*b[:2]*(1-b[:2]/k);d[8]=np.dot(m,b[:8])-lam*b[8];d[9]=.32*rain*(1-w)-.08*2**((temp-20)/15)*w
  for (j,i,f,eff),av in zip(edges,a):
   F=av*b[i]*b[j]/(H[i-2]+sum(b[jj] for jj,ii,ff,ee in edges if ii==i));d[j]-=F;d[i]+=eff*F;d[8]+=q*F
  F=ad*b[7]*b[8]/(H[5]+b[8]);d[8]+=(q-1)*F;d[7]+=.2*F
  return d
 return B,rhs,m,r,lam,edges,a,H

def run(B,rhs,remove=(),mult=None,months=120,climate=(20,1),restore=None,tol=1e-9):
 y=B.copy();y[list(remove)]=0
 if mult:
  for i,v in mult.items():y[i]*=v
 cuts=[0,months] if restore is None else [0,restore,months];out=[]
 for l,h in zip(cuts,cuts[1:]):
  c=climate if l==0 else (20,1)
  sol=solve_ivp(lambda t,b:rhs(t,b,*c),(l,h),y,t_eval=np.arange(l,h+1),rtol=tol,atol=tol*1e-2,max_step=.5)
  assert sol.success and np.isfinite(sol.y).all() and sol.y.min()>=-1e-8
  out.extend(sol.y.T if l==0 else sol.y.T[1:]);y=sol.y[:,-1]
 return np.array(out)
if __name__=='__main__':
 for p in [.03,.05,.1,.2]:
  for e in [.05,.1,.2]:
   for feed,pred in [(1,4),(2,4),(2,8),(3,8)]:
    B,f,*_=model(p,e,feed,pred); x=run(B,f,(4,5,6)); z=x[:61]/B
    if (z[:,2:4].max(0)>=1.2).all() and (z[:,:2].min(0)<=.85).all():print(p,e,feed,pred,'60',np.round(z[-1,:4],2),'min',np.round(z[:,:2].min(0),2),'120',np.round(x[-1,:4]/B[:4],2))
