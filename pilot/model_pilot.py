import numpy as np
from scipy.integrate import solve_ivp
# P,E,C,R,Z,L,X,D,T; illustrative dry biomass densities
B=np.array([10000.,1500.,30.,8.,.5,.15,.25,100.,1000.]); A=100
edges=[(0,2,12.,.20),(1,3,5.,.18),(2,4,.08,.25),(3,4,.04,.25),(3,5,.03,.25),(2,6,.04,.25)]
H={2:5000,3:750,4:19,5:4,6:15,7:500}
q=.45; K=np.array([20000.,3000.]); m=np.zeros(8);m[:2]=[.03,.04]
a=[]
for j,i,f,e in edges:
 den=H[i]+sum(B[jj] for jj,ii,ff,ee in edges if ii==i)
 a.append(f*den/(B[i]*B[j]))
for i in range(2,7): m[i]=(sum(f*e for j,k,f,e in edges if k==i)-sum(f for j,k,f,e in edges if j==i))/B[i]
# positive D mortality .05; consumption 25; conversion .2
m[7]=.05; fd=25.; ad=fd*(H[7]+B[8])/(B[7]*B[8]); lam=(np.dot(m,B[:8])+q*sum(f for j,i,f,e in edges)+q*fd-fd)/B[8]
r=np.array([(m[j]*B[j]+sum(f for jj,i,f,e in edges if jj==j))/(B[j]*(1-B[j]/K[j])) for j in range(2)])
def fun(t,b,typ=None):
 mm=m.copy();kk=K.copy();aa=np.array(a);active=6<=t<12
 if active and typ=='disease':mm[2]+=.15
 if active and typ=='drought':kk[0]*=.5
 if active and typ=='predation':aa[2]*=.5
 d=np.zeros(9);d[:8]=-mm*b[:8];d[:2]+=r*b[:2]*(1-b[:2]/kk);d[8]=np.dot(mm,b[:8])-lam*b[8]
 for (j,i,f,e),av in zip(edges,aa):
  F=av*b[i]*b[j]/(H[i]+sum(b[jj] for jj,ii,ff,ee in edges if ii==i));d[j]-=F;d[i]+=e*F;d[8]+=q*F
 F=ad*b[7]*b[8]/(H[7]+b[8]);d[8]+=(q-1)*F;d[7]+=.2*F
 return d
print('m',m,'r',r,'a',a,'ad',ad,'lambda',lam,'derivative',fun(0,B))
for kind in [None,'disease','drought','predation','reduction','increase']:
 b=B.copy()
 if kind=='reduction':b[6]*=.5
 if kind=='increase':b[3]*=1.5
 sol=solve_ivp(lambda t,y:fun(t,y,kind),(0,36),b,t_eval=np.arange(37),rtol=1e-9,atol=1e-10,max_step=.05)
 print(kind, 'min ratio',np.min(sol.y/B[:,None]),'end ratios',np.round(sol.y[:,-1]/B,3))
