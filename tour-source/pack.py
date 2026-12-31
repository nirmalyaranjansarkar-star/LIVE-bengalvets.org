import numpy as np,json,sys,os
sys.argv=['x']; import bake as B
from common import *
sys.path.insert(0,'/home/claude/v3d'); import binio
from PIL import Image,ImageFilter
from scipy import ndimage as nd
OLD,OA=binio.load('/home/claude/live-bengalvets.org/public/venue-tour/data/tour.bin.gz'); J=json.load(open('layout.json')); Z=np.load('verts.npz')
enc=lambda l:np.clip(np.round(np.sqrt(np.clip(l,0,4)/4)*255),0,255).astype('u1')
v,n,c,u,k,D,Nn,I=[Z[a] for a in('v','n','c','u','k','D','N','i')]
D=np.nan_to_num(D);Nn=np.nan_to_num(Nn)*.5
D[k==3]+=.26; inside=(v[:,0]>-67)&(v[:,0]<33)&(v[:,2]>-72)&(v[:,2]<127); s_,o_=so(v[:,0],v[:,2]); gt=((abs(s_+984)<14)|(abs(s_-656)<8))&(abs(o_)<46); Nn=Nn+gt[:,None]*np.array([.42,.33,.22]); warm=np.array([1.,.72,.42])
Nn=Nn+((k==1)*np.where(n[:,1]<.1,.42,.10))[:,None]*warm
Nn=Nn+(inside&(k!=1))[:,None]*warm*.07
al=np.zeros(len(v));al[k==2]=200;al[k==3]=100
col=np.c_[np.clip(c,0,1)**(1/2.2)*255,al].round().astype('u1')
lum=c@[.3,.6,.1]; win=(k==5)&(v[:,0]>150); ld=np.c_[enc(D),np.where(win,0,np.where(k==5,3,0))].astype('u1')
ln=np.c_[enc(Nn),np.where(k==4,5,np.where(win,7,np.where(k==5,30,0)))].astype('u1')
ld[k==4,:3]=np.maximum(ld[k==4,:3],90)
ct=v[I].mean(1); s,o=so(ct[:,0],ct[:,2]); far=(ct[:,2]<-190)|(ct[:,2]>190)|(ct[:,0]>230); cell=np.where(far,1000+np.floor(s/160),np.floor((ct[:,0]+230)/75)*10+np.floor((ct[:,2]+190)/75)).astype(int)
order=[];parts=[];vo=[];base=0;ioff=0
for q in np.unique(cell):
    t=I[cell==q]; uq,iv=np.unique(t,return_inverse=True); iv=iv.reshape(-1,3); vo.append(uq); order.append(iv.astype('u4')); parts.append([base,len(uq),ioff,iv.size]); base+=len(uq); ioff+=iv.size
vo=np.concatenate(vo); A={}
A['world_p']=(np.round(v[vo]*64)/64).astype('f4'); A['world_uv']=np.clip(np.round(u[vo]*65535),0,65535).astype('<u2'); A['world_c']=col[vo];A['world_ld']=ld[vo];A['world_ln']=ln[vo];A['world_i']=np.concatenate(order).ravel().astype('<u4')
A['floor_p']=Z['fp'].reshape(-1,3).astype('f4'); A['floor_c']=np.repeat((np.clip(Z['fc'],0,1)**(1/2.2)*255).round().astype('u1'),3,0); A['floor_i']=np.arange(len(A['floor_p']),dtype='<u4')
for q in OA:
    if q.startswith(('pp_','chair_','low_','table_','ball_','drone_')): A[q]=OA[q]
A['chairs']=np.array(J['chairs'],'f4');A['balls']=np.array(J['balls'],'f4');A['tables']=np.zeros((0,5),'f4'); A['folk']=np.array(J['folk'],'f4')
AX=np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],float)
def cube(p,h,m=24):
    p=np.asarray(p,float); o=np.repeat(p,6,0); o[:,1]+=h; a=np.tile(AX,(len(p),1)); d,q=B.light(o,a,m,2); d=np.nan_to_num(d);q=np.nan_to_num(q)*.5; q=q+((o[:,0]>-67)&(o[:,0]<33)&(o[:,2]>-72)&(o[:,2]<127))[:,None]*warm*.10; return np.c_[enc(d),np.full(len(d),255)].astype('u1'),np.c_[enc(q),np.full(len(q),255)].astype('u1')
A['cube_d'],A['cube_n']=cube(np.r_[A['chairs'][:,:3],[[86,1,-74]]],1.9)
f3=A['folk'][:,:3].copy(); A['pcube_d'],A['pcube_n']=cube(f3,3.2)
W_=[]
for r in J['routes']:
    p=np.array(r['p']); m=r['pr'][1]; j=np.round(np.arange(m)*len(p)/m).astype(int)%len(p); W_.append(np.c_[p[j,0],p[j,2],p[j,1]])
a,b=cube(np.concatenate(W_),3.2); A['pw_d']=a[:,:3].reshape(-1,18).copy();A['pw_n']=b[:,:3].reshape(-1,18).copy()
near={(round(t[0],2),round(-t[1],2)):i%4+1 for i,t in enumerate(X['near'])}
tr=[[*t] for t in json.load(open('trees.json'))]; A['trees']=np.array(tr,'f4'); A['treeg']=np.array([near.get((round(t[0],2),round(t[1],2)),0) for t in tr],'u1'); print('lit trees',int((A['treeg']>0).sum()))
bl=f(X['bulbs']).reshape(-1,3);bz=f(X['bz']);rb=f(X['rb']).reshape(-1,3); G=[[g[0],g[2],-g[1],.5,2 if g[3]>5.5 else 1] for g in X['glow'] if g[3]<13]
bs,bo=so(bl[:,0],bl[:,2]); A['bulbs']=np.r_[np.c_[bl,np.where((bz>.7)|(bs<-950)|(bs>640),.4,.1),np.zeros(len(bl))],np.c_[rb,np.full(len(rb),.1),np.zeros(len(rb))],np.array(G)].astype('f4')
A['walk']=np.load('walk.npy')
g=np.load('ground.npz');Gd,Gn=g['D'],g['N']*.5;t=np.load('strip.npz');Sd,Sn=t['D'],t['N']*.8
b_,a_=Sn.shape[:2]; oo_,ss_=np.meshgrid(SO+(np.arange(a_)+.5)/a_*SW,S0+(np.arange(b_)+.5)/b_*SL); Sn=Sn+sum(.30*np.exp(-((ss_-c_)/w_)**2-(oo_/16)**2) for c_,w_ in((-1032,34),(694,30)))[...,None]*np.array([1.,.78,.5]); sm=lambda a,s:np.stack([nd.gaussian_filter(a[...,i],s) for i in range(3)],-1); Gd=sm(Gd,.8);Gn=sm(Gn,2.2);Sd=sm(Sd,.8);Sn=sm(Sn,2.)
def img(a,p,size=None,q=86):
    i=Image.fromarray(enc(a)); i=i.resize(size,3) if size else i; i.save(p,quality=q,method=6)
img(Gd,'out/data/g_day.webp',(2048,2048));img(Gn,'out/data/g_night.webp',(1024,1024));img(Sd,'out/data/r_day.webp',(256,3072));img(Sn,'out/data/r_night.webp',(192,2304))
lm=lambda a:nd.zoom(nd.uniform_filter((a@[.3,.6,.1]),8)[4::8,4::8],1,order=1).astype('f4')
A['lum_day']=lm(Gd);A['lum_night']=lm(Gn); q=lambda a:nd.uniform_filter(a@[.3,.6,.1],(18,40))[9::18,96].astype('f4'); A['lums_day']=q(Sd);A['lums_night']=q(Sn); print(A['lum_day'].shape,A['lums_day'].shape,'day p50',np.percentile(A['lum_day'],[10,50,90]),'night',np.percentile(A['lum_night'],[10,50,90]),np.percentile(A['lums_night'],[10,50,90]))
# ground cover: r grass, g bare soil, b paving
M=1024; gx,gz=np.meshgrid((np.arange(M)+.5)/M*MS+MX,(np.arange(M)+.5)/M*MS+MZ); wk=np.zeros((M,M))
for r in J['routes']:
    if r['mode'] in('slide',): continue
    p=np.array(r['p']); i=((p[:,1]-MZ)/MS*M).astype(int);j=((p[:,0]-MX)/MS*M).astype(int); ok=(i>=0)&(i<M)&(j>=0)&(j<M); wk[i[ok],j[ok]]=1
wear=np.clip(nd.gaussian_filter(wk,9)*26,0,1); S_,O_=so(gx,gz); road=np.clip((6.4-abs(O_))*2+.5,0,1); w=(gx-G0[0])*U[0]+(gz-G0[1])*U[1]; e=(gx-G0[0])*N[0]+(gz-G0[1])*N[1]; pav=np.maximum(road,((abs(w)<9)&(e<1)&(O_>-1))*1.); pav=np.maximum(pav,((w>146.5)&(w<159.5)&(e<-1)&(O_>0))*1.); fore=((gx>-172)&(gx<-155)&(gz>18)&(gz<80))*1.; soil=np.clip(np.maximum(wear*.75,nd.gaussian_filter(fore,4)*.8),0,1)
m=np.stack([(1-soil)*255,soil*255,nd.gaussian_filter(pav,.7)*255],-1).round().astype('u1'); Image.fromarray(m).save('out/data/gmask.webp',quality=92,method=6)
meta={q:OLD[q] for q in OLD if q in('treeSize','people','rig','mean_grass','mean_clay','mean_leaf','mean_paver','pp_a','pp_b')}
meta.update(world_parts=parts,routes=J['routes'],groups=J['groups'],acts=J['acts'],still=J['still'],walkm=J['walkm'],led=json.load(open('led.json')))
del meta['pp_a'],meta['pp_b']; meta['pp_a']=OLD['pp_a'];meta['pp_b']=OLD['pp_b']
binio.save('out/data/tour.bin.gz',meta,A,delta={'world_p','world_uv','world_c','world_ld','world_ln','world_i','pp_a_p','pp_a_n','pp_a_u','pp_a_i','pp_b_p','pp_b_i','folk','chairs','balls','bulbs','trees','pw_d','pw_n','lum_day','lum_night','cube_d','cube_n','pcube_d','pcube_n'})
print('MB',os.path.getsize('out/data/tour.bin.gz')/1e6,{q:A[q].shape for q in A if q.startswith(('world','bulbs','trees','chairs'))}); h2,a2=binio.load('out/data/tour.bin.gz'); print(all(np.array_equal(a2[q],A[q]) for q in A))
