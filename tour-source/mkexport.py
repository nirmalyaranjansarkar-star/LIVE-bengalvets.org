import json,re,sys,base64,numpy as np
sys.path.insert(0,'/home/claude/v3d')
h=open('/home/claude/v3d/index.html').read()
def rp(a,b,n=1):
    global h
    assert h.count(a)==n,(h.count(a),a[:80]); h=h.replace(a,b)
rp("const glow=[];","const glow=[],LAMPS=[],PICS=[],MANY=[],SQ=[],SOFT=[];")
rp("a=.7,gs=7){","a=.7,gs=7){LAMPS.push([x,y,z,r,...c,a]);")
rp("function many(b,list,mat=inst0,sh=1,g=scene){if(!list.length)return;","function many(b,list,mat=inst0,sh=1,g=scene){if(!list.length)return;MANY.push([b,list]);")
rp("function pic(tex,x,y,z,w,h,phi,on=0){","function pic(tex,x,y,z,w,h,phi,on=0){PICS.push([tex===tLed?'led':tex===tExt?'ext':tex===tGate?'gate':tex===tWall?'wall':'memo',x,y,z,w,h,phi]);")
rp("this.quad(f(p,...a),f(q,...a),f(q,...b),f(p,...b),h)","this.quad(f(p,...b),f(q,...b),f(q,...a),f(p,...a),h)")
rp("/* ---------- people walking ---------- */","window.__s0=[st.length,sit.length];")
# sponsor boards on the stalls
rp("for(let n=0;n<7;n++){const t=n/7,u=(n+1)/7,r=e*1.03*(1-t)","for(let n=0;n<11;n++){const t=n/11,u=(n+1)/11,r=e*1.03*(1-t)")
rp("w=e*1.03*(1-u)+.06","w=e*1.03*(1-u)")
rp("if(o.s)sign(o.s,f[0],f[1],6.75,o.w||8.4,1.3,a,c,'#fff');","""if(o.sp===undefined){if(o.s)sign(o.s,f[0],f[1],6.75,o.w||8.4,1.3,a,c,'#fff')}else{const i=o.sp,w=i<0?[386,3553,924,4091]:[(i%7)*585+2,Math.floor(i/7)*512+2,(i%7)*585+579,Math.floor(i/7)*512+507],d=i<0?[3073,3931,4091,4089]:[(i%4)*1023.6+2,Math.floor(i/4)*123+2051,(i%4)*1023.6+1019,Math.floor(i/4)*123+2167],k=i<0?[930,3553,1628,3988]:[(i%10)*409+2,Math.floor(i/10)*214+2901,(i%10)*409+403,Math.floor(i/10)*214+3108],b=P(-e+.4,0,0),q=P(2.6+1.24,0,0);
 SQ.push([f[0],f[1],6.72,8.6,1.38,a,...d],[b[0],b[1],.4,i<0?6.4:8.6,i<0?6.4:7,a,...w],[q[0],q[1],.05,i<0?4.0:4.7,2.42,a,...k])}""")
rp("G.A.forEach(([n,t],i)=>{const md=n=='MEDICAL';","const SPA=n=>{const k=+n.slice(1);return n[0]!='A'?undefined:k==1?-1:k<14?k-2:k+7};G.A.forEach(([n,t],i)=>{const md=n=='MEDICAL';")
rp("t:md?'#ffffff':TS[i%4]})","t:md?'#ffffff':TS[i%4],sp:md?undefined:SPA(n)})")
rp("{s:n+'   STALL',t:TS[(i>>1)%4]})","{s:n+'   STALL',t:TS[(i>>1)%4],sp:n[0]=='B'?+n.slice(1)+11:n=='C1'?20:undefined})")
rp("rq(s,s+20,-6,6,.03,'#a89c8d',ru(.93,1.05))","ru(.93,1.05)")
i=h.index("/* ---------- finish meshes ---------- */"); j=h.index("</script></body>")
h=h[:i]+"""
const f32=a=>{const u=new Uint8Array(new Float32Array(a).buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const bb=b=>({p:f32(b.p),n:f32(b.n),c:f32(b.c)});
window.__X={s0:window.__s0,S:bb(S),CL:bb(CL),FRM:bb(FRM),EM:bb(EM),atlas:ac.toDataURL('image/png'),sg:{p:f32(sg.p),u:f32(sg.u),n:f32(sg.n)},bulbs:f32(bp),bc:f32(bc),bz:f32(bz),rb:f32(rp),glow,LAMPS,PICS,SQ,sit,st,TR,near:near.map(([t,s])=>[t.x,t.y,t.h,t.k,s]),chairs:[c1,c2,fc],many:MANY.map(([b,l])=>[b.p.length/3,l.length]),tb,ft:G.FT,LL,FL,geo:{rt:bb(rt),vase:bb(vase),ft:bb(ft)},balls:MANY.filter(m=>m[1].length>300&&m[0].p.length/3<=144&&m[1][0].z>.9).map(m=>m[1])[0],GSP:G.GSP,MAST:G.MAST};
}
"""+h[j:]
open('export.html','w').write(h)
from playwright.sync_api import sync_playwright
T='/home/claude/plan/node_modules/three/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(); g.set_default_timeout(200000); g.on('pageerror',lambda e:print('ERR',str(e)[:500]))
    g.route('**/three@0.128.0/build/three.min.js',lambda r:r.fulfill(path=T+'build/three.min.js',content_type='text/javascript')); g.route('**/OrbitControls.js',lambda r:r.fulfill(path=T+'examples/js/controls/OrbitControls.js',content_type='text/javascript')); g.route('**/fonts.googleapis.com/**',lambda r:r.fulfill(body=open('/home/claude/v3d/fonts.css').read(),content_type='text/css'))
    g.goto('file:///home/claude/tour2/export.html'); g.evaluate("document.fonts.load('700 40px \"Barlow Condensed\"')"); g.reload(); g.wait_for_function('window.__X'); x=g.evaluate('window.__X'); b.close()
open('atlas.png','wb').write(base64.b64decode(x.pop('atlas').split(',')[1]))
json.dump(x,open('x.json','w'))
for k in('S','CL','FRM','EM'): print(k,len(base64.b64decode(x[k]['p']))//36,'tris')
print({k:len(x[k]) for k in('glow','LAMPS','PICS','SQ','sit','st','TR','near','tb','ft','LL')},x['many'],len(x['balls'] or []),[len(c) for c in x['chairs']]); print(x['PICS'],x['FL'])
