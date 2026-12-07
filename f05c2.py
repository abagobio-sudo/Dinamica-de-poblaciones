import sys,json
sys.path.insert(0,'pilot/v2')
from piloto import model,run
B,f,*_=model()
cases=[{'mult':{3:2}},{'remove':[5]},{'mult':{2:2}},{'remove':[4]},{'climate':(35,1)},{'climate':(20,2)}]
cases.extend({'mult':{i:k}} for i in range(2,7) for k in (.5,1.5))
cases.extend({'climate':c} for c in [(15,1),(30,1),(20,.5),(20,1.5)])
with open('logs/f05c2-python.json','w') as out:
 json.dump([run(B,f,months=60,**case).tolist() for case in cases],out)
