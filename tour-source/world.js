/* 54th Reunion ground: approved plan of 01.01.2027. Feet, x east, z south. */
var WU=[.1438,-.9896],WN=[.9896,.1438],WR=[-153.1,54],atR=(s,o=0)=>[WR[0]+WU[0]*s+WN[0]*o,WR[1]+WU[1]*s+WN[1]*o];
function world(t,e,g){
  let vs=Oc.replace("position/80.","position"),m=Xe(vs,Bc,g,{side:mi});
  for(let[r,a,o,l]of t.world_parts){
    let c=new Ee,h=(_,y,q)=>new Qt(e["world_"+_].subarray(r*y,(r+a)*y),y,q);
    c.setAttribute("position",h("p",3,!1));c.setAttribute("tuv",h("uv",2,!0));c.setAttribute("col",h("c",4,!0));c.setAttribute("ld",h("ld",4,!0));c.setAttribute("ln",h("ln",4,!0));
    let d=e.world_i.subarray(o,o+l);c.setIndex(new Qt(a<65536?Uint16Array.from(d):d,1));c.computeBoundingSphere();Fe.add(new ue(c,m));
  }
}
var shows=[];
function screens(t,tex){
  let box={led:[2,2,2046,652],ext:[2,662,1022,1236]},fr=[0,1,2,3,4,5,6].map(i=>{let x=[0,682,1364,0,682,1364,1030][i]+2,y=[1244,1244,1244,1632,1632,1632,660][i]+2;return[x,y,x+676,y+380]});
  for(let[n,x,y,z,w,h,phi]of t.led){
    let g=new Ui(w,h);g.rotateY(phi+Math.PI/2);g.translate(x,y+h/2,z);
    let u={tT:{value:tex},r:{value:new pe(...(box[n]||fr[0]))}};
    if(!box[n])shows.push(u.r.value);
    Fe.add(new ue(g,Xe("varying vec2 u;varying vec3 vP;void main(){u=uv;vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}","uniform sampler2D tT;uniform vec4 r;varying vec2 u;varying vec3 vP;void main(){vec2 q=mix(r.xy,r.zw,vec2(u.x,1.-u.y))/2048.;gl_FragColor=vec4(texture2D(tT,q).rgb*mix(1.,1.08,uN),1.);}",u,{polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4})));
  }
  shows.fr=fr;
}
function ground(i,t,e){
  let s={tD:{value:e.gd},tNn:{value:e.gn},tE:{value:e.rd},tF:{value:e.rn},tM:{value:e.gmask},tG:{value:e.grass},tS:{value:e.clay},tL:{value:e.leaf},tR:{value:e.paver}},
  r="varying vec3 vP;varying vec3 vC;attribute vec3 col;void main(){vP=position;vC=col;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",
  a=`uniform sampler2D tD,tNn,tE,tF,tM,tG,tS,tL,tR;varying vec3 vP,vC;
vec3 two(sampler2D t,vec2 p,float s){vec2 q=mat2(.83,.56,-.56,.83)*p;float k=smoothstep(.38,.62,vn(p*.13)*.7+vn(p*.9)*.3);return mix(lin(texture2D(t,p/s).rgb),lin(texture2D(t,q/(s*1.31)+.37).rgb),k);}
void main(){vec2 q=vP.xz;vec2 g=(q-vec2(-225.))/450.;float d=distance(vP,uCam);vec2 w=q-vec2(-153.1,54.);float rs=dot(w,vec2(.1438,-.9896)),ro=dot(w,vec2(.9896,.1438));
 vec2 h=vec2((ro+80.)/160.,(rs+1130.)/1920.);bool im=all(greaterThan(g,vec2(.002)))&&all(lessThan(g,vec2(.998))),ir=all(greaterThan(h,vec2(.004)))&&all(lessThan(h,vec2(.996)));
 vec3 l=mix(vec3(1.25,1.19,1.08),vec3(.006,.007,.011),uN);
 if(im)l=mix(dec(texture2D(tD,g).rgb),dec(texture2D(tNn,g).rgb),uN);else if(ir)l=mix(dec(texture2D(tE,h).rgb),dec(texture2D(tF,h).rgb),uN);
#ifdef FLOOR
 float wn=smoothstep(50.,6.,d);vec3 a=lin(vC);a*=1.+wn*.5*(vn(q*31.)-.5)+wn*.25*(vn(q*83.)-.5)+.18*(vn(q*.9)-.5)+.10*(vn(q*4.)-.5);
#else
 vec3 k=im?texture2D(tM,g).rgb:vec3(1.,0.,smoothstep(6.6,6.1,abs(ro))*step(-1090.,rs)*step(rs,760.));
 vec3 G=two(tG,q,5.2)*1.45,B=two(tS,q,4.1)*.66,L=two(tL,q,5.)*1.35,R_=lin(texture2D(tR,q/6.4).rgb)*.62;
 float big=vn(q*.045)*.6+vn(q*.17)*.4,lg=dot(G,vec3(.4)),lb=dot(B,vec3(.33));
 G*=mix(vec3(1.10,1.04,.80),vec3(.84,1.04,.86),smoothstep(.3,.7,big));vec3 O=B*vec3(1.02,.70,.45)*.92;B=mix(B,O,smoothstep(.46,.62,vn(q*.06+9.)*.65+vn(q*.35)*.35));
 float s=k.r/(k.r+k.g+.001)+(vn(q*.55)-.5)*.5+(vn(q*2.1)-.5)*.35+(vn(q*7.)-.5)*.18;s=smoothstep(.34,.52,s+(lg-.12)*.5-(lb-.3)*.4);
 vec3 a=mix(B,G,s);float lf=smoothstep(11.,20.,abs(ro))*step(ro,26.);lf*=smoothstep(.34,.62,vn(q*.21+3.)*.5+vn(q*1.4)*.3+vn(q*5.)*.2);a=mix(a,L,lf);
 a=mix(a,mix(R_,L,.35*smoothstep(.62,.8,vn(q*.5+1.)*.6+vn(q*3.)*.4)),smoothstep(.35,.65,k.b));a*=.80+.40*vn(q*.11+2.);
 a=mix(a,vec3(.115,.12,.052)*(.7+.6*big),smoothstep(260.,700.,d)*(1.-k.b));
#endif
 gl_FragColor=vec4(show(haze(a*l,d)),1.);}`,o=new Ui(4800,4800,8,8).rotateX(-Math.PI/2).translate(-60,0,100);
  o.setAttribute("col",new Qt(new Float32Array(o.attributes.position.count*3),3));Fe.add(new ue(o,Xe(r,a,s)));
  let l=new Ee;l.setAttribute("position",new Qt(t.floor_p,3));l.setAttribute("col",new Qt(t.floor_c,3,!0));l.setIndex(new Qt(t.floor_i,1));
  let c=Xe(r,a,s,{side:Ae,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-8});c.defines={FLOOR:1};Fe.add(new ue(l,c));
}
/* how bright a spot is, for the eye */
var lumAt=(n,t,e)=>{let a=(t+225)/450,b=(e+225)/450;if(a>0&&a<1&&b>0&&b<1)return lumTab[n][Math.min(127,b*128|0)*128+Math.min(127,a*128|0)]||.05;let x=t-WR[0],z=e-WR[1],s=(x*WU[0]+z*WU[1]+1130)/1920,o=x*WN[0]+z*WN[1];return s>0&&s<1&&Math.abs(o)<80?lumTab[n+"s"][Math.min(127,s*128|0)]||.05:n==="d"?1.2:.03},lumTab;
/* places: name, stand at, look at, view from the air at */
var PLACES=[["Main gate",[-157,-55],[-114,-54]],["Campus road",[...atR(-120,.5)].map((v,i)=>i?-v:v),[...atR(0)].map((v,i)=>i?-v:v)],["Registration",[-149,-36],[-172,-36]],["Memory Lane screen",[-108,-52],[-79,-59]],["Stalls, north row",[...atR(146,46)].map((v,i)=>i?-v:v),[...atR(60,46)].map((v,i)=>i?-v:v)],["Inside the tent",[-17,64],[-17,-100]],["Stage",[-17,-62],[-17,-110]],["Sofas and chairs",[-17,-34],[-34,-90]],["Food tables",[59.5,20],[66,-60]],["Food court",[71,-60],[88,-36]],["Children\u2019s place",[53,106],[78,117]],["Magic show",[43,62.5],[43,90]],["Games ground",[-26,99],[10,114]],["Photo booth",[-43,92],[-54,117]],["Memory Lane wall",[...atR(181,56)].map((v,i)=>i?-v:v),[...atR(181,38)].map((v,i)=>i?-v:v)],["South Gate",[...atR(-1054)].map((v,i)=>i?-v:v),[...atR(-984)].map((v,i)=>i?-v:v)],["North Gate",[...atR(706)].map((v,i)=>i?-v:v),[...atR(656)].map((v,i)=>i?-v:v)]];
var sky={on:!1,a:2.35,e:.62,r:330,x:-20,z:0,mix:0},facing=(p,q)=>Math.atan2(-(q[0]-p[0]),(q[1]-p[1]));
function goPlace(p){
  let[,a,b]=p,f=()=>{sky.on=!1;air();ze.set(a[0],0,-a[1]);let s=[[0,0]];for(let r=1;r<14;r++)for(let k=0;k<12;k++)s.push([r*Math.cos(k*.5236),r*Math.sin(k*.5236)]);for(let[u,v]of s)if(sx(a[0]+u,-a[1]+v)){ze.set(a[0]+u,0,-a[1]+v);break}
    Vn=Math.atan2(-(b[0]-ze.x),-(-b[1]-ze.z));il=.03;Gi=Ps=72;Es=0;_d="";if(Pn.live){let d=new U(0,0,-1).applyQuaternion(Pn.sm);Ur=Vn-Math.atan2(-d.x,-d.z)}al.n=0};
  Ue("#fade").classList.add("on");setTimeout(()=>{f();setTimeout(()=>Ue("#fade").classList.remove("on"),90)},230);menu(!1);
}
function menu(v){Ue("#list").hidden=!v;Ue("#pl").setAttribute("aria-expanded",v?"true":"false")}
function air(){Ue("#air").setAttribute("aria-pressed",sky.on?"true":"false");Ue("#air span").textContent=sky.on?"Back to walking":"See from above";document.body.classList.toggle("air",sky.on)}
function setupUi(){
  let l=Ue("#list");for(let p of PLACES){let b=document.createElement("button");b.type="button";b.textContent=p[0];b.addEventListener("click",()=>goPlace(p));l.append(b)}
  Ue("#pl").addEventListener("click",()=>menu(l.hidden));
  Ue("#air").addEventListener("click",()=>{menu(!1);Ue("#fade").classList.add("on");setTimeout(()=>{sky.on=!sky.on;if(sky.on){sky.r=$t.aspect<1?470:330;sky.x=-20;sky.z=0;sky.a=$t.aspect<1?2.9:2.35;sky.e=.66}air();al.n=0;setTimeout(()=>Ue("#fade").classList.remove("on"),90)},230)});
  addEventListener("keydown",e=>{if(e.key==="Escape")menu(!1)});cn.addEventListener("pointerdown",()=>menu(!1));
}
var skyPt=[0,1,.75,.33,-.55];
function skyCam(dt){
  let c=Math.cos(sky.e)*sky.r;$t.position.set(sky.x-Math.sin(sky.a)*-c,Math.sin(sky.e)*sky.r,sky.z-Math.cos(sky.a)*c);$t.lookAt(sky.x,0,sky.z);
}
