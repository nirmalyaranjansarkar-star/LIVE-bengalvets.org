{
const BACKDROP="backdrop.jpg", GATETOP="gatetop.jpg";
/* ---------- LAYOUT (feet). x = west→east 0..190, y = south→north 0..190 ---------- */
const G=190;
const C={grass:'#7fae5a',brick:'#a8321e',mari:'#e8a317',stall:'#f4f1ea',food:'#e07b26',kid:'#ff7ab8',game:'#2f9e5b',toilet:'#3d7cc9',lady:'#d94f8c',kitchen:'#8c8c8c',stage:'#5a2416',staff:'#6b7f8e',sec:'#222',green:'#2f7d3a',aid:'#ffffff'};
const Z=[ // zones: id,label,x0,y0,x1,y1,height,colour,group
 ['pen','Entry pen + QR check',96,0,124,26,3.5,'#d9c9a8','Entry & security'],
 ['ladies','Ladies bio-toilets (13)',0,0,30,22,8,C.lady,'Toilets'],
 ['gents','Gents: 10 urinals + 5 latrines',0,28,16,62,8,C.toilet,'Toilets'],
 ['aid','First aid',126,0,136,10,8,C.aid,'Help'],
 ['help','Help desk + volunteers',136,0,146,10,8,'#7cc47f','Help'],
 ['lane','Artists & guests lane (green room → stage)',180,0,190,63,0.3,'#c9bfae','Stage'],
 ['stage','Main stage 48 × 28 ft',152,71,180,119,4,C.stage,'Stage'],
 ['back','Backstage',180,63,190,127,4,'#3b1a10','Stage'],
 ['foh','Sound & light desk',84,90,94,100,2,'#333','Stage'],
 ['kitchen','Kitchen (closed)',154,134,190,190,12,C.kitchen,'Food'],
 ['pass','Waiter pick-up counter',148,138,154,164,3.2,'#b86a2a','Food'],
 ['kids','Kids zone',0,142,44,190,0.2,'#ffe1ef','Kids'],
 ['nurse','Nursing room (mothers)',46,176,56,190,8,'#f6a5c0','Kids'],
 ['games','Games pitch (netted)',0,66,42,138,0.2,'#5fb36b','Games'],
 ['photo','Selfie / photo wall',22,40,30,42,7,C.mari,'Help'],
];
const STALLS=[];for(let i=0;i<6;i++)STALLS.push(['S'+(i+1),34+i*10,0,44+i*10,8,'S']);
for(let i=0;i<3;i++)STALLS.push(['S'+(i+7),148+i*10,0,158+i*10,8,'S']);
for(let i=0;i<4;i++)STALLS.push(['S'+(i+10),170,20+i*10,178,30+i*10,'W']);
const REG=[];for(let i=0;i<3;i++)REG.push(['R'+(i+1),64+i*10,-12,74+i*10,0]);for(let i=0;i<3;i++)REG.push(['R'+(i+4),126+i*10,-12,136+i*10,0]);
const COUNTERS=['Paan','Ice cream','Pizza (live)','Fuchka','Fuchka','Snacks','Snacks','Tea & coffee','Tea & coffee','Water & soft drinks'];
const CTR=COUNTERS.map((n,i)=>[n,58+i*9,182,66+i*9,190]);
const BUFFET=[['Lunch buffet A',70,158,94,164],['Lunch buffet B',106,158,130,164]];
const HANGAR={x0:46,x1:151,y0:22,y1:153,eave:13,ridge:36};
const FOODTENT={x0:56,x1:151,y0:153,y1:190,eave:11,ridge:20};
const LED={y0:75.3,y1:114.7,z0:8,z1:24.4,x:180.2};
/* ---------- SEATING ---------- */
const BLK={front:[[116,26,144,62],[116,68,144,122],[116,128,144,148]],back:[[50,26,104,62],[50,68,104,122],[50,128,104,148]]};
const FOH=[82,88,96,102];
const hitFOH=(x,y,r)=>x+r>FOH[0]&&x-r<FOH[2]&&y+r>FOH[1]&&y-r<FOH[3];
function round4(b,p=9){const o=[];const[x0,y0,x1,y1]=b;const nx=Math.floor((x1-x0)/p),ny=Math.floor((y1-y0)/p);const ox=x0+((x1-x0)-nx*p)/2+p/2,oy=y0+((y1-y0)-ny*p)/2+p/2;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=ox+i*p,y=oy+j*p;if(!hitFOH(x,y,3.6))o.push([x,y])}return o}
function longT(b){const o=[];const[x0,y0,x1,y1]=b;const pitch=8.5;const n=Math.floor((y1-y0)/pitch);const oy=y0+((y1-y0)-n*pitch)/2+pitch/2;for(let j=0;j<n;j++){const y=oy+j*pitch;let x=x0+1;while(x+12<=x1-1){if(!hitFOH(x+6,y,4))o.push([x,y,12]);x+=13}}return o}
function rows(b){const o=[];const[x0,y0,x1,y1]=b;for(let x=x0+1.5;x<=x1-1;x+=3){for(let y=y0+1;y<=y1-1;y+=1.75){if(!hitFOH(x,y,1))o.push([x,y])}}return o}
const PLANS={
 A:{name:'A · As asked: round tables of 4 everywhere',make(){const t=[...BLK.front,...BLK.back].flatMap(b=>round4(b));return{round:t,long:[],chairs:[],seats:t.length*4,tables:t.length}}},
 B:{name:'B · Round 4 in front + long tables behind',make(){const t=BLK.front.flatMap(b=>round4(b));const l=BLK.back.flatMap(longT);return{round:t,long:l,chairs:[],seats:t.length*4+l.length*12,tables:t.length}}},
 C:{name:'C · Round 4 in front + chair rows behind',make(){const t=BLK.front.flatMap(b=>round4(b));const c=BLK.back.flatMap(rows);return{round:t,long:[],chairs:c,seats:t.length*4+c.length,tables:t.length}}},
};
const SEATS={};for(const k in PLANS)SEATS[k]=PLANS[k].make();
let plan='C';
/* ---------- TEXT HELPERS ---------- */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- KPIs ---------- */
function kpis(){const s=SEATS[plan];document.getElementById('kpis').innerHTML=[[`${SEATS.A.seats}`,'seats if all round tables of 4'],[`${s.seats}`,`seats in plan ${plan}`],['375','tables of 4 needed for 1,500'],['13','company stalls, 8 × 10 ft']].map(k=>`<div class="kpi"><b>${esc(k[0])}</b><span>${esc(k[1])}</span></div>`).join('')}
/* ---------- CAPACITY ---------- */
function capacity(){
 const need=375*81; // 9 ft grid per table
 document.getElementById('capacity').innerHTML=`
 <div class="verdict"><b>No. 1,500 people at round tables of 4 will not fit here.</b> 375 tables need about ${need.toLocaleString('en-IN')} sq ft (each table with chairs and a waiter gap takes a 9 × 9 ft square). The whole ground is 36,100 sq ft, and the stage, kitchen, food court, stalls, toilets, kids zone and games take more than half of it. The seating area left is about 12,000 sq ft.</div>
 <table class="cap-table">
 <tr><th>Seating plan</th><th style="text-align:right">Seats</th></tr>
 <tr><td>A · Round tables of 4 everywhere (${SEATS.A.tables} tables)</td><td class="n bad">${SEATS.A.seats}</td></tr>
 <tr><td>B · ${SEATS.B.tables} round tables of 4 near the stage, long banquet tables (12 seats each) behind. Everyone still sits at a table and waiters can serve.</td><td class="n">${SEATS.B.seats}</td></tr>
 <tr><td>C · ${SEATS.C.tables} round tables of 4 near the stage, chairs in rows behind (no table for food).</td><td class="n ok">${SEATS.C.seats}</td></tr>
 </table>
 <h3 style="margin-top:18px">How to make it work</h3>
 <ul>
 <li>At an all-day reunion not everyone sits at once. People walk to stalls, games, food counters and the kids zone. Seats for about two thirds (1,000) is the usual rule. Plan B gives ${SEATS.B.seats}, plan C gives ${SEATS.C.seats}.</li>
 <li>Ask WBUAFS for the Animal Hospital ground just west of Shankar Road for games, the bouncy castle and parking. That frees about 5,900 sq ft here, enough for about 60 more round tables (240 seats).</li>
 <li>Keep the round tables of 4 in the front blocks for elders, guests of honour and families with small children.</li>
 <li>Lunch runs in two waves (12:30 and 2:00) so the buffet and the tables are never full at the same time.</li>
 </ul>`}
/* ---------- SPECS ---------- */
const SPECS=[
['Stage',['Deck 48 ft wide × 28 ft deep, 4 ft high, plywood on steel frames, black skirting, carpet.','Orchestra riser at the back: 30 × 9 ft, 1 ft higher than the deck.','Open on three sides (front, north, south). Steps at both front corners; wheelchair ramp from the artists lane to backstage (1:8, about 32 ft long).','Roof: ground-support box truss 68 × 34 ft, roof sheet at 30 ft. Line-array speakers hang from the front truss.','Backstage strip 10 ft deep behind the LED, at deck height, for artists waiting and LED service.']],
['LED wall (main)',['Size 12 m wide × 5 m high (39.4 × 16.4 ft) = 24 × 10 cabinets of 500 × 500 mm, about 646 sq ft.','Outdoor P3.9 (or P4.8), at least 4,500 nits so it reads in noon sun. IP65.','Bottom edge 8 ft above the ground (4 ft above the deck), top edge about 24.4 ft, so the whole screen clears the heads of seated guests and of performers on the deck.','No screen height can beat a person standing at the next table for the back half of the hall. So 2 repeat screens (3 × 2 m) hang mid-hall from the hangar at 14 ft, facing the back rows (see the side view).','Two side screens 4 × 2.5 m (13 × 8 ft) on truss towers at the stage corners, bottom edge 12 ft, showing the live camera for the back rows.','Kolkata rental quotes are per sq ft per day: ask 3 vendors, and include processor, operator, generator and rigging.']],
['Seating canopy',['Main hall: aluminium clear-span tent ("German hangar") 40 m span × 32 m long (131 × 105 ft), no poles inside, open toward the stage.','Top skin: white translucent PVC. It stops dew at night and the noon sun, but lets soft daylight in.','Under it: dense pleated fabric ceiling in marigold, red, magenta, green and saffron stripes, with jhalar borders. Bright, not dark.','Sides open by day. Roll-down cloth side walls (kanat) on the west and north for the evening chill.','Food court: second hangar 12 m span over the north counters. Cheaper option: bamboo shamiana at 18 ft, but poles then stand between tables.']],
['Seating',['Round tables 42 in (3.5 ft) with 4 chairs, set on a 9 × 9 ft grid. Table cloths alternate maroon and marigold.','Cross aisle 12 ft wide runs from the entry pen straight to the food court. Two side aisles 6 ft wide run toward the stage.','8 ft free strip in front of the stage for photographers and dancing.','Sound & light desk 10 × 10 ft in the middle, about 60 ft from the stage.']],
['Food court (north wall)',['10 live counters, each 8 ft, from west to east: paan, ice cream, live pizza, fuchka ×2, snacks ×2, tea & coffee ×2, water & soft drinks. The busy items get two counters each.','Two double-sided lunch buffet islands (24 ft each) = 4 serving lines, so nobody waits long.','Waiter pick-up counter at the kitchen door. Waiters carry food to the tables all day; the programme never stops for lunch.','Hand-wash basins and plate return beside the kitchen.']],
['Kitchen (north-east, behind the stage)',['36 × 56 ft, fully closed with tin/tarpaulin walls and a roof. No guests inside.','Cooking, washing, store, gas cylinder cage (outside the wall line), cold boxes.','Supplies come in before 7 AM through the main gate.']],
['Company stalls',['13 stalls of 10 × 8 ft (octanorm frame, fascia board with company name, 1 table, 2 chairs, 2 lights, 1 power point).','S1–S6 along the south wall to the left of the gate; S7–S9 to the right; S10–S13 on the east side facing the seating.','8 ft walkway in front of every stall.']],
['Kids, games, mothers',['North-west corner, far from the stage noise. Toddler soft-play pen 20 × 20 ft with net and balloon arch; bouncy castle 18 × 20 ft; game arena 40 × 20 ft.','Nursing room 10 × 14 ft, closed, with a door, sofa, fan heater and changing table.','Games pitch 36 × 64 ft inside a 15 ft high net, for box cricket and 5-a-side football.']],
['Toilets (south-west)',['Ladies: 12 bio-toilets + 1 wheelchair unit, in the south-west corner, screened, with 2 hand-wash stations and a female attendant.','Gents: 10 urinals and 5 latrines along the west fence just north of the ladies block, screened, entrance facing east.','The two blocks are 6 ft apart with a cloth wall between, and their doors face different ways.']],
['Gate, security, registration',['Whole ground fenced with 8 ft cloth or tin fence. Only the south gate opens to guests.','Entry pen inside the gate, 28 × 26 ft, with 4 QR lanes (phones scan the pass), 1 wheelchair/VIP lane, 4 bouncers and 2 guards.','Outside the gate, 3 registration stalls on each side (R1–R6, 10 × 12 ft). R1 and R6 also hand out driver lunch and dinner packets against a token.','First aid and the help desk sit just inside, right of the gate. Ambulance waits on the road by the gate.','Power: 2 silent generators (125 kVA) outside the east fence.']],
];
function specs(){document.getElementById('specs').innerHTML=SPECS.map(s=>`<div class="card"><h3>${esc(s[0])}</h3><ul>${s[1].map(l=>`<li>${esc(l)}</li>`).join('')}</ul></div>`).join('')}
const LANY=[['#a8321e','Delegate (maroon)'],['#f2c12e','Delegate\'s guest (yellow)'],['#2c6fd1','Stall staff (blue)'],['#2f9e5b','Organiser / volunteer (green)'],['#f4f4f4','Media (white)'],['#7d7d7d','Vendor crew (grey)']];
const UNI=[['#111','Bouncers: black T-shirt "SECURITY", black trousers'],['#1f3a68','Guards: navy uniform and cap'],['#f5ead2','Serving women: cream saree with red border (laal paar)'],['#fff','Cooks: white chef coat and cap'],['#7a1f12','Waiters: white shirt, maroon waistcoat'],['#e8a317','Volunteers: marigold T-shirt with logo']];
const chips=(id,a)=>document.getElementById(id).innerHTML=a.map(c=>`<span class="chip"><i style="background:${c[0]};border:1px solid #0003"></i>${esc(c[1])}</span>`).join('');
/* ---------- 2D PLAN (SVG) ---------- */
function plan2d(){
 const s=4,m=60,W=G*s+m*2+60,H=G*s+m*2+70;const X=x=>m+x*s,Y=y=>m+(G-y)*s;
 const R=(x0,y0,x1,y1,f,st='#0004',extra='')=>`<rect x="${X(x0)}" y="${Y(y1)}" width="${(x1-x0)*s}" height="${(y1-y0)*s}" fill="${f}" stroke="${st}" ${extra}/>`;
 const T=(x,y,t,sz=11,w=600,fill='#1d1410',anchor='middle')=>`<text x="${X(x)}" y="${Y(y)}" font-size="${sz}" font-weight="${w}" fill="${fill}" text-anchor="${anchor}" font-family="Manrope,sans-serif" style="paint-order:stroke;stroke:#fffc;stroke-width:3px">${esc(t)}</text>`;
 let o=`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
 o+=`<rect x="0" y="${Y(0)}" width="${W}" height="${H-Y(0)}" fill="#bdb8ad"/>`+T(G/2,-15,'Road (registration stalls and driver food outside the gate)',12,700);
 o+=R(0,0,G,G,'#cfe3b6','#6b4c2f','stroke-width="3"');
 o+=R(HANGAR.x0,HANGAR.y0,HANGAR.x1,HANGAR.y1,'#f7d88a55','#c47b00','stroke-dasharray="8 5" stroke-width="2"')+R(FOODTENT.x0,FOODTENT.y0,FOODTENT.x1,FOODTENT.y1,'#f3b07a44','#c47b00','stroke-dasharray="8 5" stroke-width="2"');
 const sp=SEATS[plan];
 sp.round.forEach(([x,y])=>o+=`<circle cx="${X(x)}" cy="${Y(y)}" r="${1.75*s}" fill="#a8321e"/><circle cx="${X(x)}" cy="${Y(y)}" r="${3.5*s}" fill="none" stroke="#a8321e55"/>`);
 sp.long.forEach(([x,y,l])=>o+=R(x,y-1.25,x+l,y+1.25,'#e8a317','#8a5a00'));
 sp.chairs.forEach(([x,y])=>o+=`<rect x="${X(x)-2}" y="${Y(y)-2}" width="4" height="4" fill="#6e2012"/>`);
 Z.forEach(z=>{o+=R(z[2],z[3],z[4],z[5],z[7],'#0005');});
 STALLS.forEach(st=>o+=R(st[1],st[2],st[3],st[4],'#fff','#a8321e')+T((st[1]+st[3])/2,(st[2]+st[4])/2-1.5,st[0],10,700,'#a8321e'));
 REG.forEach(r=>o+=R(r[1],r[2],r[3],r[4],'#ffe7a8','#8a5a00')+T((r[1]+r[3])/2,(r[2]+r[4])/2-1.5,r[0],10,700));
 CTR.forEach(c=>o+=R(c[1],c[2],c[3],c[4],C.food,'#7a3a00'));
 BUFFET.forEach(b=>o+=R(b[1],b[2],b[3],b[4],'#f0a24a','#7a3a00')+T((b[1]+b[3])/2,b[2]-4,b[0],10));
 o+=R(3,70,39,134,'none','#1f6b33','stroke-width="2" stroke-dasharray="4 3"');
 o+=R(2,168,22,188,'#ffb3d6')+R(24,168,42,188,'#ff8a65')+R(2,144,42,164,'#ffd166');
 o+=`<line x1="${X(181)}" y1="${Y(LED.y0)}" x2="${X(181)}" y2="${Y(LED.y1)}" stroke="#ff3d00" stroke-width="5"/>`;
 // gate
 o+=`<line x1="${X(100)}" y1="${Y(0)}" x2="${X(120)}" y2="${Y(0)}" stroke="#cfe3b6" stroke-width="6"/>`+T(110,-6,'GATE 20 ft',11,800,'#a8321e');
 // AVD
 o+=`<rect x="${X(192)}" y="${Y(40)}" width="${(30)*s}" height="${46*s}" fill="#e2d3bd" stroke="#6b4c2f"/>`+T(207,22,'AVD bldg',11,700)+T(207,16,'green room',10,600);
 // labels
 const L=[['Ladies toilets',15,13],['Gents',8,47],['Entry pen',110,15],['QR check',110,9],['First aid',131,6],['Help',141,6],['Photo wall',26,46],['Artists lane',185,35,9],['STAGE',166,97,14],['48 × 28',166,90,11],['LED 12 × 5 m',176,123,10],['Back',185,95,9],['FOH',89,94,10],['KITCHEN',172,165,13],['36 × 56',172,158,11],['Waiter pick-up',151,168,9],['KIDS ZONE',22,186,11],['Soft play',12,176,10],['Bouncy',33,176,10],['Game arena',22,153,10],['Nursing',51,184,9],['GAMES PITCH',21,104,12],['box cricket / 5-a-side',21,98,10],['Food counters 10 × 8 ft',30,193,10],['MAIN HANGAR 40 m span',98,145,11],['Cross aisle 12 ft',110,90,10]];
 L.forEach(l=>o+=T(l[1],l[2],l[0],l[3]||11,700));
 CTR.forEach(c=>o+=`<text transform="translate(${X((c[1]+c[3])/2)+3},${Y(181)}) rotate(-90)" text-anchor="end" font-size="9" font-family="Manrope" fill="#1d1410" font-weight="700" style="paint-order:stroke;stroke:#fffc;stroke-width:3px">${esc(c[0])}</text>`);
 // dimensions
 const dim=(x0,y0,x1,y1,t,off)=>{const v=x0===x1;const a=v?`M${X(x0)+off} ${Y(y0)} V${Y(y1)}`:`M${X(x0)} ${Y(y0)+off} H${X(x1)}`;return `<path d="${a}" stroke="#333" fill="none" marker-start="url(#ar)" marker-end="url(#ar)"/>`+`<text x="${v?X(x0)+off+(off>0?6:-6):(X(x0)+X(x1))/2}" y="${v?(Y(y0)+Y(y1))/2:Y(y0)+off-5}" font-size="12" font-weight="700" text-anchor="${v?(off>0?'start':'end'):'middle'}" font-family="Manrope">${esc(t)}</text>`};
 o+=`<defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 2 L5 5 L0 8" fill="none" stroke="#333"/></marker></defs>`;
 o+=dim(0,G,G,G,'190 ft',-34)+dim(G,0,G,G,'190 ft',50)+dim(120,0,190,0,'70 ft',62);
 // compass
 o+=`<g transform="translate(${W-36},${44})"><circle r="20" fill="#fff" stroke="#333"/><path d="M0 -16 L6 6 L0 2 L-6 6Z" fill="#a8321e"/><text y="-24" text-anchor="middle" font-size="13" font-weight="800" font-family="Manrope">N</text></g>`;
 o+=T(-6,95,'W  (old hostel fence)',11,700,'#333','end').replace('<text','<text transform="rotate(-90 '+X(-6)+' '+Y(95)+')"');
 o+=T(150,G+3,'N wall (LIG flats behind)',11,700,'#333');
 o+='</svg>';
 document.getElementById('plan2d').innerHTML=o;
 const LG=[[C.stage,'Stage and backstage'],['#ff3d00','LED wall'],['#a8321e','Round table of 4'],['#e8a317','Long banquet table'],[C.food,'Food counter'],[C.kitchen,'Kitchen'],['#fff','Company stall'],['#ffe7a8','Registration stall (outside)'],[C.lady,'Ladies toilets'],[C.toilet,'Gents toilets'],['#5fb36b','Games'],['#ffb3d6','Kids zone'],['#f7d88a','Canopy (dashed line)']];
 document.getElementById('legend').innerHTML=LG.map(l=>`<span><i style="background:${l[0]}"></i>${esc(l[1])}</span>`).join('');
}

function section2d(){
 const W=1200,H=420,ml=40,mr=30,gy=360,sx=(W-ml-mr)/150,sy=sx*1.2;const X=x=>ml+(x-40)*sx,Yh=h=>gy-h*sy;
 const T=(x,h,t,a='middle',sz=13,fill='#1d1410',w=700)=>`<text x="${X(x)}" y="${Yh(h)}" font-size="${sz}" font-weight="${w}" text-anchor="${a}" fill="${fill}" font-family="Manrope,sans-serif" style="paint-order:stroke;stroke:#fff;stroke-width:3px">${esc(t)}</text>`;
 let o=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;min-width:680px;height:auto;background:#f4f8fb;border-radius:10px">`;
 o+=`<rect x="0" y="${gy}" width="${W}" height="${H-gy}" fill="#9cc47a"/>`;
 // hangar outline (gable at x=151, ridge 36, eave line 13)
 o+=`<path d="M${X(46)} ${Yh(0)} V${Yh(36)} H${X(151)} V${Yh(0)}" fill="#f7d88a33" stroke="#c47b00" stroke-dasharray="6 4"/>`+T(98,37.5,'Hangar ridge 36 ft (fabric ceiling under it)',undefined,12,'#8a5a00');
 // stage, roof, led
 o+=`<rect x="${X(152)}" y="${Yh(4)}" width="${28*sx}" height="${4*sy}" fill="#5a2416"/>`+`<rect x="${X(150)}" y="${Yh(30.6)}" width="${34*sx}" height="${.6*sy}" fill="#333"/><rect x="${X(150)}" y="${Yh(30)}" width="3" height="${30*sy}" fill="#999"/><rect x="${X(184)}" y="${Yh(30)}" width="3" height="${30*sy}" fill="#999"/>`;
 o+=`<rect x="${X(180)}" y="${Yh(24.4)}" width="8" height="${16.4*sy}" fill="#ff3d00"/>`+T(178,16,'LED 8–24.4 ft','end',12,'#c0392b');
 o+=T(166,1.2,'Stage deck 4 ft',undefined,12,'#fff').replace('stroke:#fff','stroke:#5a2416')+T(167,31.8,'Stage roof 30 ft',undefined,12);
 // repeat screen
 o+=`<rect x="${X(99)}" y="${Yh(20.5)}" width="6" height="${6.6*sy}" fill="#ff3d00"/>`+T(101,22,'Repeat screen 14–20.5 ft','start',12,'#c0392b');
 // people
 const man=(x,h,c='#333')=>`<rect x="${X(x)-4}" y="${Yh(h)}" width="8" height="${h*sy-10}" rx="3" fill="${c}"/><circle cx="${X(x)}" cy="${Yh(h)+5}" r="6" fill="${c}"/>`;
 o+=man(53,4.3,'#6e2012')+T(53,-2.2,'Back row, seated',undefined,12)+man(62,6.0,'#777')+T(62,7.2,'Person standing',undefined,11,'#555',600)+man(140,4.3,'#6e2012')+T(140,-2.2,'Front row',undefined,12);
 // sight lines
 const L=(x1,h1,x2,h2,c,d='')=>`<line x1="${X(x1)}" y1="${Yh(h1)}" x2="${X(x2)}" y2="${Yh(h2)}" stroke="${c}" stroke-width="2" ${d}/>`;
 o+=L(140,3.9,180,8,'#2f7d3a')+L(140,3.9,180,24.4,'#2f7d3a');
 o+=L(53,3.9,180,24.4,'#c0392b','stroke-dasharray="6 4"')+L(53,3.9,99,14,'#2f7d3a')+L(53,3.9,99,20.5,'#2f7d3a');
 o+=T(118,10.5,'Main LED from the back row: a standing person at the next table can hide it',undefined,12,'#c0392b');
 o+=T(76,15.5,'…but the repeat screen stays clear',undefined,12,'#2f7d3a');
 o+=T(160,-2.2,'Front rows see the whole LED',undefined,12,'#2f7d3a');
 // scale
 for(let x=50;x<=190;x+=20)o+=`<text x="${X(x)}" y="${H-8}" font-size="11" text-anchor="middle" font-family="Manrope" fill="#333">${x} ft</text>`;
 o+='</svg>';document.getElementById('section2d').innerHTML=o}
/* ---------- VIEWS ---------- */
const VIEWS=[
['bird','Bird\'s eye from the south-west','The whole ground: gate at the bottom, stage on the right (east), kitchen behind it, kids and games on the left (west).',[-70,-90,150],[100,100,0]],
['top','Top plan','Straight down, north at the top. Same layout as the 2D plan.',[95,94.5,330],[95,95,0]],
['ne','From behind the stage (north-east)','Kitchen in the north-east corner, LED back, artists lane along the east fence.',[245,240,120],[100,90,0]],
['road','Road outside the gate','Three registration stalls each side of the gate. R1 and R6 hand out driver food packets for tokens.',[110,-75,24],[110,0,6]],
['pen','Entry pen and QR check','Guests show the QR pass, bouncers check the lanyard colour, then walk into the cross aisle.',[110,-12,14],[110,30,4]],
['walk','Walking in from the gate','Eye level, 5.5 ft. Stalls on the left, first aid and help desk on the right, stage ahead on the right.',[110,30,5.5],[150,100,10]],
['foh','Stage from the sound desk','What the middle rows see: full LED, stage, side screens.',[78,95,7],[170,95,14]],
['last','From the last row','Seated eye level 3.9 ft. If someone stands at the next table, the repeat screens hung mid-hall (14 ft up) still show the stage.',[52,95,3.9],[180,95,14]],
['side','Stage side and wheelchair ramp','Stage open on three sides. Ramp from the artists lane to backstage.',[150,40,16],[176,92,6]],
['under','Under the canopy','Pleated colour fabric under a white top skin: soft light by day, no dew at night. No poles inside the hall.',[100,26,5.5],[100,150,13]],
['food','Food court on the north wall','10 live counters and 2 double-sided lunch buffets. Waiters take food to tables all day.',[100,128,14],[100,186,4]],
['kitchen','Kitchen and waiter pick-up','Closed kitchen behind the stage (canopy hidden here). Waiters collect plates at the pick-up counter.',[120,120,48],[170,165,2],{canopy:false}],
['kids','Kids zone (north-west)','Soft-play pen for toddlers, bouncy castle, game arena and the nursing room, far from the speakers.',[52,130,30],[18,168,0]],
['games','Games pitch (west-middle)','Netted box for small-pitch cricket and 5-a-side football.',[60,70,26],[20,104,0]],
['toilets','Toilets (south-west)','Ladies block in the corner, gents block just north along the west fence, doors facing different ways.',[48,-4,34],[10,28,0],{canopy:false}],
['stalls','Company stalls row','Stalls S1–S6 on the left of the gate, 8 × 10 ft each, with an 8 ft walkway in front.',[78,36,22],[52,4,2],{canopy:false}],
['night','Night view','Evening: warm lights under the canopy, LED and stage lights on, side curtains down on the west.',[-40,-40,95],[110,110,0],{night:true}],
];
/* ---------- 3D ---------- */
const host=document.getElementById('v3d');
const ui={canopy:true,night:false};let renderer,scene,camera,controls,labels=[],canopy,night=false,seatGroup,lights={},anim=null;
const P=(x,y,h=0)=>new THREE.Vector3(x-95,h,-(y-95));
function mat(c,o={}){const m=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o));m.color.convertSRGBToLinear();return m}
function box(x0,y0,x1,y1,h0,h1,m,parent=scene){const g=new THREE.BoxGeometry(Math.abs(x1-x0),h1-h0,Math.abs(y1-y0));const me=new THREE.Mesh(g,m);me.position.copy(P((x0+x1)/2,(y0+y1)/2,(h0+h1)/2));me.castShadow=true;me.receiveShadow=true;parent.add(me);return me}
function label(t,x,y,h,sz=1,bg='#fff8ecee'){const c=document.createElement('canvas');const ctx=c.getContext('2d');const f=44;ctx.font=`700 ${f}px Manrope, sans-serif`;const w=Math.ceil(ctx.measureText(t).width)+36;c.width=w;c.height=f+30;ctx.font=`700 ${f}px Manrope, sans-serif`;ctx.fillStyle=bg;const r=18;ctx.beginPath();ctx.moveTo(r,0);ctx.arcTo(w,0,w,c.height,r);ctx.arcTo(w,c.height,0,c.height,r);ctx.arcTo(0,c.height,0,0,r);ctx.arcTo(0,0,w,0,r);ctx.fill();ctx.fillStyle='#2a160c';ctx.textBaseline='middle';ctx.fillText(t,18,c.height/2+2);const tx=new THREE.CanvasTexture(c);tx.anisotropy=4;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthTest:false,transparent:true}));const k=0.085*sz;s.scale.set(w*k,c.height*k,1);s.userData.b=[w*k,c.height*k];s.position.copy(P(x,y,h));s.renderOrder=999;scene.add(s);labels.push(s);return s}
function texCanvas(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
function init(){
 renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputEncoding=THREE.sRGBEncoding;
 host.appendChild(renderer.domElement);document.getElementById('loading').remove();
 scene=new THREE.Scene();scene.background=new THREE.Color('#bcdcf2');scene.fog=new THREE.Fog('#bcdcf2',420,900);
 camera=new THREE.PerspectiveCamera(48,1,1,3000);
 controls=new THREE.OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.maxPolarAngle=Math.PI*0.6;controls.minDistance=8;controls.maxDistance=700;
 lights.hemi=new THREE.HemisphereLight('#fff6e6','#4d6b33',.75);scene.add(lights.hemi);
 lights.sun=new THREE.DirectionalLight('#fff1d6',1.05);lights.sun.position.set(-140,260,120);lights.sun.castShadow=true;lights.sun.shadow.mapSize.set(2048,2048);const sc=lights.sun.shadow.camera;sc.left=-170;sc.right=170;sc.top=170;sc.bottom=-170;sc.far=700;scene.add(lights.sun);
 // ground + surroundings
 const grassT=texCanvas(512,512,(c,w,h)=>{c.fillStyle='#78a854';c.fillRect(0,0,w,h);let s=7;for(let i=0;i<5000;i++){s=s*16807%2147483647;const x=s%w;s=s*16807%2147483647;const y=s%h;c.fillStyle=i%3?'#6c9a49':'#8bb862';c.fillRect(x,y,2,3)}});grassT.wrapS=grassT.wrapT=THREE.RepeatWrapping;grassT.repeat.set(8,8);
 const gr=new THREE.Mesh(new THREE.PlaneGeometry(G,G),mat('#ffffff',{map:grassT}));gr.rotation.x=-Math.PI/2;gr.position.copy(P(95,95,0));gr.receiveShadow=true;scene.add(gr);
 const out=new THREE.Mesh(new THREE.PlaneGeometry(1400,1400),mat('#5f7f43'));out.rotation.x=-Math.PI/2;out.position.y=-0.2;out.receiveShadow=true;scene.add(out);
 box(-60,-48,260,-14,-0.1,0.05,mat('#7d7a74'));// road
 label('Road',30,-34,6,1.2,'#ffffffcc');
 // trees east/north-east (jungle) and around
 const treeG=new THREE.SphereGeometry(1,10,8),trunkG=new THREE.CylinderGeometry(.5,.7,1,6);const tm=mat('#3f7a33'),trm=mat('#5b3a22');let sd=11;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
 const tree=(x,y,r)=>{const t=new THREE.Mesh(trunkG,trm);t.scale.set(r*.25,r*1.2,r*.25);t.position.copy(P(x,y,r*.6));scene.add(t);const c=new THREE.Mesh(treeG,tm);c.scale.set(r,r*.85,r);c.position.copy(P(x,y,r*1.6));c.castShadow=true;scene.add(c)};
 for(let i=0;i<46;i++)tree(198+rnd()*50,45+rnd()*170,6+rnd()*6);
 for(let i=0;i<18;i++)tree(-14-rnd()*30,-8+rnd()*200,5+rnd()*6);
 // LIG flats north
 for(let i=0;i<5;i++)box(-10+i*44,206,26+i*44,232,0,30,mat('#9a9792'));
 box(-50,40,-22,150,0,22,mat('#b9a98e'));label('Old hostel',-36,95,26,1);
 // AVD building
 box(192,-6,224,40,0,24,mat('#e3d2b6'));box(192,-6,224,40,24,25.5,mat('#a8321e'));label('AVD building · green room',208,17,30,1.1);
 box(190,8,191,18,0,8,mat('#4a2a18'));
 // fence: 8 ft cloth fence
 const fm=mat('#efe4cf',{side:THREE.DoubleSide});
 box(0,-0.5,100,0.5,0,8,fm);box(120,-0.5,190,0.5,0,8,fm);box(-0.5,0,0.5,G,0,8,fm);box(189.5,63,190.5,190,0,8,fm);box(189.5,0,190.5,8,0,8,fm);box(189.5,18,190.5,63,0,8,fm);box(0,189.5,G,190.5,0,8,mat('#b25f43'));
 // gate arch
 const gtex=new THREE.TextureLoader().load(GATETOP);gtex.encoding=THREE.sRGBEncoding;
 box(97,-2,100,2,0,18,mat(C.brick));box(120,-2,123,2,0,18,mat(C.brick));
 const gb=box(97,-1,123,1,18,24,[mat(C.brick),mat(C.brick),mat(C.brick),mat(C.brick),mat('#fff',{map:gtex}),mat(C.brick)]);gb.material[4].map.rotation=0;
 // entry pen barricades + QR podiums + bouncers
 const rail=mat('#c9c9c9',{metalness:.5,roughness:.4});
 [[96,0,96.4,26],[123.6,0,124,26],[96,25.6,104,26],[116,25.6,124,26]].forEach(b=>box(...b,0,3.5,rail));
 for(let i=1;i<5;i++)box(99+i*4.6,2,99.3+i*4.6,18,0,3.2,rail);
 for(let i=0;i<5;i++){box(100+i*4.6,18,101.2+i*4.6,19.2,0,3.8,mat('#333'));}
 const person=(x,y,c,hh=5.8)=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(.9,1,hh*.72,8),mat(c));b.position.copy(P(x,y,hh*.36));b.castShadow=true;scene.add(b);const hd=new THREE.Mesh(new THREE.SphereGeometry(.55,10,8),mat('#8d5a3b'));hd.position.copy(P(x,y,hh*.85));scene.add(hd)};
 [[98,22],[122,22],[98,4],[122,4]].forEach(p=>person(p[0],p[1],'#111',6.2));[[110,-4],[103,-4]].forEach(p=>person(p[0],p[1],'#1f3a68'));
 // registration stalls outside (tents)
 const tentRoof=(x0,y0,x1,y1,h,c)=>{const g=new THREE.ConeGeometry(Math.hypot(x1-x0,y1-y0)/2*1.02,4,4,1);const m=new THREE.Mesh(g,mat(c));m.rotation.y=Math.PI/4;m.scale.set((x1-x0)/(y1-y0)>1?1:1,1,1);m.position.copy(P((x0+x1)/2,(y0+y1)/2,h+2));m.castShadow=true;scene.add(m)};
 REG.forEach(r=>{box(r[1]+.3,r[2]+.3,r[3]-.3,r[2]+3,0,3,mat('#fff'));[[r[1],r[2]],[r[3],r[2]],[r[1],r[4]],[r[3],r[4]]].forEach(p=>box(p[0]-.2,p[1]-.2,p[0]+.2,p[1]+.2,0,8,mat('#ddd')));tentRoof(r[1],r[2],r[3],r[4],8,r[0]==='R1'||r[0]==='R6'?C.mari:'#fff4d6');label(r[0]+(r[0]==='R1'||r[0]==='R6'?' + driver food':''),(r[1]+r[3])/2,r[2]-2,14,.7)});
 // zones
 Z.forEach(z=>{const[id,lb,x0,y0,x1,y1,h,c]=z;if(['kids','games','lane','stage','back','pen'].includes(id))return;
  if(id==='ladies'||id==='gents'){box(x0,y0,x1,y1,0,.25,mat('#d8d2c4'));const sc=mat(c,{transparent:true,opacity:.35,side:THREE.DoubleSide});box(x1-.2,y0,x1,y1,0,7,sc);box(x0,y1-.2,x1,y1,0,7,sc);label(lb,(x0+x1)/2,(y0+y1)/2,12,.8);return}
  if(id==='kitchen'){box(x0,y0,x1,y1,0,h,mat('#9aa3a8',{transparent:true,opacity:.9}));box(x0-1,y0-1,x1+1,y1+1,h,h+1.2,mat('#7b8186'));label('Kitchen (closed)',(x0+x1)/2,(y0+y1)/2,h+6,1.1);return}
  if(id==='aid'){const t=texCanvas(128,128,(c)=>{c.fillStyle='#fff';c.fillRect(0,0,128,128);c.fillStyle='#d62828';c.fillRect(48,18,32,92);c.fillRect(18,48,92,32)});box(x0,y0,x1,y1,0,h,[mat('#fff'),mat('#fff'),mat('#fff'),mat('#fff'),mat('#fff',{map:t}),mat('#fff',{map:t})]);label('First aid',(x0+x1)/2,(y0+y1)/2,h+5,.8);return}
  box(x0,y0,x1,y1,0,h,mat(c));label(lb,(x0+x1)/2,(y0+y1)/2,h+5,id==='foh'?.7:.8)});
 label('Entry pen · QR check',110,13,9,.85);label('Registration stalls R1–R6 (outside)',110,-26,12,.9);
 // toilets detail: rows of units
 for(let i=0;i<7;i++){box(1+i*4,1,4.6+i*4,5,0,8,mat(i===6?'#9b59b6':C.lady));if(i<6)box(1+i*4,15,4.6+i*4,19,0,8,mat(C.lady))}
 for(let i=0;i<10;i++)box(.6,29+i*3,3.4,31.6+i*3,0,6,mat('#5c9be0'));for(let i=0;i<5;i++)box(9,31+i*5,13,35+i*5,0,8,mat(C.toilet));
 // photo wall
 // stalls
 const stallM=mat('#ffffff'),fasc=mat(C.brick);const BR=['#1d4e89','#00838f','#6a1b9a','#2e7d32','#c62828','#ef6c00','#283593'];
 STALLS.forEach(st=>{const[n,x0,y0,x1,y1,face]=st;box(x0+.2,y0+.2,x1-.2,y0+.5,0,8,face==='S'?mat(BR[(+n.slice(1))%BR.length]):stallM);if(face==='S'){box(x0+.2,y0,x0+.5,y1,0,8,stallM);box(x1-.5,y0,x1-.2,y1,0,8,stallM)}else{box(x1-.5,y0,x1-.2,y1,0,8,mat(BR[(+n.slice(1))%BR.length]));box(x0,y0,x1,y0+.3,0,8,stallM);box(x0,y1-.3,x1,y1,0,8,stallM)}box(x0,y0,x1,y1,8,8.4,mat('#f2ede3'));
  if(face==='S'){box(x0,y1-.4,x1,y1,7,8.8,fasc);box(x0+1.5,y0+2,x1-1.5,y0+4.5,0,2.6,mat('#f2c12e'))}else{box(x0,y0,x0+.4,y1,7,8.8,fasc);box(x0+3,y0+1.5,x0+5.5,y1-1.5,0,2.6,mat('#f2c12e'))}
  label(n,(x0+x1)/2,(y0+y1)/2,11,.7)});
 label('Company stalls S1–S6 (8 × 10 ft)',64,4,16,1);label('Stalls S10–S13',174,40,16,.85);
 // green room lane + ramp
 box(180,0,190,63,0,.3,mat('#c9bfae'));box(180,0,180.3,63,0,4,rail);
 const ramp=new THREE.Mesh(new THREE.BoxGeometry(6,0.5,32.5),mat('#8a6b4e'));ramp.position.copy(P(185,47,2));ramp.rotation.x=Math.atan2(4,32);scene.add(ramp);
 label('Artists & guests lane',185,30,10,.8);
 // STAGE
 box(152,71,180,119,0,4,mat('#2a1a14'));box(152,71,180,119,4,4.2,mat('#6e2012'));box(170,80,179,110,4.2,5.2,mat('#3a2018'));box(180,63,190,127,0,4,mat('#2a1a14'));
 [[146,73,152,79],[146,111,152,117]].forEach(s=>{for(let k=0;k<4;k++)box(s[0]+k*1.5,s[1],s[0]+k*1.5+1.5,s[3],0,4-k,mat('#3a2018'))});
 // truss roof
 const tr=mat('#bfc3c7',{metalness:.7,roughness:.35});
 [[150,61],[184,61],[150,129],[184,129]].forEach(p=>box(p[0]-.8,p[1]-.8,p[0]+.8,p[1]+.8,0,30,tr));
 box(149,60,185,61.6,28.4,30,tr);box(149,128.4,185,130,28.4,30,tr);box(149.2,60,150.8,130,28.4,30,tr);box(183.2,60,184.8,130,28.4,30,tr);
 box(150,61,184,129,30.2,30.6,mat('#2b2b2b',{side:THREE.DoubleSide}));
 // line arrays
 [[152,66],[152,124]].forEach(p=>{for(let k=0;k<6;k++)box(p[0]-2,p[1]-1.6,p[0]+1,p[1]+1.6,25-k*1.4,26.2-k*1.4,mat('#151515'))});
 // LED main with backdrop texture
 const ledT=new THREE.TextureLoader().load(BACKDROP);ledT.encoding=THREE.sRGBEncoding;
 const ledM=new THREE.MeshBasicMaterial({map:ledT});const led=new THREE.Mesh(new THREE.PlaneGeometry(LED.y1-LED.y0,LED.z1-LED.z0),ledM);led.position.copy(P(LED.x-.6,95,(LED.z0+LED.z1)/2));led.rotation.y=-Math.PI/2;scene.add(led);
 box(180.2,LED.y0-.5,181.4,LED.y1+.5,LED.z0-.5,LED.z1+.5,mat('#111'));box(180.6,LED.y0,181.2,LED.y1,4,LED.z0,mat('#222'));
 // side IMAG screens on towers
 [[158,64,1],[158,126,-1]].forEach(([x,y,s])=>{box(x-.8,y-.8,x+.8,y+.8,0,22,tr);const scr=new THREE.Mesh(new THREE.PlaneGeometry(13,8),new THREE.MeshBasicMaterial({map:ledT}));scr.position.copy(P(x-1.2,y,16));scr.rotation.y=-Math.PI/2+s*0.35;scene.add(scr);const bk=new THREE.Mesh(new THREE.BoxGeometry(13.4,8.4,.8),mat('#111'));bk.position.copy(P(x-.7,y,16));bk.rotation.y=-Math.PI/2+s*0.35;scene.add(bk)});
 [65,125].forEach(y=>{const scr=new THREE.Mesh(new THREE.PlaneGeometry(9.8,6.6),new THREE.MeshBasicMaterial({map:ledT}));scr.position.copy(P(98.6,y,17.3));scr.rotation.y=-Math.PI/2;scene.add(scr);box(99,y-5.2,100,y+5.2,13.7,21,mat('#111'));box(99.3,y-.2,99.7,y+.2,21,34,mat('#555'))});label('Repeat screens for back rows',99,95,22,.8);
 label('Main stage 48 × 28 ft',166,95,34,1.2);label('LED wall 12 × 5 m',184,95,28,.9);
 // FOH riser + people for scale on stage
 person(160,90,'#e8a317');person(163,100,'#f5ead2');person(174,95,'#222');
 // food counters
 CTR.forEach((c,i)=>{const[n,x0,y0,x1,y1]=c;box(x0,y0+3,x1,y0+6,0,3.2,mat('#fff'));box(x0,y0+2.6,x1,y0+3,0,3.2,mat(C.food));box(x0,y0+6,x1,y1,0,7,mat('#f3e6cf'));box(x0,y0+2.5,x1,y0+3,7,9,mat(i%2?C.brick:C.mari));label(n,(x0+x1)/2,y0+3,12,.62)});
 BUFFET.forEach(b=>{const[n,x0,y0,x1,y1]=b;box(x0,y0,x1,y1,0,3,mat('#fff'));box(x0,y0,x1,y1,3,3.2,mat('#d4a04a'));for(let k=0;k<6;k++){const ch=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,.8,12),mat('#c0c0c0',{metalness:.8,roughness:.3}));ch.position.copy(P(x0+2+k*4,(y0+y1)/2,3.6));scene.add(ch)}label(n,(x0+x1)/2,(y0+y1)/2,9,.7)});
 // waiters
 [[106,140],[114,120],[98,70],[125,50],[130,100],[70,110]].forEach(p=>person(p[0],p[1],'#7a1f12'));[[90,150],[120,152],[60,120]].forEach(p=>person(p[0],p[1],'#f5ead2'));
 // kids zone
 box(0,142,44,190,0,.2,mat('#ffd6e8'));
 const net=new THREE.MeshBasicMaterial({color:'#ffffff',wireframe:true,transparent:true,opacity:.55});
 box(2,168,22,188,0,6,net);box(2,168,22,188,0,.6,mat('#ff9ccc'));
 const ballC=['#e63946','#f4a261','#2a9d8f','#457b9d','#ffd166'];let bs=3;for(let i=0;i<90;i++){bs=bs*16807%2147483647;const x=3+(bs%180)/10;bs=bs*16807%2147483647;const y=169+(bs%180)/10;const b=new THREE.Mesh(new THREE.SphereGeometry(.45,8,6),mat(ballC[i%5]));b.position.copy(P(x,y,.9));scene.add(b)}
 // balloon arch
 for(let i=0;i<=16;i++){const a=Math.PI*i/16;const b=new THREE.Mesh(new THREE.SphereGeometry(.9,10,8),mat(ballC[i%5],{roughness:.3}));b.position.copy(P(12+Math.cos(a)*6,168,Math.sin(a)*8+1));scene.add(b)}
 // bouncy castle
 box(24,168,42,188,0,4,mat('#ff6b35'));[[24,168],[42,168],[24,188],[42,188]].forEach(p=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.6,11,12),mat('#3a86ff'));t.position.copy(P(p[0],p[1],5.5));scene.add(t);const cn=new THREE.Mesh(new THREE.ConeGeometry(2,3,12),mat('#ffbe0b'));cn.position.copy(P(p[0],p[1],12.5));scene.add(cn)});box(24,186,42,188,4,10,mat('#ffbe0b'));
 // game arena: trampolines
 for(let i=0;i<4;i++){const t=new THREE.Mesh(new THREE.CylinderGeometry(4,4,1.5,20),mat('#264653'));t.position.copy(P(7+i*10,154,.75));scene.add(t);const tt=new THREE.Mesh(new THREE.CylinderGeometry(3.6,3.6,.2,20),mat('#111'));tt.position.copy(P(7+i*10,154,1.6));scene.add(tt)}
 box(0,142,44,142.3,0,4,mat('#ff7ab8'));box(43.7,142,44,190,0,4,mat('#ff7ab8'));
 label('Kids zone: soft play · bouncy castle · game arena',22,166,20,.95);label('Nursing room',51,183,13,.75);
 // games pitch net
 box(0,66,42,138,0,.15,mat('#4f9f5c'));box(3,70,39,134,0,15,net);box(20.6,96,21.4,108,0,.25,mat('#d9c38f'));
 label('Games pitch: box cricket / 5-a-side',21,102,22,.95);
 // canopy (hangar) with pleated fabric
 canopy=new THREE.Group();scene.add(canopy);
 const stripes=['#e8a317','#c1272d','#d6336c','#2f9e5b','#f77f00','#7b2cbf','#e8a317','#c1272d'];
 const hangar=(H,dir)=>{const{x0,x1,y0,y1,eave,ridge}=H;// span along y, length along x
  const span=y1-y0,mid=(y0+y1)/2;const fr=mat('#d8dde0',{metalness:.6,roughness:.4});
  const bays=Math.max(2,Math.round((x1-x0)/16.4));
  for(let i=0;i<=bays;i++){const x=x0+(x1-x0)*i/bays;box(x-.5,y0-.5,x+.5,y0+.5,0,eave,fr,canopy);box(x-.5,y1-.5,x+.5,y1+.5,0,eave,fr,canopy);
   [[y0,eave,mid,ridge],[y1,eave,mid,ridge]].forEach(([ya,ha,yb,hb])=>{const len=Math.hypot(yb-ya,hb-ha);const g=new THREE.BoxGeometry(.8,.9,len);const m=new THREE.Mesh(g,fr);m.position.copy(P(x,(ya+yb)/2,(ha+hb)/2));m.rotation.x=Math.atan2(hb-ha,yb-ya)*(1);m.rotation.x=-Math.atan2(hb-ha,Math.abs(yb-ya))*(yb>ya?-1:1);canopy.add(m)})}
  // roof skin (white translucent)
  const sk=mat('#ffffff',{transparent:true,opacity:.42,side:THREE.DoubleSide,depthWrite:false});
  [[y0,mid],[y1,mid]].forEach(([ya,yb])=>{const len=Math.hypot(yb-ya,ridge-eave);const pl=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,len),sk);pl.position.copy(P((x0+x1)/2,(ya+yb)/2,(eave+ridge)/2+.4));pl.rotation.order='YXZ';pl.rotation.x=-Math.PI/2+(yb>ya?-1:1)*-Math.atan2(ridge-eave,Math.abs(yb-ya));canopy.add(pl)});
  // pleated fabric ceiling: stripes running along y, sagging
  const n=Math.round((x1-x0)/3.2);
  for(let i=0;i<n;i++){const xs=x0+(x1-x0)*(i+.5)/n;const shape=new THREE.PlaneGeometry((x1-x0)/n*1.02,span,1,24);const pos=shape.attributes.position;for(let k=0;k<pos.count;k++){const yy=pos.getY(k);const t=yy/span;const h=eave+(ridge-eave)*(1-Math.abs(t)*2)-1.5-Math.abs(Math.sin(t*Math.PI*6))*1.2;pos.setZ(k,h)}shape.computeVertexNormals();const m=new THREE.Mesh(shape,mat(stripes[i%stripes.length],{side:THREE.DoubleSide,roughness:1}));m.rotation.x=-Math.PI/2;m.position.copy(P(xs,mid,0));m.receiveShadow=true;canopy.add(m)}
  // jhalar borders
  const jh=texCanvas(256,64,(c,w,h)=>{for(let i=0;i<16;i++){c.fillStyle=stripes[i%stripes.length];c.beginPath();c.moveTo(i*16,0);c.lineTo(i*16+16,0);c.lineTo(i*16+8,h);c.fill()}});jh.wrapS=THREE.RepeatWrapping;jh.repeat.set((x1-x0)/8,1);
  [y0,y1].forEach(y=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,2.4),new THREE.MeshStandardMaterial({map:jh,transparent:true,alphaTest:.1,side:THREE.DoubleSide}));p.position.copy(P((x0+x1)/2,y,eave-1.2));canopy.add(p)});
 };
 hangar(HANGAR);hangar(FOODTENT);
 // side curtains west (rolled down for evening, shown half)
 const k=mat('#f6e7c8',{side:THREE.DoubleSide,transparent:true,opacity:.85});box(45.8,22,46.2,153,6,13,k,canopy);
 // chandeliers / bulbs
 lights.bulbs=[];const bulbM=new THREE.MeshBasicMaterial({color:'#ffd27a'});
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){const b=new THREE.Mesh(new THREE.SphereGeometry(.35,8,6),bulbM);b.position.copy(P(58+i*17,40+j*32,17));canopy.add(b)}
 lights.warm=[];for(let i=0;i<3;i++)for(let j=0;j<2;j++){const pl=new THREE.PointLight('#ffcf8a',0,140,2);pl.position.copy(P(70+i*34,60+j*60,15));scene.add(pl);lights.warm.push(pl)}
 lights.stage=new THREE.SpotLight('#ffe0b0',0,260,Math.PI/5,.5,1);lights.stage.position.copy(P(140,95,40));lights.stage.target.position.copy(P(170,95,4));scene.add(lights.stage);scene.add(lights.stage.target);
 label('Main hall: clear-span hangar, colour fabric ceiling',98,88,40,1.15);label('Food court',103,172,24,1);
 seatGroup=new THREE.Group();scene.add(seatGroup);buildSeats();
 // generators outside
 box(194,140,206,148,0,7,mat('#2f5d3a'));box(194,150,206,158,0,7,mat('#2f5d3a'));label('2 silent generators',200,150,12,.75);
 resize();new ResizeObserver(resize).observe(host);
 go(VIEWS[0],false);loop();
}
function buildSeats(){
 while(seatGroup.children.length)seatGroup.remove(seatGroup.children[0]);
 const s=SEATS[plan];const dummy=new THREE.Object3D();
 const cloths=[mat('#8e2a17'),mat('#e8a317')];
 const tg=new THREE.CylinderGeometry(1.75,1.75,.15,20),cg=new THREE.CylinderGeometry(1.8,1.55,2.4,20,1,true),chG=new THREE.BoxGeometry(1.4,2.9,1.4);
 [0,1].forEach(par=>{const list=s.round.filter((_,i)=>i%2===par);if(!list.length)return;const top=new THREE.InstancedMesh(tg,mat('#fff7ea'),list.length),cl=new THREE.InstancedMesh(cg,cloths[par],list.length);list.forEach(([x,y],i)=>{dummy.position.copy(P(x,y,2.5));dummy.rotation.set(0,0,0);dummy.updateMatrix();top.setMatrixAt(i,dummy.matrix);dummy.position.copy(P(x,y,1.25));dummy.updateMatrix();cl.setMatrixAt(i,dummy.matrix)});top.castShadow=cl.castShadow=true;seatGroup.add(top,cl)});
 const chairs=[];s.round.forEach(([x,y])=>{[[2.6,0],[-2.6,0],[0,2.6],[0,-2.6]].forEach(d=>chairs.push([x+d[0],y+d[1]]))});
 s.long.forEach(([x,y,l])=>{for(let k=0;k<6;k++){chairs.push([x+1+k*2,y-2.4]);chairs.push([x+1+k*2,y+2.4])}});
 s.chairs.forEach(c=>chairs.push(c));
 if(chairs.length){const ch=new THREE.InstancedMesh(chG,mat('#f3efe6'),chairs.length);chairs.forEach(([x,y],i)=>{dummy.position.copy(P(x,y,1.45));dummy.updateMatrix();ch.setMatrixAt(i,dummy.matrix)});ch.castShadow=true;seatGroup.add(ch)}
 if(s.long.length){const lg=new THREE.InstancedMesh(new THREE.BoxGeometry(12,2.5,2.5),mat('#e8a317'),s.long.length);s.long.forEach(([x,y,l],i)=>{dummy.position.copy(P(x+6,y,1.25));dummy.updateMatrix();lg.setMatrixAt(i,dummy.matrix)});lg.castShadow=true;seatGroup.add(lg)}
}
function resize(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
function go(v,animate=true){const o=v[5]||{};if(canopy)canopy.visible=o.canopy===undefined?ui.canopy:o.canopy;if(scene)setNight(o.night===undefined?ui.night:o.night);document.getElementById('cap').innerHTML=`<b>${esc(v[1])}</b><span>${esc(v[2])}</span>`;
 document.querySelectorAll('#views button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===v[0]));
 const toP=P(...v[3]),toT=P(...v[4]);
 if(!animate){camera.position.copy(toP);controls.target.copy(toT);controls.update();return}
 const fp=camera.position.clone(),ft=controls.target.clone();const t0=performance.now();const D=900;
 anim=(now)=>{let t=Math.min(1,(now-t0)/D);t=1-Math.pow(1-t,3);camera.position.lerpVectors(fp,toP,t);controls.target.lerpVectors(ft,toT,t);if(t>=1)anim=null};
}
function loop(){requestAnimationFrame(loop);if(anim)anim(performance.now());controls.update();if(camera.position.y<1.5)camera.position.y=1.5;for(const l of labels){const d=camera.position.distanceTo(l.position);const f=Math.min(1,d/150);l.scale.set(l.userData.b[0]*f,l.userData.b[1]*f,1)}renderer.render(scene,camera)}
function setNight(on){night=on;scene.background.set(on?'#0d1630':'#bcdcf2');scene.fog.color.set(on?'#0d1630':'#bcdcf2');lights.hemi.intensity=on?.18:.75;lights.sun.intensity=on?.05:1.05;lights.warm.forEach(l=>l.intensity=on?1.3:0);lights.stage.intensity=on?2.2:0}
/* ---------- UI ---------- */
document.getElementById('views').innerHTML=VIEWS.map((v,i)=>`<button data-id="${v[0]}"><i>${i+1}</i>${esc(v[1])}</button>`).join('');
document.getElementById('views').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=VIEWS.find(x=>x[0]===b.dataset.id);if(v&&renderer)go(v);try{location.hash=v[0]}catch(_){}});
function seg(){document.getElementById('seg').innerHTML=Object.keys(PLANS).map(k=>`<button data-k="${k}" aria-pressed="${k===plan}">${esc(PLANS[k].name)} · ${SEATS[k].seats} seats</button>`).join('');document.getElementById('segnote').textContent=`Plan ${plan} on screen: ${SEATS[plan].seats} seats (${SEATS[plan].tables} round tables of 4${SEATS[plan].long.length?`, ${SEATS[plan].long.length} long tables of 12`:''}${SEATS[plan].chairs.length?`, ${SEATS[plan].chairs.length} chairs in rows`:''}). Tap A, B or C to switch the 3D model and the plan.`}
document.getElementById('seg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;plan=b.dataset.k;seg();kpis();plan2d();if(seatGroup)buildSeats()});
const tg=(id,fn)=>{const b=document.getElementById(id);b.addEventListener('click',()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);fn(on)})};
tg('tCanopy',on=>{ui.canopy=on;canopy&&(canopy.visible=on)});tg('tLabels',on=>labels.forEach(l=>l.visible=on));tg('tNight',on=>{ui.night=on;scene&&setNight(on)});
seg();kpis();capacity();specs();plan2d();section2d();chips('lanyards',LANY);chips('uniforms',UNI);
window.__api={go:id=>go(VIEWS.find(v=>v[0]===id),false),VIEWS,SEATS,setPlan:k=>{plan=k;seg();kpis();plan2d();buildSeats()},canopy:on=>canopy.visible=on,labels:on=>labels.forEach(l=>l.visible=on),night:setNight};
try{if(window.THREE){init();const h=location.hash.slice(1);const v=VIEWS.find(x=>x[0]===h);if(v)go(v,false)}else document.getElementById('loading').textContent='The 3D model could not load. The plan below still works.'}catch(err){const l=document.getElementById('loading');if(l)l.textContent='3D error: '+err.message}
}
