import csv
from pathlib import Path
import numpy as np
from scipy.integrate import solve_ivp
from model_clima import rhs, initial
cases={'referencia':[], 'sin_lince':[6], 'sin_zorro':[4], 'sin_lechuza':[5], 'sin_dep':[4,5,6]}
with Path(__file__).with_name('series_auditoria.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['caso','mes','P','E','C','R','Z','L','X','D','T','W'])
 for name,ids in cases.items():
  y=initial.copy();y[ids]=0
  s=solve_ivp(lambda t,y:rhs(y,20,1),(0,120),y,t_eval=np.arange(121),rtol=1e-9,atol=1e-10,max_step=.2)
  assert s.success and np.isfinite(s.y).all() and (s.y>=0).all()
  w.writerows([name,int(t),*row] for t,row in zip(s.t,s.y.T))
  print(name, np.round((s.y[[0,1,2,3],60]/initial[[0,1,2,3]]-1)*100,2))
