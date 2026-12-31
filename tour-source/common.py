import json,base64,numpy as np,math
X=json.load(open('/home/claude/tour2/x.json'))
f=lambda s: np.frombuffer(base64.b64decode(s),'<f4').astype(np.float64)
U=np.array([.1438,-.9896]); N=np.array([.9896,.1438]); R0=np.array([-153.1,54.]); G0=np.array([-114.5,54.])   # tour frame: x east, z south
R=lambda s,o=0: R0+U*s+N*o
W=lambda t,o=0: G0+U*t+N*o
MX,MZ,MS=-225.,-225.,450.            # main light map square
SO,SW,S0,SL=-80.,160.,-1130.,1920.   # road strip: across, along
SUN=np.array([math.sin(.384)*.755,.656,math.cos(.384)*.755]); SUN/=np.linalg.norm(SUN)
def so(x,z): dx,dz=x-R0[0],z-R0[1]; return dx*U[0]+dz*U[1],dx*N[0]+dz*N[1]
