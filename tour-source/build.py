import sys,json,base64,re
sys.path.insert(0,'/home/claude/plan')
import geo as g
FIRE=[(40,-109),(106,-116),(73,-110),(-45,-97),(11,-97),(-69,-38),(-17,74),(35.5,-15),(74.5,18),g.W(12,10),g.W(-45,-4),g.W(-98,-20),(-168,-10),(66,133)]
r=lambda o: [r(x) for x in o] if isinstance(o,(list,tuple)) else (round(o,2) if isinstance(o,float) else o)
D={k:r(getattr(g,k)) for k in 'GROUND TENT HX SOFA CH TB FOH A BC BINS RB BASIN WATER MAST FT STREET RSP GSP ARCH EMG MWALL'.split()}; D['FIRE']=r(FIRE)
I={k:'data:image/jpeg;base64,'+base64.b64encode(open(k+'.jpg','rb').read()).decode() for k in ('led','ext','gate','wall')}
h=open('app.html').read().replace('__DATA__',json.dumps(D,separators=(',',':'))).replace('__IMG__',json.dumps(I)); open('index.html','w').write(h); print(len(h)//1024,'KB')
