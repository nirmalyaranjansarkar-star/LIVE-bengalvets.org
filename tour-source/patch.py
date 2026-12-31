import re,os,shutil,hashlib,json
SRC='/home/claude/live-bengalvets.org/public/venue-tour/'; import subprocess
s=subprocess.run(['git','-C','/home/claude/live-bengalvets.org','show','759b879:public/venue-tour/tour.js'],capture_output=True,text=True,check=True).stdout
def rp(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
w=open('world.js').read()
w=w.replace('$t.position.set(sky.x-Math.sin(sky.a)*-c,Math.sin(sky.e)*sky.r,sky.z-Math.cos(sky.a)*c)','$t.position.set(sky.x+Math.sin(sky.a)*c,Math.sin(sky.e)*sky.r,sky.z+Math.cos(sky.a)*c)').replace('atR(146,46)','atR(150,57)').replace('atR(60,46)','atR(60,51)').replace('atR(-1054)','atR(-1028)').replace('[59.5,20],[66,-60]','[59.3,22],[58.9,-60]').replace('atR(181,56)','atR(186,57)').replace('atR(181,38)','atR(186,39)').replace('sky.a=$t.aspect<1?2.9:2.35','sky.a=$t.aspect<1?3.45:3.97')
i=s.index('var Fd=0,Qo=null'); s=s[:i]+w+s[i:]
# the approved ground in place of the old one
a=s.index('let g={tA:{value:u},tB:{value:d}};zc('); b=s.index('let w=N=>{let C=e["cube_"+N]'); s=s[:a]+'lumTab={d:e.lum_day,n:e.lum_night,ds:e.lums_day,ns:e.lums_night};world(t,e,{tA:{value:u},tB:{value:d}});screens(t,scr);ground(t,e,{gd:n,gn:s,rd:r,rn:rnn,gmask:a,grass:o,clay:l,leaf:c,paver:h});'+s[b:]
a=s.index('let i=Math.min(8,ln.capabilities.getMaxAnisotropy()),['); b=s.index(';qc={m:t.walkm'); s=s[:a]+'let i=Math.min(8,ln.capabilities.getMaxAnisotropy()),[[t,e],n,s,r,rnn,a,o,l,c,h,d,u,p,scr,m]=await Promise.all([X_(),Qe("g_day.webp",{an:i}),Qe("g_night.webp",{an:2}),Qe("r_day.webp",{an:i}),Qe("r_night.webp",{an:2}),Qe("gmask.webp"),Qe("grass.webp",{rep:1,an:i}),Qe("clay.webp",{rep:1,an:i}),Qe("leaf.webp",{rep:1,an:i}),Qe("paver.webp",{rep:1,an:i}),Qe("boards.webp",{an:i}),Qe("stalls.webp",{an:i}),Qe("trees.webp"),Qe("screens.webp",{an:i}),Qe("people.webp",{an:4})])'+s[b:]
rp('W_=14,','W_=15,')
rp('E=e.chairs.length/5,S=e.tables.length/5;','E=e.chairs.length/5,S=0;'); rp('kc(e,"table",e.tables,E,M([15526368,0,0,0]),T),','')
rp('$_(t,e,{trees:p}),Q_()','$_(t,e,{trees:p}),setupUi(),Q_()')
# start on the campus road, looking in through the gate
rp('ze=new U(innerHeight>innerWidth?-66:-59,0,129),Vn=-Math.PI/2','ze=new U(innerHeight>innerWidth?-163:-158,0,55),Vn=-Math.PI/2')
a=s.index('var px=[['); b=s.index(',_d="",xd=0'); s=s[:a]+'''var px=[["Stage",-42,8,86,126],["Sofas and chairs",-66,33,38,86],["Main tent",-66,33,-72,38],["Medical and stalls A14 to A17",-124,-66,68,118],["Main gate",-122,-66,34,68],["Stalls A1 to A13",-112,-66,-92,34],["Food tables",56,76,-20,112],["Food court",76,103,-20,90],["Stalls B and C",33,56,-20,74],["Mocktails",64,96,-54,-20],["Magic show",28,58,-92,-62],["Children\\u2019s place",48,104,-142,-56],["Games ground",-24,36,-142,-88],["Photo booth",-62,-34,-124,-86],["Memory Lane",-100,-24,-142,-86],["Lawn",-70,36,-92,-72],["Registration",-206,-160,10,48],["Baggage",-206,-160,48,92],["South Gate",-340,-270,960,1070],["North Gate",-90,-40,-690,-570],["Campus road",-340,-40,-690,1070]]'''+s[b:]
a=s.index('var vd=(i,t,e)=>{'); b=s.index('function gx()'); s=s[:a]+'var vd=(i,t,e)=>lumAt(i,t,e);'+s[b:]; rp('function gx(){','function gx(){if(sky.on)return Dr(.80,1.6,$e.uN.value);')
# the drone flies round this ground
rp('pd=[72,-46]','pd=[-34,-84]'); a=s.index('Gc=new gs([['); b=s.index('].map(i=>new U(...i)),!0,"centripetal")'); s=s[:a]+'Gc=new gs([[-34,40,-84],[-62,42,-96],[-92,38,-60],[-108,34,0],[-128,33,52],[-116,38,104],[-70,46,140],[-10,56,150],[50,48,146],[104,42,112],[112,38,50],[108,36,-10],[104,38,-66],[92,42,-118],[40,40,-132],[4,38,-112]'+s[b:]
# trees: colour light from below at night, natural green from the air
rp('m=>0','m=>0',s.count('m=>0'))
rp('.82+.3*(T%1)-(g===4?.22:0),0],_*4)','.82+.3*(T%1)-(g===4?.22:0),t.treeg[_]],_*4)')
rp('varying float vB,vS;uniform vec3 uCam,sun;','varying float vB,vS;varying vec3 vG;uniform vec3 uCam,sun;'); rp('vS=tw.z;float j=','vS=tw.z;vG=tw.w<.5?vec3(0.):tw.w<1.5?vec3(.10,1.,.16):tw.w<2.5?vec3(1.,.55,.16):tw.w<3.5?vec3(1.,.12,.36):vec3(.16,.46,1.);float j=')
rp('varying float vB,vS;void main(){vec4 a=texture2D(tT,vU)','varying float vB,vS;varying vec3 vG;void main(){vec4 a=texture2D(tT,vU)')
rp('c*=mix(vec3(1.),vec3(nh)*vec3(1.05,1.,.9),uN);','c*=mix(vec3(1.),vec3(nh)*vec3(1.05,1.,.9)+vG*(.55*exp(-vP.y/17.)),uN);c*=mix(vec3(1.),vec3(1.12,1.,.72),smoothstep(25.,120.,uCam.y));')
rp('if(al<.35)discard;','if(al<.35||distance(vP,uCam)<4.)discard;')
rp('for(let[r,a]of[[4,1],[22,1.4],[50,1]]){let o=ze.x+i.x*r,l=ze.z+i.z*r;','for(let[r,a,k]of[[4,1,0],[22,1.4,0],[50,1,0],[20,.8,.7],[20,.8,-.7],[42,.8,.6],[42,.8,-.6]]){let o=ze.x+(i.x*Math.cos(k)-i.z*Math.sin(k))*r,l=ze.z+(i.z*Math.cos(k)+i.x*Math.sin(k))*r;')
rp('we(.8*Math.pow(1.35/t,.62),.62,2.7)','we(.74*Math.pow(1.35/t,.52),.6,2.3)')
rp('c=lin(mix(a.rgb,b.rgb,vB))*1.7*vS;','c=lin(mix(a.rgb,b.rgb,vB))*vec3(1.42,1.36,1.02)*vS;')
rp('Hc=0,Yc()):Hc=0','Hc=0,Yc(),ln.render(Fe,$t)):Hc=0')
# see from above
rp('dx(1-Math.exp(-i*22));','sky.on||dx(1-Math.exp(-i*22));')
rp('let n=yi?Fr||Or:0;','let n=yi&&!sky.on?Fr||Or:0;')
rp('$t.position.set(ze.x,5.35+','sky.on?skyCam(i):$t.position.set(ze.x,5.35+')
rp('let s=$t.aspect<1?Gi*1.06:Gi;','let s=sky.on?52:$t.aspect<1?Gi*1.06:Gi;if(sky.on)sky.r=($t.aspect<1?470:330)*Gi/72;')
rp('Hn.visible=!0;let h=','Hn.visible=si.visible=!sky.on;let h='); rp('si.visible=!0,h.set','h.set'); rp('nl.uniforms.a.value=n<0?1:.82,mx(t)','nl.uniforms.a.value=n<0?1:.82,sky.on||mx(t)')
rp('fx=(i,t)=>{','fx=(i,t)=>{if(sky.on)return sky.a-=i*.005,sky.e=we(sky.e+t*.004,.3,1.05),0;')
rp('let n=0;let','let n=0;let',s.count('let n=0;let'))
# batches change on the Memory Lane screens
rp('$e.uT.value=t;let e=$e.uN.value;','$e.uT.value=t;{let f=shows.fr;if(f){let q=f[Math.floor(t/3)%7];for(let v of shows)v.set(...q)}}let e=$e.uN.value;')
rp('jump:N=>ye.t=N,','jump:N=>ye.t=N,place:N=>goPlace(PLACES.find(q=>q[0]===N)),names:PLACES.map(q=>q[0]),sky:N=>{sky.on=N;if(N){sky.a=$t.aspect<1?3.45:3.97;sky.e=.66;sky.x=-20;sky.z=0}air()},at:(N,C,F,O)=>{ze.x=N;ze.z=C;Vn=-F*Math.PI/180;il=(O||0)*Math.PI/180},')
O='out/'
D='759b879:public/venue-tour/'
def old(p): return subprocess.run(['git','-C','/home/claude/live-bengalvets.org','show',D+p],capture_output=True,check=True).stdout
for f in('BarlowSemiCondensed-Medium.ttf','BarlowSemiCondensed-SemiBold.ttf','seal.svg','song.m4a','og.jpg'): open(O+f,'wb').write(old(f))
for f in('grass','clay','leaf','paver','stalls','trees','people'): open(O+'data/%s.webp'%f,'wb').write(old('data/%s.webp'%f))
css=old('tour.css').decode()+'''
#fade{position:fixed;inset:0;background:#1d0a0e;opacity:0;pointer-events:none;transition:opacity .22s}#fade.on{opacity:1}
#nav{position:fixed;left:calc(14px + env(safe-area-inset-left));top:calc(92px + env(safe-area-inset-top));display:flex;flex-direction:column;gap:9px;align-items:flex-start}#nav[hidden]{display:none}
#nav>button{height:44px;padding:0 17px;border:0;border-radius:22px;background:#5f0f1f;color:#f9e4d2;box-shadow:0 2px 10px #0006;cursor:pointer;font:600 17px/1 "Barlow Semi Condensed",sans-serif;transition:background .2s,color .2s}
#nav>button:hover{background:#74152a}#nav>button:active{transform:translateY(1px)}#nav>button[aria-expanded=true],#nav>button[aria-pressed=true]{background:#f6c02f;color:#3d0a14}
#list{width:min(252px,calc(100vw - 28px));max-height:calc(100dvh - 226px);overflow-y:auto;background:#fff;box-shadow:0 8px 26px #0006;border-bottom:5px solid #f0b429;-webkit-overflow-scrolling:touch}#list[hidden]{display:none}
#list button{display:block;width:100%;min-height:44px;padding:9px 16px;border:0;border-bottom:1px solid #ecdfe0;background:#fff;color:#4a0e1a;text-align:left;font:500 18px/1.2 "Barlow Semi Condensed",sans-serif;cursor:pointer}#list button:hover{background:#f8ecec}#list button:active{background:#f0dada}
body.air #where{display:none}
@media(max-width:560px){#where{top:calc(204px + env(safe-area-inset-top))}}
@media(max-height:480px){#nav{top:calc(88px + env(safe-area-inset-top));flex-direction:row}#list{position:absolute;top:52px;max-height:calc(100dvh - 160px)}}
@media(prefers-reduced-motion:reduce){#fade{transition:none}}
'''
h=old('index.html').decode()
h=h.replace("<p id=\"where\"","<div id=\"nav\" hidden><button id=\"pl\" type=\"button\" aria-expanded=\"false\" aria-controls=\"list\">Go to a place</button><button id=\"air\" type=\"button\" aria-pressed=\"false\"><span>See from above</span></button><div id=\"list\" hidden></div></div>\n<p id=\"where\"").replace('<div id="start">','<div id="fade"></div>\n<div id="start">')
for x in("Walk through the Belgachia ground as it is planned for 10 January 2027: gate, stalls, stage, food court and children's corner.",): assert h.count(x)==2; h=h.replace(x,"Walk through the Belgachia ground as it is planned for 10 January 2027: campus road, both gates, stalls, the long tent, Memory Lane, food court and children's corner.")
rp('Ue("#start").classList.add("off"),yi=!0,','Ue("#start").classList.add("off"),Ue("#nav").hidden=!1,yi=!0,')
tot=sum(os.path.getsize(O+'data/'+f) for f in os.listdir(O+'data')); rp('bd/9689934','bd/%d'%tot)
v=hashlib.md5(s.encode()+css.encode()+b''.join(open(O+'data/'+f,'rb').read() for f in sorted(os.listdir(O+'data')))).hexdigest()[:8]; s=s.replace('f33ddf7e',v);h=h.replace('f33ddf7e',v)
open(O+'tour.js','w').write(s);open(O+'tour.css','w').write(css);open(O+'index.html','w').write(h); print(v,'data MB',round(tot/1e6,2))
