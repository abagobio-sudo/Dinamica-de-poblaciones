from piloto import *
import csv
B,f,m,r,lam,edges,a,H=model(.1,.1,2,4)
assert np.max(abs(f(0,B)))<1e-10
cases={'referencia':{},'sin_lince':{'remove':(6,)},'sin_zorro':{'remove':(4,)},'sin_lechuza':{'remove':(5,)},'sin_depredadores':{'remove':(4,5,6)},'doble_conejo':{'mult':{2:2}},'doble_raton':{'mult':{3:2}},'sin_conejo':{'remove':(2,)},'sin_descomponedores':{'remove':(7,)},'sequia':{'climate':(20,.1)},'recuperacion':{'climate':(20,.1),'restore':24},'perturbacion_pequena':{'mult':{2:1.01,3:.99}}}
with open('series.csv','w',newline='') as o:
 w=csv.writer(o);w.writerow(['caso','mes','P','E','C','R','Z','L','X','D','T','W'])
 for name,kw in cases.items():
  x=run(B,f,**kw);fine=run(B,f,**kw,tol=1e-11);err=np.max(abs(x-fine)/np.maximum(abs(fine),B*1e-6));assert err<.01;assert x[:,9].max()<=1+1e-9
  print(name,'60:',np.round((x[60]/B-1)*100,1),'error',err);w.writerows([name,i,*row] for i,row in enumerate(x))
  if name=='sin_depredadores':
   for i in [0,12,24,36,48,60,120]:print(i,np.round(x[i,:4]/B[:4]*100,1))
   print('peak',np.round(x[:61,2:4].max(0)/B[2:4]*100,1),'min',np.round(x[:61,:2].min(0)/B[:2]*100,1))
   assert (x[:61,2:4].max(0)/B[2:4]>=1.2).all() and (x[:61,:2].min(0)/B[:2]<=.85).all()
print('B',B,'m',m,'r',r,'lambda',lam,'a',a,'H',H)
