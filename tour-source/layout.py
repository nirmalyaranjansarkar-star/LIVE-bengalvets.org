import numpy as np,json,math,random,sys
from common import *
sys.path.insert(0,'/home/claude/v3d'); import binio
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from skimage.graph import route_through_array
random.seed(11); OLD,OA=binio.load('/home/claude/live-bengalvets.org/public/venue-tour/data/tour.bin.gz'); PN=OLD['people']
Z=np.load('verts.npz'); V=Z['v'];I=Z['i'];k=Z['k']
WX,WZ,WW,WH,WS=-335,-680,1880//2,3520//1,2   # 470 x 1760 ft at 2 cells a foot
WW,WH=944,3520
im=Image.new('L',(WW,WH),0); d=ImageDraw.Draw(im); T=V[I]; y0=T[...,1].min(1);y1=T[...,1].max(1); s=(y0<5.4)&(y1>.75)&(k[I[:,0]]<5)
for t in T[s]: d.polygon([((q[0]-WX)*WS,(q[2]-WZ)*WS) for q in t],fill=255,outline=255)
def circ(x,z,r): d.ellipse([(x-r-WX)*WS,(z-r-WZ)*WS,(x+r-WX)*WS,(z+r-WZ)*WS],fill=255)
for g in X['chairs']:
    for e in g: circ(e['x'],-e['y'],.9)
TREES=json.load(open('trees.json'))
for t in TREES: circ(t[0],t[1],1.1)
blk=np.asarray(im)>0; free=~nd.binary_dilation(blk,nd.generate_binary_structure(2,2),iterations=2)
al=Image.new('L',(WW,WH),0); a=ImageDraw.Draw(al); PT=lambda q:((q[0]-WX)*WS,(q[1]-WZ)*WS); poly=lambda ps:a.polygon([PT(p) for p in ps],fill=255)
sys.path.insert(0,'/home/claude/plan'); import geo as gg
poly([(x,-y) for x,y in gg.GROUND]); poly([R(-1062,-8.5),R(-1062,8.5),R(712,8.5),R(712,-8.5)]); poly([W(-7,2),W(7,2),W(8,-40),W(-8,-40)]); poly([(-206,92),(-161,92),(-146,8),(-206,8)])
free&=np.asarray(al)>0; lab,_=nd.label(free); st=np.array([-156,55]); L=lab[int((st[1]-WZ)*WS),int((st[0]-WX)*WS)]; assert L; walk=lab==L
print('walk cells',walk.sum()/4,'sq ft'); clear=nd.distance_transform_edt(walk)/WS
ck=lambda x,z:clear[min(WH-1,max(0,int((z-WZ)*WS))),min(WW-1,max(0,int((x-WX)*WS)))]
c2=clear[::2,::2]; cost=np.where(c2>.2,1+7/np.maximum(c2,.5)**1.3,1e6)
def path(pts,loop=True):
    out=[]; P=[(int(q[1]-WZ),int(q[0]-WX)) for q in pts]
    def near(p):
        r=np.argwhere(c2[max(0,p[0]-14):p[0]+15,max(0,p[1]-14):p[1]+15]>1.2); assert len(r),p; r=r+[max(0,p[0]-14),max(0,p[1]-14)]; return tuple(r[((r-p)**2).sum(1).argmin()])
    P=[near(p) for p in P]
    for a,b in zip(P,P[1:]+(P[:1] if loop else [])):
        y0,y1=min(a[0],b[0])-45,max(a[0],b[0])+46; x0,x1=min(a[1],b[1])-45,max(a[1],b[1])+46; y0=max(0,y0);x0=max(0,x0); q,c=route_through_array(cost[y0:y1,x0:x1],(a[0]-y0,a[1]-x0),(b[0]-y0,b[1]-x0),fully_connected=True,geometric=True); print("BLOCKED",a[1]+WX,-(a[0]+WZ),b[1]+WX,-(b[0]+WZ)) if c>1e5 else None; out+=[(r[1]+x0+WX+.5,r[0]+y0+WZ+.5) for r in q[:-1]]
    o=np.array(out); 
    for _ in range(6): o=(np.roll(o,1,0)+2*o+np.roll(o,-1,0))/4
    s=np.r_[0,np.cumsum(np.linalg.norm(np.roll(o,-1,0)-o,axis=1))]; n=int(s[-1]/2); t=np.arange(n)*s[-1]/n; oo=np.r_[o,o[:1]]; p=np.c_[np.interp(t,s,oo[:,0]),np.interp(t,s,oo[:,1])]; return p,s[-1]
Q=lambda x,y:(x,-y)
ROUTES=[]; PWO=[]
def add(p,L,mode='walk',stops=(),ys=None,w=None):
    n=max(4,int(round(L/4))); o=sum(r['pr'][1] for r in ROUTES); hw=[min(7.5,ck(*q)) if w is None else w for q in p]; ROUTES.append(dict(p=[[round(q[0],2),round(q[1],2),round(ys[i],2) if ys is not None else 0.0,round(max(.4,h),2)] for i,(q,h) in enumerate(zip(p,hw))],L=round(L,2),stops=[list(z) for z in stops],mode=mode,pr=[o,n])); return len(ROUTES)-1
def stopat(p,L,pts):
    o=[]
    for x,y,deg,pr in pts: j=np.argmin(((p-np.array(Q(x,y)))**2).sum(1)); o.append((round(j*L/len(p),1),deg,pr))
    return sorted(o)
Wm=lambda t,o:tuple(W(t,o)); LW=lambda *q:path([(z[0],z[1]) for z in q])
xy=lambda t,o:(W(t,o)[0],-W(t,o)[1])
r=[]
p,L=LW(R(-4,2),Wm(-3.6,4),Wm(-3.6,26),Q(-60,-38),Q(-17,-38),Q(-17,30),Q(-17,82),Q(-60,88),Wm(120,15),Wm(60,14),Wm(18,14),Wm(3.6,20),Wm(3.6,-4),R(6,0)); r.append(add(p,L,stops=stopat(p,L,[(*xy(t,14),188,.35) for t in range(20,150,20)]+[(-17,40,270+180,.3)])))
p,L=LW(Wm(20,13),Wm(80,12.6),Wm(146,13),Q(-70,90),Q(-40,84),Q(-68,72),Wm(100,18),Wm(40,19)); r.append(add(p,L,stops=stopat(p,L,[(*xy(t,12.6),188,.45) for t in range(30,146,10)])))
p,L=LW(Q(58.6,-92),Q(58.6,-40),Q(58.8,20),Q(68,40),Q(68,20),Q(68,-40),Q(70,-90)); r.append(add(p,L,stops=stopat(p,L,[(58.8,y,180,.3) for y in(-60,-40,-20,0)]+[(70,y,0,.5) for y in(-70,-36,-2)])))
p,L=LW(Q(-17,-14.8),Q(28,-14.8),Q(34.6,-14.8),Q(34.6,40),Q(34.6,68),Q(-8,84),Q(-17,70),Q(-17,20)); r.append(add(p,L,stops=stopat(p,L,[(34.6,10,0,.3),(34.6,30,0,.3),(-5,84,90,.4)])))
p,L=LW(Q(34,84),Q(54,98),Q(66,100),Q(64,72),Q(60,60),Q(40,66),Q(20,84),Q(0,86),Q(-30,86),Q(-44,96),Q(-20,86)); r.append(add(p,L,stops=stopat(p,L,[(64,72,0,.6),(56,98,270,.5),(66,102,0,.6),(-44,98,270,.5)])))
p,L=LW(Wm(-12,14),Wm(-40,13),Wm(-64,13),Wm(-60,24),Q(-72,-70),Q(-74,-40),Wm(-14,24)); r.append(add(p,L,stops=stopat(p,L,[(*xy(t,13),188,.5) for t in(-20,-30,-40,-50,-60)])))
p,L=LW(R(-10,-4),Q(-159,-50),Q(-158.5,-30),Q(-159,-14),R(30,-3),R(18,2)); r.append(add(p,L,stops=stopat(p,L,[(-159,-45,180,.7),(-159,-33,180,.7),(-159,-21,180,.5)])))
s=np.arange(-930,630,2.); up=np.array([R(q,3.1) for q in s]);dn=np.array([R(q,-3.1) for q in s[::-1]]); e1=np.array([R(630,3.1*math.cos(q)) for q in(.8,1.6,2.4)]);e2=np.array([R(-930,-3.1*math.cos(q)) for q in(.8,1.6,2.4)]); p=np.concatenate([up,e1,dn,e2]); L=float(np.linalg.norm(np.roll(p,-1,0)-p,axis=1).sum()); r.append(add(p,L,w=2.7))
p,L=LW(Q(-34,-84),Q(-17,-84.6),Q(4,-84),Q(24,-76),Q(26,-50),Q(4,-38),Q(-40,-38),Q(-60,-60)); cam=add(p,L,'cam',stopat(p,L,[(-30,-84,270,1),(-12,-84,270,1),(4,-84,270,1),(-10,-38,270,.6)]))
def ring(cx,cy,rx,ry): a=np.linspace(0,2*np.pi,int(max(8,2*np.pi*max(rx,ry)/2)),endpoint=False); p=np.c_[cx+rx*np.cos(a),-(cy+ry*np.sin(a))]; return p,float(np.linalg.norm(np.roll(p,-1,0)-p,axis=1).sum())
run1=add(*ring(6,112.5,20,13),'run',w=3); run2=add(*ring(58,84,5,4),'run',w=1.6)
# big slide: up the middle ladder lane, across the top, down the side lane, round the front
cy=117;zz=lambda x:max(1.,11.5*(x-71)/(92-71)+1); y1,y2=cy-3.5,cy-10.5; seg=[(x,y1,zz(x)) for x in np.arange(71,92.1,1.5)]+[(94.4,y1,12.5),(94.6,cy-7,12.5),(94.2,y2,12.5)]+[(x,y2,zz(x)) for x in np.arange(92,70.9,-1.5)]+[(69,y2,1.),(68.6,cy-7,.9),(69,y1,1.)]
sp=np.array(seg); L=float(np.linalg.norm(np.roll(sp,-1,0)-sp,axis=1).sum()); slide=add(np.c_[sp[:,0],-sp[:,1]],L,'slide',ys=sp[:,2],w=1)
sp2=sp.copy(); sp2[:,1]=2*cy-sp2[:,1]; slide2=add(np.c_[sp2[:,0],-sp2[:,1]],L,'slide',ys=sp2[:,2],w=1)
# ---- people ----
FO=OA['folk']; bank={i:FO[FO[:,4]==i][:,5:] for i in range(len(PN))}; ix=PN.index
MEN=['m_shirt']*6+['m_kurta']*3+['m_suit']*3+['m_old']*3+['m_talk']*4+['m_tee']*3; WOM=['f_saree']*6+['f_kurti']*5+['f_old']*2; KID=['k_boy','k_girl']; SIT=['s_shirt']*7+['s_saree']*5+['s_kurti']*4+['s_kurta']*3+['s_suit']*3
A=lambda a:math.atan2(-math.cos(a),-math.sin(a)); folk=[];acts=[]
import re
PL=[(p,q) for p,q in [((-157,-55),(-114,-54)),((-149,-36),(-172,-36)),((-108,-52),(-79,-59)),((-17,64),(-17,-100)),((-17,-62),(-17,-110)),((-17,-34),(-34,-90)),((59.5,20),(66,-60)),((71,-60),(88,-36)),((53,106),(78,117)),((43,62.5),(43,90)),((-26,99),(10,114)),((-43,92),(-54,117))]]
def inview(x,y):
    for (a,b),(c,d) in PL:
        L=math.hypot(c-a,d-b); u=((x-a)*(c-a)+(y-b)*(d-b))/L; w=abs((x-a)*(d-b)-(y-b)*(c-a))/L
        if math.hypot(x-a,y-b)<5 or (0<u<13 and w<1.9+u*.12): return True
    return False
def put(x,y,a,ty,z=0.,act=None,raw=False):
    if z==0 and ty[0] in 'mf' and ty not in('m_magic','m_photo','m_guard','m_gfold') and act!='walk' and inview(x,y): return
    b=random.choice(bank[ix(ty)]); folk.append([x,z,-y,a if raw else A(a),ix(ty),*[float(v) for v in b]])
    if act and act!='walk': acts.append([len(folk)-1,act])
adult=lambda:random.choice(MEN if random.random()<.6 else WOM)
H=math.pi/2; n0,n1=X['s0']
for e in X['sit'][:n1]:
    if e['s']<.8: continue
    tent=-66<e['x']<33 and -90<e['y']<72
    if tent and random.random()<.24: continue
    off=.30; a=e['a']; sofa=tent and e['y']<-70; h=e.get('z',0); h=0 if h<.5 else h
    put(e['x']-off*math.cos(a)*(.4 if sofa else 1),e['y']-off*math.sin(a)*(.4 if sofa else 1),a,random.choice(['s_suit','s_shirt','s_saree','s_kurta','s_old'][:4] if sofa else SIT),h)
for e in X['sit'][n1:]: put(e['x'],e['y']-.1,e['a'],random.choice(['s_suit','s_suit','s_saree','s_kurta']),4.0)   # the table on the stage
magic=False
for e in X['st'][:n0]:
    x,y,a,s,z=e['x'],e['y'],e['a'],e['s'],e.get('z',0)
    if -21<x<33 and 91<y<134: continue                                         # pitch: placed below
    if s<.8:
        if math.hypot(x-57.5,y-123)<7: put(x,y,a,random.choice(KID),2.75,'tramp')
        elif 70<x<99 and 57<y<92: put(x,y,a,random.choice(KID),.55,'pool')
        elif x>66 and y>100: continue                                            # slide: moving children instead
        else: put(x,y,a,random.choice(KID),0,'hop')
        continue
    if abs(x-43)<.1 and 86<y<88: put(x,y,a,'m_magic',0,'magic'); continue
    if abs(x+46.8)<.1 and abs(y-96)<.1: put(x,y,a,'m_photo',0,'shoot'); continue
    if ck(x,-y)>1.6 and x<-120: continue
    put(x,y,a,adult(),z)
for i,(x,y) in enumerate([(-2,104),(14,120),(17,101),(-3,121),(6,97)]): put(x,y,0,random.choice(['m_tee','m_shirt']),0,'kick')
for i in range(21): put(43-8.4+(i%7)*2.8,79-(i//7)*3.4,H,KID[i%2],0,'hop' if i%4==0 else None)
for i in range(6): put(35+i*3.2+random.random(),65.8,H,adult())
put(-31.5,-109.0,H,'h_saree',4.0); put(gg.FOH[0]+4,gg.FOH[1]+6.2,-H,'m_tee'); put(gg.FOH[0]+8.5,gg.FOH[1]+6.2,-H,'m_shirt')
GA=math.atan2(-.1438,.9896)   # pointing into the ground from the gate
for t,ty in((-10.2,'m_guard'),(10.2,'m_gfold')): q=xy(t,-5.2); put(q[0],q[1],GA+math.pi,ty)
for o in(9,14.5,20):
    for t,sg in((-8.2,1),(-.4,-1)): q=xy(t,o); put(q[0],q[1],GA+math.pi+sg*.55,'f_nam' if o<18 else 'h_saree')
for x,y,a,ty in((-57,99,.6,'c_cow'),(63,64,2.6,'c_tiger'),(-44,72.5+13,-H,'m_drone'),(-70,-33,0,'f_radio'),(20,80,H,'f_radio'),(-26,84,-H,'m_suit')): put(x,y,a,ty)
for (x,y,a) in((-24.5,79,H),(-20.6,79,H+.2)): put(x,y,a,random.choice(['f_kurti','m_tee']),0,'dance')
# visitors at the stalls, standing in twos and threes
def visitors(cx,cy,phi,n):
    for i in range(n):
        o=5+random.uniform(2.2,4.2); s=random.uniform(-3.6,3.6); x=cx+o*math.cos(phi)-s*math.sin(phi); y=cy+o*math.sin(phi)+s*math.cos(phi)
        if ck(x,-y)>.8 and all(math.hypot(x-f[0],-y-f[2])>2.1 for f in folk): put(x,y,phi+math.pi+random.uniform(-.4,.4),adult())
for n,t in gg.A: q=xy(t,6); visitors(q[0],q[1],GA,random.choice([1,2,2,3]))
for n,x,y in gg.BC: visitors(x,y,math.pi if n[0]=='B' else 0,random.choice([1,1,2]))
def pairs(n,xr,yr,mc=2.2):
    k=0;tr=0
    while k<n and tr<9000:
        tr+=1; x,y=random.uniform(*xr),random.uniform(*yr)
        if ck(x,-y)<mc or any(math.hypot(x-f[0],-y-f[2])<4.6 for f in folk): continue
        a=random.random()*6.28; put(x,y,a,adult(),0,'talk'); put(x+2.7*math.cos(a),y+2.7*math.sin(a),a+math.pi,adult(),0,'talk')
        if random.random()<.45: put(x+1.4*math.cos(a)-2.2*math.sin(a),y+1.4*math.sin(a)+2.2*math.cos(a),a-H,adult())
        k+=1
pairs(9,(-66,30),(74,90)); pairs(4,(-64,-40),(86,130)); pairs(6,(-150,-122),(-66,-42)); pairs(3,(-96,-72),(-90,-46)); pairs(5,(34,70),(58,100),1.9)
for _ in range(14):
    s_=random.uniform(-900,600); a=random.random()*6; o=random.choice([-1,1])*random.uniform(4.4,5.6); q=R(s_,o); put(q[0],-q[1],a,adult(),0,'talk'); put(q[0]+2.6*math.cos(a)*U[0],-q[1]+2.6,a+math.pi,adult())
still=len(folk); groups=[]
def walkers(ri,n,types=None,v=(2.8,3.3),sz=(1,1,2,2,3)):
    L=ROUTES[ri]['L']; mode=ROUTES[ri]['mode']
    for i in range(n):
        m=random.choice(sz); s=L*(i+random.random()*.6)/n; q=ROUTES[ri]['p'][int(s/L*len(ROUTES[ri]['p']))%len(ROUTES[ri]['p'])]; groups.append(dict(r=ri,s=round(s,1),d=1 if mode!='walk' or i%2==0 else -1,v=round(random.uniform(*v),2),off=round(random.uniform(1.1,1.6),2) if mode=='walk' else 0,i=len(folk),n=m))
        for j in range(m): put(q[0],-q[1],0,random.choice(types) if types else (random.choice(MEN) if j%2==0 else random.choice(WOM)),q[2],'walk')
for i,n in enumerate([15,14,11,8,11,7,7,44]): walkers(r[i],n)
walkers(cam,1,['m_photo'],sz=(1,)); walkers(run1,6,['k_boy','m_tee','k_boy'],(7,8.6),(1,)); walkers(run2,3,KID,(6,7.5),(1,)); walkers(slide,5,KID,(4,4.1),(1,)); walkers(slide2,5,KID,(4,4.1),(1,))
print('people',len(folk),'still',still,'walkers',len(folk)-still,'routes',[(q['mode'],q['L']) for q in ROUTES])
chairs=[]
for gi,g in enumerate(X['chairs']):
    for e in g: chairs.append([e['x'],0,-e['y'],A(e['a']),2 if gi<2 else 0])
balls=[[b['x'],b['z']-.35,-b['y'],0,random.randrange(4)] for b in X['balls']]
json.dump(dict(routes=ROUTES,groups=groups,acts=acts,still=still,folk=folk,chairs=chairs,balls=balls,walkm=[WX,WZ,WW,WH,WS]),open('layout.json','w')); np.save('walk.npy',np.packbits(walk.ravel()))
v=Image.fromarray((walk*90).astype('u1')).convert('RGB'); d=ImageDraw.Draw(v)
for q in ROUTES: d.line([PT((w[0],w[1])) for w in q['p']],fill=(255,190,0) if q['mode']=='walk' else (0,220,255),width=2)
for q in folk[:still]: x,y=PT((q[0],q[2])); d.ellipse([x-2,y-2,x+2,y+2],fill=(255,60,60))
v.crop((int((-215-WX)*2),int((-165-WZ)*2),WW,int((165-WZ)*2))).save('/home/claude/chk/walk.png')
