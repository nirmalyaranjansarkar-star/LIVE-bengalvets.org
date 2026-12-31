import numpy as np,time,sys,math
from common import *
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
from embreex.rtcore import EmbreeDevice
rng=np.random.default_rng(5); t0=time.time(); log=lambda *a: print('%.0fs'%(time.time()-t0),*a,flush=True)
def soup(b): return f(b['p']).reshape(-1,3,3),f(b['c']).reshape(-1,3,3)[:,0]
L=[]   # pos(3,3) colour kind uv
P,C=soup(X['S']); Pf,Cf=soup(X['FRM']); Pc,Cc=soup(X['CL']); Pe,Ce=soup(X['EM'])
def inst(b,lst,emis=0):
    p,c=soup(b); o=[];oc=[]
    for e in lst:
        q=p.copy(); q[...,0]+=e['x']; q[...,2]-=e['y']; q[...,1]+=e.get('z',0); o.append(q)
        k=np.array([int(e['c'][i:i+2],16)/255 for i in(1,3,5)])**2.2 if e.get('c') else np.ones(3); oc.append(c*k)
    return np.concatenate(o),np.concatenate(oc)
a,b=inst(X['geo']['rt'],X['tb']); P=np.concatenate([P,a]);C=np.concatenate([C,b])
a,b=inst(X['geo']['vase'],X['tb']); P=np.concatenate([P,a]);C=np.concatenate([C,b])
a,b=inst(X['geo']['ft'],[{'x':q[0],'y':q[1]} for q in X['ft']]); P=np.concatenate([P,a]);C=np.concatenate([C,b])
P=np.concatenate([P,Pf]);C=np.concatenate([C,Cf])
# lanterns: smooth balls that glow
def ball(r,k=14,q=9):
    v=[];n=[]
    def pt(i,j): e=math.pi*i/q-math.pi/2;t=-2*math.pi*j/k; return [r*math.cos(e)*math.cos(t),r*math.sin(e),r*math.cos(e)*math.sin(t)]
    o=[]
    for i in range(q):
        for j in range(k): a,b,c,d=pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j); o+=[[a,b,c],[a,c,d]]
    return np.array(o)
lb=ball(.98); PL=[];CLn=[]
for e in X['LL']: PL.append(lb+np.array([e['x'],e['z'],-e['y']])); CLn.append(np.tile(np.array([int(e['c'][i:i+2],16)/255 for i in(1,3,5)])**2.2,(len(lb),1)))
PL=np.concatenate(PL);CLn=np.concatenate(CLn)
def tq(q):
    x,y,z,w,h,phi,u0,v0,u1,v1=q; c,d=math.cos(phi),math.sin(phi); l=(x+d*w/2,-(y-c*w/2)); r=(x-d*w/2,-(y+c*w/2)); eps=.03
    A=[l[0]+c*eps,z,l[1]-d*eps];B=[r[0]+c*eps,z,r[1]-d*eps];Cc_=[B[0],z+h,B[2]];D=[A[0],z+h,A[2]]
    return [[A,B,Cc_],[A,Cc_,D]],[[[u0,v1],[u1,v1],[u1,v0]],[[u0,v1],[u1,v0],[u0,v0]]]
SP=[];SU=[]
for q in X['SQ']: a,b=tq(q); SP+=a;SU+=b
SP=np.array(SP);SU=np.array(SU)/4096.
gp=f(X['sg']['p']).reshape(-1,3,3); gu=f(X['sg']['u']).reshape(-1,3,2); gu[...,1]=1-gu[...,1]
PR=[];PU=[];LED=[]
box={'gate':(4,1444,996,1636),'wall':(0,1026,2047,1430),'ext':(1032,1444,2044,2012)}
for n,x,y,z,w,h,phi in X['PICS']:
    if n in('gate','wall') or (n=='ext' and x<-50): a,b=tq([x,y,z,w,h,phi,*box[n]]); PR+=a;PU+=[[[u/2048,v/2048] for u,v in t] for t in b]
    else: LED.append([n,x,z,-y,w,h,phi])
gp=np.concatenate([gp,np.array(PR)]);gu=np.concatenate([gu,np.array(PU)])
# floors go to the ground light map
nrm=lambda p:(lambda v:v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-9))(np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]))
ok=np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1)>1e-5; P=P[ok];C=C[ok]
n=nrm(P); fl=(P[...,1].max(1)<.16)&(abs(n[:,1])>.9); FP=P[fl];FC=C[fl]; P=P[~fl];C=C[~fl]
flip=nrm(FP)[:,1]<0; FP[flip]=FP[flip][:,::-1]
# split long triangles so light has points to live on
def split(p,c,uv,lim):
    out=[];
    while len(p):
        e=np.stack([np.linalg.norm(p[:,(i+1)%3]-p[:,i],axis=1) for i in range(3)],1); m=e.max(1); k=e.argmax(1); big=m>lim(p)
        out.append((p[~big],c[~big],uv[~big])); p,c,uv,k=p[big],c[big],uv[big],k[big]
        if not len(p): break
        i=np.arange(len(p)); a,b,d=k,(k+1)%3,(k+2)%3; mp=(p[i,a]+p[i,b])/2; mu=(uv[i,a]+uv[i,b])/2
        p=np.concatenate([np.stack([p[i,a],mp,p[i,d]],1),np.stack([mp,p[i,b],p[i,d]],1)]); uv=np.concatenate([np.stack([uv[i,a],mu,uv[i,d]],1),np.stack([mu,uv[i,b],uv[i,d]],1)]); c=np.concatenate([c,c])
    return [np.concatenate(q) for q in zip(*out)]
def lim(p):
    c=p.mean(1); far=(abs(c[:,0]-160)>200)|(c[:,2]>170)|(c[:,2]<-160)|(c[:,0]>155); s_,o_=so(c[:,0],c[:,2]); gate=((abs(s_+984)<30)&(abs(o_)<60))|((abs(s_-656)<20)&(abs(o_)<30)); return np.where(gate,4.,np.where(far,10.,5.))
z2=lambda p:np.zeros((len(p),3,2))
parts=[]
for p,c,uv,kind in((P,C,z2(P),0),(Pc,Cc,z2(Pc),1),(gp,np.ones((len(gp),3)),gu,2),(SP,np.ones((len(SP),3)),SU,3),(PL,CLn,z2(PL),4),(Pe,Ce,z2(Pe),5)):
    p,c,uv=split(p,c,uv,lim); parts.append((p,c,uv,np.full(len(p),kind)))
P,C,UV,K=[np.concatenate(q) for q in zip(*parts)]; NG=nrm(P); log('tris',len(P),[int((K==i).sum()) for i in range(6)])
# things that only throw shade: trees and chairs
def quads(cn,s):
    a=rng.normal(size=(len(cn),3));a/=np.linalg.norm(a,axis=1,keepdims=True);b=np.cross(a,rng.normal(size=(len(cn),3)));b/=np.linalg.norm(b,axis=1,keepdims=True);a*=s[:,None];b*=s[:,None]
    return np.concatenate([np.stack([cn-a-b,cn+a-b,cn+a+b],1),np.stack([cn-a-b,cn+a+b,cn-a+b],1)])
TREES=json.load(open('trees.json')); lv=[];
for x,z,k,s,r in TREES:
    H=[43.9,54,46,42,36,30][int(k)]*s; w=[21,8,13,13,7,12][int(k)]*s; q=rng.normal(size=(95,3)); q/=np.linalg.norm(q,axis=1,keepdims=True); q*=rng.random((95,1))**.4; cn=np.array([x,H*.70,z])+q*np.array([w,H*.24,w]); lv.append(quads(cn,rng.uniform(1.0,1.9,95)*max(.8,w/13)))
    t=[[x-.7,0,z],[x+.7,0,z],[x,H*.6,z]]; lv.append(np.array([t,[[x,0,z-.7],[x,0,z+.7],[x,H*.6,z]]]))
lv=np.concatenate(lv)
ch=[]
for g_ in X['chairs']:
    for e in g_: ch.append([[e['x']-.8,1.4,-e['y']-.8],[e['x']+.8,1.4,-e['y']-.8],[e['x']+.8,1.4,-e['y']+.8]]); ch.append([[e['x']-.8,1.4,-e['y']-.8],[e['x']+.8,1.4,-e['y']+.8],[e['x']-.8,1.4,-e['y']+.8]])
ch=np.array(ch)
g0=np.array([[[-3000,0,-3000],[-3000,0,3000],[3000,0,3000]],[[-3000,0,-3000],[3000,0,3000],[3000,0,-3000]]],float)
AP=np.concatenate([P,lv,ch,g0]); AN=nrm(AP); nt=len(P)
ALB=np.concatenate([np.where((K==2)|(K==3),1,0)[:,None]*.35+np.where((K==2)|(K==3),0,1)[:,None]*C,np.tile([.06,.09,.03],(len(lv),1)),np.tile([.6,.6,.55],(len(ch),1)),np.tile([.16,.15,.09],(2,1))])
CLOTH=np.concatenate([K==1,np.zeros(len(AP)-nt,bool)]); LEAF=np.zeros(len(AP),bool); LEAF[nt:nt+len(lv)]=1
dev=EmbreeDevice()
def mk(sel): s=rtcs.EmbreeScene(dev); TriangleMesh(s,AP[sel].astype(np.float32)); return s
keep=np.ones(len(AP),bool); keep[:nt][(K==4)|(K==5)]=0; ids=np.flatnonzero(keep); sc=mk(keep)
def first(o,d,B=2000000):
    r=np.empty(len(o),np.int64)
    for i in range(0,len(o),B): q=sc.run(o[i:i+B].astype(np.float32),d[i:i+B].astype(np.float32),query='INTERSECT'); r[i:i+B]=np.where(q<0,-1,ids[np.maximum(q,0)])
    return r
def occ(o,d,dist=None,B=2000000):
    r=np.empty(len(o),bool)
    for i in range(0,len(o),B): r[i:i+B]=sc.run(o[i:i+B].astype(np.float32),d[i:i+B].astype(np.float32),dists=None if dist is None else dist[i:i+B].astype(np.float32),query='OCCLUDED')>=0
    return r
q=occ(np.array([[0,50,0],[0,50.,0]]),np.array([[0,-1.,0],[0,1,0]])); q2=occ(np.array([[0,50,0.]]),np.array([[0,-1.,0]]),np.array([5.])); log('occ test (True False False)',q,q2)
OCC0=bool(q[0]!=q[1])
def basis(n):
    a=np.where(abs(n[:,[0]])>.8,np.array([[0,1.,0]]),np.array([[1.,0,0]])); t=np.cross(n,a);t/=np.linalg.norm(t,axis=1,keepdims=True); return t,np.cross(n,t)
def cosdir(n,m):
    t,b=basis(n); k=len(n); u=(np.arange(m)+rng.random((k,m)))/m; v=(rng.random((k,m))+np.arange(m)*.618034)%1; r=np.sqrt(u);p=2*np.pi*v; return (r*np.cos(p))[...,None]*t[:,None]+(r*np.sin(p))[...,None]*b[:,None]+np.sqrt(1-u)[...,None]*n[:,None]
SUNC=np.array([1.70,1.58,1.42]); 
def skyc(d): h=np.clip(d[...,1],0,1)[...,None]; s=np.array([.60,.60,.60])*(1-h)+np.array([.34,.42,.56])*h; return s*np.where(d[...,[1]]>-.02,1,.25)
LM=np.array([l[:7]+[l[7]] for l in X['LAMPS']]); LP=np.c_[LM[:,0],np.where(LM[:,2]<.01,14.,LM[:,2]),-LM[:,1]]; LR=LM[:,3]; LC=(LM[:,4:7]/255)**2.2*LM[:,7:8]; LC=LC*.8+.2*LC.mean(1,keepdims=True)
from scipy.spatial import cKDTree
def lamps(o,n,sh=True):
    E=np.zeros((len(o),3)); tr=cKDTree(o)
    for i in range(len(LP)):
        D=1.75*LR[i]+.7*LP[i,1]; j=np.array(tr.query_ball_point(LP[i],D),int)
        if not len(j): continue
        v=LP[i]-o[j]; d=np.linalg.norm(v,axis=1); v/=np.maximum(d,.1)[:,None]; nd=np.clip((v*n[j]).sum(1)*.75+.25,0,1); g=(1-(d/D)**2)**2*nd*np.minimum(1,(d/2.5)+.15); s=g>.004; j,v,d,g=j[s],v[s],d[s],g[s]
        if sh and len(j): g=np.where(occ(o[j]+n[j]*.06,v,np.maximum(d-1.6,.05)),g*.10,g)
        np.add.at(E,j,g[:,None]*LC[i]*.95)
    return E
def direct(o,n,k=1):
    nd=(n*SUN).sum(1); s=np.zeros(len(o)); j=np.flatnonzero(nd>0)
    for _ in range(k): d=SUN+rng.normal(size=(len(j),3))*.006; s[j]+=~occ(o[j]+n[j]*.05,d)
    return (nd*s/k)[:,None]*SUNC
# light arriving at every triangle, both sides
cen=AP.mean(1); Ed=[];En=[]
for sg in(1,-1):
    n=AN*sg; e=direct(cen+n*.02,n); d=cosdir(n,8); r=occ(np.repeat(cen+n*.05,8,0),d.reshape(-1,3)).reshape(-1,8); e+=(skyc(d)*(~r)[...,None]).mean(1); Ed.append(e); En.append(lamps(cen+n*.02,n,False)*.8)
log('first pass')
def rad(tri,d,E,tr):
    n=AN[tri]; back=(n*d).sum(-1)>0; a=np.where(back[...,None],E[1][tri],E[0][tri]); b=np.where(back[...,None],E[0][tri],E[1][tri]); al=ALB[tri]; c=CLOTH[tri][...,None]; return np.where(c,al*(.55*a+tr*b),al*a)
BURY=None
def light(o,n,m=32,sun=2):
    global BURY; BURY=np.zeros(len(o)); D=np.zeros((len(o),3));Nn=np.zeros((len(o),3)); B=60000
    for i in range(0,len(o),B):
        oo,nn=o[i:i+B],n[i:i+B]; d=cosdir(nn,m); r=first(np.repeat(oo+nn*.05,m,0),d.reshape(-1,3)).reshape(-1,m); hit=r>=0; h=np.maximum(r,0)
        BURY[i:i+B]=(hit&((AN[h]*d).sum(-1)>0)&~CLOTH[h]&~LEAF[h]).mean(1); D[i:i+B]=np.where(hit[...,None],rad(h,d,Ed,.42),skyc(d)).mean(1); Nn[i:i+B]=np.where(hit[...,None],rad(h,d,En,.25),[.004,.005,.010]).mean(1)
    return D+direct(o,n,sun),Nn+lamps(o,n)
if __name__=='__main__':
    # which sides can be seen
    def openside(sg):
        n=NG*sg; m=20; d=cosdir(n,m).reshape(-1,3); r=first(np.repeat(P.mean(1)+n*.05,m,0),d); h=np.maximum(r,0); good=(r<0)|((AN[h]*d).sum(1)<0)|CLOTH[h]|LEAF[h]; return good.reshape(-1,m).mean(1)
    a,b=openside(1),openside(-1); front=np.ones(len(P),bool); back=(b>.4)&(K<2)|(K==1); log('back sides kept',int(back.sum()),'fronts dropped',int((~front).sum()))
    i1=np.flatnonzero(front);i2=np.flatnonzero(back)
    VP=np.concatenate([P[i1],P[i2][:,::-1]]);VC=np.concatenate([C[i1],C[i2]]);VU=np.concatenate([UV[i1],UV[i2][:,::-1]]);VK=np.concatenate([K[i1],K[i2]]);VN=nrm(VP)
    # soften normals where faces nearly agree
    N3=np.repeat(VN,3,0); V=VP.reshape(-1,3); key=np.round(np.c_[V*128,np.repeat(VC,3,0)*200,np.repeat(VK,3)[:,None]]).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); sm=np.zeros((inv.max()+1,3)); np.add.at(sm,inv,N3); sm=sm[inv]; sm/=np.maximum(np.linalg.norm(sm,axis=1,keepdims=True),1e-6); good=(sm*N3).sum(1)>.72; Nn=np.where(good[:,None],sm,N3)
    k2=np.round(np.c_[V*128,Nn*60,np.repeat(VC,3,0)*200,VU.reshape(-1,2)*4096,np.repeat(VK,3)[:,None]]).astype(np.int64); _,fi,iv=np.unique(k2,axis=0,return_index=True,return_inverse=True); iv=iv.ravel(); v=V[fi];n=Nn[fi];c=np.repeat(VC,3,0)[fi];u=VU.reshape(-1,2)[fi];k=np.repeat(VK,3)[fi]; log('verts',len(v))
    # pull sample points a little toward their face so corners do not sit inside a wall
    ctr=np.zeros_like(v);ct=np.zeros(len(v));np.add.at(ctr,iv,np.repeat(VP.mean(1),3,0));np.add.at(ct,iv,1);ctr/=ct[:,None]; o=v+(ctr-v)*np.minimum(.12,.35/np.maximum(np.linalg.norm(ctr-v,axis=1),.01))[:,None]
    o[:,1]=np.maximum(o[:,1],.05); D,Nt=light(o,n,40,3); bad=(BURY>.45)&(k!=1); I3=iv.reshape(-1,3); log('buried',int(bad.sum()))
    for _ in range(14):
        if not bad.any(): break
        sd=np.zeros((len(v),7)); src=np.c_[D,Nt,np.ones(len(v))]*(~bad)[:,None]
        for a_ in range(3):
            for b_ in range(3):
                if a_!=b_: np.add.at(sd,I3[:,a_],src[I3[:,b_]])
        g=bad&(sd[:,6]>0); D[g]=sd[g,:3]/sd[g,6:7]; Nt[g]=sd[g,3:6]/sd[g,6:7]; bad[g]=False
    q=np.flatnonzero(k==1); acc=np.zeros((len(q),3)); acn=acc.copy()
    for _ in range(3): x1,x2=light(o[q],n[q],64,1); acc+=x1/3; acn+=x2/3
    D[q]=acc;Nt[q]=acn; log('verts lit')
    np.savez('verts.npz',v=v,n=n,c=c,u=u,k=k,D=D,N=Nt,i=iv.reshape(-1,3)[:, :],fp=FP,fc=FC)
    M=1024; gx,gz=np.meshgrid((np.arange(M)+.5)/M*MS+MX,(np.arange(M)+.5)/M*MS+MZ); o=np.c_[gx.ravel(),np.full(M*M,.12),gz.ravel()]; D,Nt=light(o,np.tile([0,1.,0],(M*M,1)),16,2); np.savez('ground.npz',D=D.reshape(M,M,3).astype('f4'),N=Nt.reshape(M,M,3).astype('f4')); log('ground')
    a,b=192,2304; oo,ss=np.meshgrid(SO+(np.arange(a)+.5)/a*SW,S0+(np.arange(b)+.5)/b*SL); q=R0+ss.ravel()[:,None]*U+oo.ravel()[:,None]*N; o=np.c_[q[:,0],np.full(a*b,.12),q[:,1]]; D,Nt=light(o,np.tile([0,1.,0],(a*b,1)),16,2); np.savez('strip.npz',D=D.reshape(b,a,3).astype('f4'),N=Nt.reshape(b,a,3).astype('f4')); log('strip')
    json.dump(LED,open('led.json','w'))
