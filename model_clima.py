import numpy as np
import csv
from pathlib import Path
from base_f03c import B, K, m, r, a, edges, H, q, ad, lam
# Modelo didáctico: agua relativa a capacidad del compartimento (0-1), no volumen real.
W0=.8
initial=np.r_[B,W0]
def rhs(y,temp,rain):
 b=y[:9]; w=y[9]
 # entrada y pérdidas equilibradas en W=.8, T=20, lluvia=100%
 evap=2**((temp-20)/15)
 dw=.32*rain*(1-w)-.08*evap*w
 # K efectivo: suelo/agua limita capacidad vegetal; suelo residual evita K=0
 k=K*np.array([.15+.85*w/W0,.35+.65*w/W0])
 d=np.zeros(9);d[:8]=-m*b[:8];d[:2]+=r*b[:2]*(1-b[:2]/k);d[8]=np.dot(m,b[:8])-lam*b[8]
 for (j,i,f,e),av in zip(edges,a):
  F=av*b[i]*b[j]/(H[i]+sum(b[jj] for jj,ii,ff,ee in edges if ii==i));d[j]-=F;d[i]+=e*F;d[8]+=q*F
 F=ad*b[7]*b[8]/(H[7]+b[8]);d[8]+=(q-1)*F;d[7]+=.2*F
 return np.r_[d,dw]
def run(temp=20,rain=1,duration=24,step=.05):
 n=round(1/step); assert abs(n*step-1)<1e-10
 y=initial.copy(); out=[y.copy()]
 for j in range(60*n):
  t=j/n; T,R=(temp,rain) if 6<=t<6+duration else (20,1)
  # constantes por subpaso: cortes exactos de evento
  k1=rhs(y,T,R);k2=rhs(y+step*k1/2,T,R);k3=rhs(y+step*k2/2,T,R);k4=rhs(y+step*k3,T,R)
  y+=step*(k1+2*k2+2*k3+k4)/6
  assert np.all(np.isfinite(y)) and np.min(y)>=0 and y[9]<=1+1e-10
  if (j+1)%n==0:out.append(y.copy())
 return np.array(out)
if __name__=='__main__':
 cases={'referencia':(20,1,24),'sequia':(20,.1,24),'calor':(35,1,24),'lluvia':(20,2,24),'sequia_calor_exploratorio':(35,.1,24),'sequia_persistente':(20,.1,54)}
 dest=Path(__file__).parent
 ref=run(); assert np.max(np.abs(ref/initial-1))<1e-9
 with (dest/'series_clima.csv').open('w',newline='') as f:
  writer=csv.writer(f);writer.writerow(['escenario','mes','P','E','C','R','Z','L','X','D','T','agua_fraccion'])
  for name,params in cases.items():
   x=run(*params); fine=run(*params,step=.025)
   err=np.max(np.abs(x-fine)/np.maximum(initial*1e-6,np.abs(fine)))
   assert err<.01
   print(name,'convergencia',f'{err*100:.8g}%')
   for month in [6,18,30,60]:
    print(month, 'agua',round(x[month,9]*100,1),'variacion % P E C R Z L X D',np.round((x[month,:8]/B[:8]-1)*100,1))
   writer.writerows([name,i,*row] for i,row in enumerate(x))
