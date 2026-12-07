import sys,json
sys.path.insert(0,'pilot/v2')
from piloto import model,run
B,f,*_=model()
cases=[dict(remove=(4,5,6)),dict(mult={2:.5}),dict(climate=(20,.1)),dict(climate=(20,.1),restore=30)]
with open('logs/retos-python.json','w') as out:
 json.dump([run(B,f,months=60,**kw).tolist() for kw in cases],out)
