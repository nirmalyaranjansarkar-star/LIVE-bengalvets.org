
import gzip,struct,json,numpy as np
T=dict(float32='<f4',int16='<i2',uint16='<u2',uint8='u1',int8='i1',uint32='<u4')
def load(p):
    d=gzip.open(p).read();n=struct.unpack('<I',d[:4])[0];h=json.loads(d[4:4+n]);base=4+n;o={}
    for k in h['off']:
        ty,sh=h[k][0],h[k][1];m=h[k][2] if len(h[k])>2 else 0;dt=np.dtype(T[ty]);N=int(np.prod(sh));raw=np.frombuffer(d,'u1',N*dt.itemsize,base+h['off'][k])
        if not m: o[k]=np.frombuffer(raw.tobytes(),dt).reshape(sh);continue
        u={1:'u1',2:'<u2',4:'<u4'}[dt.itemsize];b=raw.reshape(dt.itemsize,N).astype(np.uint64);v=sum(b[i]<<np.uint64(8*i) for i in range(dt.itemsize)).astype(u)
        w=sh[0];y=N//w;v=v.reshape(y,w).T.copy() if m==1 else v.reshape(w,y)
        if m<3: v=np.cumsum(v,axis=0,dtype=np.uint64).astype(u)
        o[k]=np.frombuffer(np.ascontiguousarray(v).tobytes(),dt).reshape(sh)
    return h,o
def save(p,meta,arr,delta=()):
    h=dict(meta);off={};bl=[];pos=0
    for k,a in arr.items():
        a=np.ascontiguousarray(a);ty=[n for n,t in T.items() if np.dtype(t)==a.dtype][0];m=1 if k in delta else 0
        if m:
            s=a.dtype.itemsize;u={1:'u1',2:'<u2',4:'<u4'}[s];v=np.frombuffer(a.tobytes(),u).reshape(a.shape[0],-1);q=v.copy();q[1:]=v[1:]-v[:-1];q=q.T.reshape(-1);b=np.frombuffer(q.tobytes(),'u1').reshape(-1,s).T.tobytes()
        else: b=a.tobytes()
        pos_=(-pos)%4;bl.append(b'\0'*pos_);pos+=pos_;off[k]=pos;h[k]=[ty,list(a.shape)]+([m] if m else []);bl.append(b);pos+=len(b)
    h['off']=off;j=json.dumps(h,separators=(',',':')).encode();j+=b' '*((-(4+len(j)))%4)
    open(p,'wb').write(gzip.compress(struct.pack('<I',len(j))+j+b''.join(bl),9))
