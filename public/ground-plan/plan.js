{
const BACKDROP="backdrop.jpg", GATETOP="gatetop.jpg";
/* ---------- LAYOUT (feet). x = west→east 0..200, y = south→north 0..200 ---------- */
const G=200;
const C={grass:'#7fae5a',brick:'#a8321e',mari:'#e8a317',stall:'#f4f1ea',food:'#e07b26',kid:'#ff7ab8',game:'#2f9e5b',toilet:'#3d7cc9',lady:'#d94f8c',kitchen:'#8c8c8c',stage:'#5a2416',staff:'#6b7f8e',sec:'#222',green:'#2f7d3a',aid:'#ffffff',veg:'#3f9e4d',nveg:'#b8321f'};
const GATE=[110,130];
const Z=[ // zones: id,label,x0,y0,x1,y1,height,colour,group
 ['pen','Entry pen + QR check',106,0,134,26,3.5,'#d9c9a8','Entry & security'],
 ['ladies','Ladies bio-toilets (13)',0,0,28,22,8,C.lady,'Toilets'],
 ['gents','Gents: 10 urinals + 5 latrines',0,30,16,64,8,C.toilet,'Toilets'],
 ['aid','First aid',136,0,146,10,8,C.aid,'Help'],
 ['help','Help desk + volunteers',146,0,156,10,8,'#7cc47f','Help'],
 ['lane','Red carpet lane (green room → stage)',190,0,200,68,0.3,'#c9bfae','Stage'],
 ['stage','Main stage 48 × 28 ft',162,76,190,124,4,C.stage,'Stage'],
 ['back','Backstage',190,68,200,132,4,'#3b1a10','Stage'],
 ['foh','Sound & light desk',86,95,96,105,2,'#333','Stage'],
 ['flag','Flag hoisting dais',166,36,182,52,1.5,'#f1e6cf','Ceremony'],
 ['kitchen','Kitchen (closed)',168,140,200,200,12,C.kitchen,'Food'],
 ['pass','Waiter pick-up counter',161,142,168,158,3.2,'#b86a2a','Food'],
 ['wash','Hand wash + plate return',146,188,166,195,4,'#7fb7d9','Food'],
 ['tod','Toddlers 1–5 yrs',0,162,24,200,0.2,'#ffe1ef','Kids'],
 ['big','Kids 5–10 yrs',26,146,46,200,0.2,'#ffe6cc','Kids'],
 ['nurse','Nursing room (mothers)',0,146,14,160,8,'#f6a5c0','Kids'],
 ['games','Games pitch (netted)',0,68,44,142,0.2,'#5fb36b','Games'],
 ['photo','Selfie / photo wall',22,44,30,46,7,C.mari,'Help'],
];
/* Company stalls: 8 ft front × 10 ft deep (the 8 × 10 ft of the sponsor form). All on the south side.
   Row A stands against the south wall and faces north. Row B stands across an 8 ft walkway and faces south. */
const STALLS=[];
for(let i=0;i<9;i++)STALLS.push(['A'+(i+1),32+i*8,0,40+i*8,10,'S']);            // A1–A9  west of gate
for(let i=0;i<4;i++)STALLS.push(['A'+(i+10),158+i*8,0,166+i*8,10,'S']);         // A10–A13 east of gate
[30,38,46,54,70,78,86,94].forEach((x,i)=>STALLS.push(['B'+(i+1),x,18,x+8,28,'N']));   // B1–B8 west (gap 62–70)
[138,146,154,170,178].forEach((x,i)=>STALLS.push(['B'+(i+9),x,18,x+8,28,'N']));       // B9–B13 east (gap 162–170)
const REG=[];for(let i=0;i<3;i++)REG.push(['R'+(i+1),74+i*10,-12,84+i*10,0]);for(let i=0;i<3;i++)REG.push(['R'+(i+4),136+i*10,-12,146+i*10,0]);
const COUNTERS=['Paan','Ice cream','Pizza (live)','Fuchka','Fuchka','Snacks','Snacks','Water & soft drinks','Tea & coffee','Tea & coffee'];
const BINS=[[55,162.5],[85,162.5],[95,162.5],[123,162.5],[133,162.5],[161,162.5],[50,184],[150,184],[119,30],[119,71],[119,129],[119,156],[50,71],[50,129],[29,14],[104,14],[186,14],[107,-6],[133,-6],[18,156],[46.5,144],[46,105],[24,25],[19,48]];
const BASINS=[[50.5,164],[50.5,167],[50.5,170],[50.5,173],[86.5,167.5],[89,167.5],[91.5,167.5],[124.5,167.5],[127,167.5],[129.5,167.5],[4,25],[8,25],[18.5,34],[18.5,38],[172,197],[175,197],[22,149],[137.5,8.5]];
const METER=[169,-8,177,-1],BACKUP=[204,171,216,179];
const CTR=COUNTERS.map((n,i)=>[n,52+i*9,188,60+i*9,195]);   // live counters, backs on the refill path
const BUFFET=[['Non-veg 1',56,166,84,169,'nveg'],['Veg',94,166,122,169,'veg'],['Non-veg 2',132,166,160,169,'nveg']];
const REFILL=[48,195,168,200];      // staff-only refill path behind the live counters, into the kitchen
const BAISLE=[56,169,168,173];      // staff aisle behind the 3 buffet rows, into the kitchen
const HANGAR={x0:48,x1:160,y0:28,y1:159,eave:13,ridge:36};
const FOODTENT={x0:48,x1:168,y0:159,y1:200,eave:11,ridge:20};
const LED={y0:80.3,y1:119.7,z0:8,z1:24.4,x:190.2};
const ROAD={y0:-26,y1:-14,east:200+984,west:-656};   // 12 ft campus road; East Gate ≈300 m east of the ground, West Gate ≈200 m west
/* ---------- SEATING ---------- */
const BLK={front:[[126,32,153,68],[126,74,153,126],[126,132,153,152]],back:[[52,32,112,68],[52,74,112,126],[52,132,112,152]]};
const FOH=[84,93,98,107];
const hitFOH=(x,y,r)=>x+r>FOH[0]&&x-r<FOH[2]&&y+r>FOH[1]&&y-r<FOH[3];
function round4(b,p=9){const o=[];const[x0,y0,x1,y1]=b;const nx=Math.floor((x1-x0)/p),ny=Math.floor((y1-y0)/p);const ox=x0+((x1-x0)-nx*p)/2+p/2,oy=y0+((y1-y0)-ny*p)/2+p/2;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=ox+i*p,y=oy+j*p;if(!hitFOH(x,y,3.6))o.push([x,y])}return o}
function longT(b){const o=[];const[x0,y0,x1,y1]=b;const pitch=8.5;const n=Math.floor((y1-y0)/pitch);const oy=y0+((y1-y0)-n*pitch)/2+pitch/2;for(let j=0;j<n;j++){const y=oy+j*pitch;let x=x0+1;while(x+12<=x1-1){if(!hitFOH(x+6,y,4))o.push([x,y,12]);x+=13}}return o}
function rows(b){const o=[];const[x0,y0,x1,y1]=b;for(let x=x0+1.5;x<=x1-1;x+=3){for(let y=y0+1;y<=y1-1;y+=1.75){if(!hitFOH(x,y,1))o.push([x,y])}}return o}
const PLANS={
 A:{name:'A · As asked: round tables of 4 everywhere',make(){const t=[...BLK.front,...BLK.back].flatMap(b=>round4(b));return{round:t,long:[],chairs:[],seats:t.length*4,tables:t.length}}},
 B:{name:'B · Round 4 in front + long tables behind',make(){const t=BLK.front.flatMap(b=>round4(b));const l=BLK.back.flatMap(longT);return{round:t,long:l,chairs:[],seats:t.length*4+l.length*12,tables:t.length}}},
 C:{name:'C · Round 4 in front + chair rows behind (chosen)',make(){const t=BLK.front.flatMap(b=>round4(b));const c=BLK.back.flatMap(rows);return{round:t,long:[],chairs:c,seats:t.length*4+c.length,tables:t.length}}},
};
const SEATS={};for(const k in PLANS)SEATS[k]=PLANS[k].make();
let plan='C';
/* ---------- TEXT HELPERS ---------- */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- KPIs ---------- */
function kpis(){const s=SEATS[plan];document.getElementById('kpis').innerHTML=[['200 × 200',`ft ground (${(G*G).toLocaleString('en-IN')} sq ft)`],[`${s.seats.toLocaleString('en-IN')}`,`seats in plan ${plan}`],[`${STALLS.length}`,'company stalls, 8 × 10 ft'],['3 + 10','food rows + live counters']].map(k=>`<div class="kpi"><b>${esc(k[0])}</b><span>${esc(k[1])}</span></div>`).join('')}
/* ---------- CAPACITY ---------- */
function capacity(){
 const need=375*81; // 9 ft grid per table
 const area=[...BLK.front,...BLK.back].reduce((a,b)=>a+(b[2]-b[0])*(b[3]-b[1]),0);
 document.getElementById('capacity').innerHTML=`
 <div class="verdict"><b>1,500 people at round tables of 4 still will not fit.</b> 375 tables need about ${need.toLocaleString('en-IN')} sq ft (each table with chairs and a waiter gap takes a 9 × 9 ft square). The whole ground is ${(G*G).toLocaleString('en-IN')} sq ft, and the stage, kitchen, food court, ${STALLS.length} stalls, toilets, kids zone, games and flag dais take more than half of it. The seating blocks cover about ${Math.round(area/100)*100} sq ft.</div>
 <table class="cap-table">
 <tr><th>Seating plan</th><th style="text-align:right">Seats</th></tr>
 <tr><td>A · Round tables of 4 everywhere (${SEATS.A.tables} tables)</td><td class="n bad">${SEATS.A.seats}</td></tr>
 <tr><td>B · ${SEATS.B.tables} round tables of 4 near the stage, long banquet tables (12 seats each) behind.</td><td class="n">${SEATS.B.seats}</td></tr>
 <tr><td><b>C · chosen.</b> ${SEATS.C.tables} round tables of 4 near the stage, chairs in rows behind.</td><td class="n ok">${SEATS.C.seats}</td></tr>
 </table>
 <h3 style="margin-top:18px">Why plan C works</h3>
 <ul>
 <li>At an all-day reunion not everyone sits at once. People walk to the stalls, games, food and the kids zone. Seats for about two thirds is the usual rule, and plan C gives ${SEATS.C.seats.toLocaleString('en-IN')}.</li>
 <li>The round tables of 4 in the front blocks are for elders, guests of honour and families with small children.</li>
 <li>Lunch runs in two waves (12:30 and 2:00) so the food rows and the seats are never full at the same time.</li>
 </ul>`}
/* ---------- STALL CODES ---------- */
function stallCodes(){
 const grp=[['Row A · against the south wall, west of the gate (faces north)',s=>s[0][0]==='A'&&s[1]<GATE[0]],['Row A · against the south wall, east of the gate (faces north)',s=>s[0][0]==='A'&&s[1]>GATE[1]],['Row B · inner row, west of the gate (faces south, across the 8 ft walkway)',s=>s[0][0]==='B'&&s[1]<GATE[0]],['Row B · inner row, east of the gate (faces south)',s=>s[0][0]==='B'&&s[1]>GATE[1]]];
 document.getElementById('stallcodes').innerHTML=`<p class="note" style="margin-top:0">${STALLS.length} stalls, all on the south side. Each is 8 ft wide at the front and 10 ft deep (8 × 10 ft, as in the sponsor form). Codes run west to east. First aid and the help desk are not stalls.</p>`+grp.map(([t,f])=>{const l=STALLS.filter(f);return `<h3 style="font-size:16px;margin:12px 0 6px">${esc(t)}</h3><div class="codes">${l.map(s=>`<span>${esc(s[0])}</span>`).join('')}</div>`}).join('')}
/* ---------- SPECS ---------- */
const SPECS=[
['Stage',['Deck 48 ft wide × 28 ft deep, 4 ft high, plywood on steel frames, black skirting, carpet.','Orchestra riser at the back: 30 × 9 ft, 1 ft higher than the deck.','Open on three sides (front, north, south). Steps at both front corners.','Roof: ground-support box truss 68 × 34 ft, roof sheet at 30 ft. Line-array speakers hang from the front truss.','Backstage strip 10 ft deep behind the LED, at deck height, for artists waiting and LED service.']],
['Red carpet: green room → stage',['Artists and guests sit in the green room in the AVD building (south-east corner).','A red carpet runs from the AVD door, north along the east fence inside a 10 ft lane, to the backstage ramp (1:8, 32 ft long) and up onto the back of the stage.','The lane is roped off from the guests. Two volunteers stand at the AVD door and at the ramp.','Lights along the carpet for the evening.']],
['LED wall (main)',['Size 12 m wide × 5 m high (39.4 × 16.4 ft) = 24 × 10 cabinets of 500 × 500 mm, about 646 sq ft.','Outdoor P3.9 (or P4.8), at least 4,500 nits so it reads in noon sun. IP65.','Bottom edge 8 ft above the ground, top edge about 24.4 ft.','2 repeat screens (3 × 2 m) hang mid-hall from the hangar at 14 ft, facing the back rows.','Two side screens 4 × 2.5 m on truss towers at the stage corners, showing the live camera.','Kolkata rental quotes are per sq ft per day: ask 3 vendors, and include processor, operator, generator and rigging.']],
['Seating canopy',['Main hall: aluminium clear-span tent ("German hangar") 40 m span × 34 m long (131 × 112 ft), no poles inside, open toward the stage.','Top skin: white translucent PVC. It stops dew at night and the noon sun, but lets soft daylight in.','Under it: dense pleated fabric ceiling in marigold, red, magenta, green and saffron stripes, with jhalar borders.','Roll-down cloth side walls (kanat) on the west for the evening chill.','Food court: second hangar about 12 m span × 37 m (41 × 120 ft) over the north food area.']],
['Seating (plan C)',['Front blocks: round tables 42 in (3.5 ft) with 4 chairs on a 9 × 9 ft grid. Cloths alternate maroon and marigold.','Back blocks: chairs in rows, 3 ft row pitch.','Cross aisle 12 ft wide runs from the entry pen straight north to the food court. Two side aisles 6 ft wide run toward the stage.','9 ft free strip in front of the stage for photographers and dancing.','Sound & light desk 10 × 10 ft in the middle of the back blocks.']],
['Food court (north side)',['Three main food rows side by side, facing the hall: Non-veg 1 · Veg (middle) · Non-veg 2. Each row is 28 ft long (3–4 tables with chafing dishes), served from behind.','A 4 ft staff aisle runs behind the three rows straight into the kitchen, so trays are refilled from the back and guests never meet the refill trolleys.','10 live counters (8 ft each) along the north wall, west to east: paan, ice cream, live pizza, fuchka ×2, snacks ×2, water & soft drinks, tea & coffee ×2. Tea & coffee sit nearest the kitchen for hot water.','A 5 ft staff-only refill path runs behind all the live counters along the north wall, from the kitchen to the west end.','Waiter pick-up counter at the kitchen west door. Waiters carry food to the tables all day; the programme never stops for lunch.','Hand-wash basins and plate return at the east end, next to the kitchen.']],
['Kitchen (north-east, behind the stage)',['32 × 60 ft, fully closed with tin/tarpaulin walls and a roof. No guests inside.','Three doors on the west side: refill path, buffet staff aisle, waiter pick-up.','Cooking, washing, store, gas cylinder cage (outside the wall line), cold boxes.','Supplies come in before 7 AM through the main gate.']],
['Company stalls',[`${STALLS.length} stalls, each 8 ft front × 10 ft deep (octanorm frame, fascia board with the company name, 1 table with cloth, 4 chairs, 1 dustbin, 2 lights, 1 electric board with 2 sockets of 6 A and an MCB).`,'All on the south side, in two rows that face each other across an 8 ft walkway: Row A against the south wall (A1–A13), Row B on the inside (B1–B13).','Gaps in Row B let guests walk in from the hall. Codes run west to east; see the stall code list.']],
['Flag hoisting',['Dais 16 × 16 ft, 1.5 ft high, in the open (not under the canopy) south of the stage, so the flags fly in open sky.','3 poles: centre pole 30 ft, two side poles 24 ft. Steps on the west side, open lawn in front for people to stand.','Close to the green room, so guests walk a few steps from the AVD building.']],
['Kids, games, mothers',['North-west corner, far from the stage noise, in two separate fenced parts.','Toddlers (1–5 yrs): soft-play pen 20 × 20 ft with ball pool and baby slide, soft mats, balloon arch.','Kids (5–10 yrs): bouncy castle 18 × 20 ft and 4 trampolines with nets.','Nursing room 14 × 14 ft, closed, with a door, sofa, fan heater and changing table, next to the toddlers.','Games pitch 38 × 66 ft inside a 15 ft high net, with a goal post at each end (12 ft wide × 6.5 ft high) for 5-a-side football; box cricket in the same box.']],
['Toilets (south-west)',['Ladies: 12 bio-toilets + 1 wheelchair unit, in the south-west corner, screened, with 2 hand-wash stations and a female attendant.','Gents: 10 urinals and 5 latrines along the west fence just north of the ladies block, screened, entrance facing east.']],
['Electrical (part of the pandal contract)',['All wiring by a Govt. licensed electrical contractor, inside the pandal contract. The contractor signs the CESC Test Form.','Main power: CESC temporary supply, about 100 kW. Meter and main board in a locked box outside the south wall, east of R6.','Boards: 1 per company stall (2 × 6 A sockets, light, MCB); 6 A boards at the 10 live counters and 3 per food row for hot cases; 2 × 16 A boards in the kitchen; 6 A boards at R1–R6, help desk, first aid and QR gate; 16 A board in the kids zone.','Stage: sound board 32 A on its own clean line, lights board 63 A three-phase, LED boards from the LED vendor, 2 × 16 A boards on stage for instruments and mics. Stage power comes from the vendors\' 2 silent generators.','New copper cable only (7/20 main line, 3/20 other wiring), connectors at joints, earth wire at every board, boards away from cloth.','Backup: 125 kVA silent generator with a changeover switch at the main board, operator on duty all day; test on 9 Jan by switching CESC off.']],
['Dustbins and wash basins',['1 small dustbin (20 L) in each company stall and registration stall.','24 pairs of 120 L wheelie bins, green for wet and blue for dry: food court 8, hall aisles 6, stall walkway 3, entry and outside the gate 2, kids 2, games 1, toilets 2.','Behind the kitchen: 2 × 240 L bins and 1 × 1,100 L bin.','18 movable wash basins with foot pedal, own water tank, soap, tissue and a bucket under: food court 10 (4 at the west end, 3 in each gap between the food rows), ladies toilets 2, gents toilets 2, kitchen 2, kids zone 1, first aid 1.','The cleaning team empties the big bins every 2 hours and refills basin water and soap.']],
['Campus road, gates, security',['The 12 ft campus road runs along the south wall, from the East Gate (Jessore Road side, about 300 m east of the ground) to the West Gate (back gate, about 200 m west of the ground).','Flags on poles every 25 ft on both sides of the road, all the way; a welcome arch at both gates.','Whole ground fenced with 8 ft cloth or tin fence. Only the south gate opens to guests.','Entry pen inside the gate, 28 × 26 ft, with 4 QR lanes, 1 wheelchair/VIP lane, 4 bouncers and 2 guards.','Outside the gate, 3 registration stalls on each side (R1–R6, 10 × 12 ft). R1 and R6 also hand out driver lunch and dinner packets against a token.','First aid and the help desk sit just inside, right of the gate. Ambulance waits on the road by the gate.','Power: 2 silent generators (125 kVA) outside the east fence.']],
];
function specs(){document.getElementById('specs').innerHTML=SPECS.map(s=>`<div class="card"><h3>${esc(s[0])}</h3><ul>${s[1].map(l=>`<li>${esc(l)}</li>`).join('')}</ul></div>`).join('')}
const LANY=[['#a8321e','Delegate (maroon)'],['#f2c12e','Delegate\'s guest (yellow)'],['#2c6fd1','Stall staff (blue)'],['#2f9e5b','Organiser / volunteer (green)'],['#f4f4f4','Media (white)'],['#7d7d7d','Vendor crew (grey)']];
const UNI=[['#111','Bouncers: black T-shirt "SECURITY", black trousers'],['#1f3a68','Guards: navy uniform and cap'],['#f5ead2','Serving women: cream saree with red border (laal paar)'],['#fff','Cooks: white chef coat and cap'],['#7a1f12','Waiters: white shirt, maroon waistcoat'],['#e8a317','Volunteers: marigold T-shirt with logo']];
const chips=(id,a)=>document.getElementById(id).innerHTML=a.map(c=>`<span class="chip"><i style="background:${c[0]};border:1px solid #0003"></i>${esc(c[1])}</span>`).join('');
/* ---------- 2D PLAN (SVG) ---------- */
function plan2d(){
 const s=4,m=70,W=G*s+m*2+70,H=G*s+m*2+90;const X=x=>m+x*s,Y=y=>m+(G-y)*s;
 const R=(x0,y0,x1,y1,f,st='#0004',extra='')=>`<rect x="${X(x0)}" y="${Y(y1)}" width="${(x1-x0)*s}" height="${(y1-y0)*s}" fill="${f}" stroke="${st}" ${extra}/>`;
 const T=(x,y,t,sz=11,w=600,fill='#1d1410',anchor='middle')=>`<text x="${X(x)}" y="${Y(y)}" font-size="${sz}" font-weight="${w}" fill="${fill}" text-anchor="${anchor}" font-family="Manrope,sans-serif" style="paint-order:stroke;stroke:#fffc;stroke-width:3px">${esc(t)}</text>`;
 let o=`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
 o+=`<rect x="0" y="${Y(0)}" width="${W}" height="${H-Y(0)}" fill="#d8d3c6"/>`+R(-20,ROAD.y0,G+20,ROAD.y1,'#9c978c','none');
 o+=T(G/2,-22,'Campus road 12 ft (flags both sides)',12,700,'#fff').replace('stroke:#fffc','stroke:#0006');
 o+=T(G+4,-32,'→ East Gate ≈ 300 m (Jessore Road)',12,800,'#a8321e','end')+T(-4,-32,'← West Gate (back gate) ≈ 200 m',12,800,'#a8321e','start');
 o+=R(0,0,G,G,'#cfe3b6','#6b4c2f','stroke-width="3"');
 o+=R(HANGAR.x0,HANGAR.y0,HANGAR.x1,HANGAR.y1,'#f7d88a55','#c47b00','stroke-dasharray="8 5" stroke-width="2"')+R(FOODTENT.x0,FOODTENT.y0,FOODTENT.x1,FOODTENT.y1,'#f3b07a44','#c47b00','stroke-dasharray="8 5" stroke-width="2"');
 const sp=SEATS[plan];
 sp.round.forEach(([x,y])=>o+=`<circle cx="${X(x)}" cy="${Y(y)}" r="${1.75*s}" fill="#a8321e"/><circle cx="${X(x)}" cy="${Y(y)}" r="${3.5*s}" fill="none" stroke="#a8321e55"/>`);
 sp.long.forEach(([x,y,l])=>o+=R(x,y-1.25,x+l,y+1.25,'#e8a317','#8a5a00'));
 sp.chairs.forEach(([x,y])=>o+=`<rect x="${X(x)-2}" y="${Y(y)-2}" width="4" height="4" fill="#6e2012"/>`);
 o+=R(...REFILL,'#d9cdb4','#8a6b4e','stroke-dasharray="3 2"')+R(...BAISLE,'#e6dcc6','#8a6b4e','stroke-dasharray="3 2"');
 Z.forEach(z=>{if(z[0]==='lane')return;o+=R(z[2],z[3],z[4],z[5],z[7],'#0005');});
 // red carpet
 o+=R(193,9,197,68,'#c1121f','none')+R(193,68,197,100,'#c1121f','none','opacity=".85"');
 o+=`<rect x="${X(200)-3}" y="${Y(18)}" width="6" height="${10*s}" fill="#4a2a18"/>`;
 STALLS.forEach(st=>o+=R(st[1],st[2],st[3],st[4],'#fff','#a8321e')+T((st[1]+st[3])/2,(st[2]+st[4])/2-1.5,st[0],10,800,'#a8321e'));
 REG.forEach(r=>o+=R(r[1],r[2],r[3],r[4],'#ffe7a8','#8a5a00')+T((r[1]+r[3])/2,(r[2]+r[4])/2-1.5,r[0],10,700));
 CTR.forEach(c=>o+=R(c[1],c[2],c[3],c[4],C.food,'#7a3a00'));
 BUFFET.forEach(b=>o+=R(b[1],b[2],b[3],b[4],C[b[5]],'#3a1a00')+T((b[1]+b[3])/2,b[2]-4.5,b[0],11,800,C[b[5]]));
 o+=R(3,72,41,138,'none','#1f6b33','stroke-width="2" stroke-dasharray="4 3"');
 o+=`<line x1="${X(16)}" y1="${Y(73)}" x2="${X(28)}" y2="${Y(73)}" stroke="#fff" stroke-width="4"/><line x1="${X(16)}" y1="${Y(137)}" x2="${X(28)}" y2="${Y(137)}" stroke="#fff" stroke-width="4"/>`;
 o+=R(2,176,22,198,'#ffb3d6')+R(2,164,22,174,'#ffd1e6')+R(27,176,45,198,'#ff8a65')+R(27,148,45,172,'#ffd166');
 o+=`<line x1="${X(25)}" y1="${Y(146)}" x2="${X(25)}" y2="${Y(200)}" stroke="#c2185b" stroke-width="3"/>`;
 o+=`<line x1="${X(191)}" y1="${Y(LED.y0)}" x2="${X(191)}" y2="${Y(LED.y1)}" stroke="#ff3d00" stroke-width="5"/>`;
 [[170,50],[174,50],[178,50]].forEach(p=>o+=`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3" fill="#333"/>`);
 o+=R(...METER,'#6b7178','#333')+T(173,-11,'CESC meter',9,700)+R(...BACKUP,'#1f4e79','#000')+T(210,181,'Backup gen',9,700,'#1f4e79');
 BINS.forEach(([x,y])=>o+=`<circle cx="${X(x-.9)}" cy="${Y(y)}" r="2.6" fill="#2e8b57"/><circle cx="${X(x+.9)}" cy="${Y(y)}" r="2.6" fill="#1e6fd9"/>`);
 BASINS.forEach(([x,y])=>o+=`<rect x="${X(x)-2.5}" y="${Y(y)-2.5}" width="5" height="5" fill="#38bdf8" stroke="#0369a1"/>`);
 // gate
 o+=`<line x1="${X(GATE[0])}" y1="${Y(0)}" x2="${X(GATE[1])}" y2="${Y(0)}" stroke="#cfe3b6" stroke-width="6"/>`+T(120,-6,'GATE 20 ft',11,800,'#a8321e');
 // AVD
 o+=`<rect x="${X(202)}" y="${Y(40)}" width="${(30)*s}" height="${46*s}" fill="#e2d3bd" stroke="#6b4c2f"/>`+T(217,22,'AVD bldg',11,700)+T(217,16,'green room',10,600);
 const L=[['Ladies toilets',14,13],['Gents',8,49],['Entry pen',120,15],['QR check',120,9],['First aid',141,5],['Help',151,5],['Photo wall',26,50],['Red carpet',195,40,9],['STAGE',176,102,14],['48 × 28',176,95,11],['LED 12 × 5 m',186,128,10],['FOH',91,99,10],['KITCHEN',184,172,13],['32 × 60',184,165,11],['Pick-up',164.5,139,9],['Wash',156,190.5,9],['TODDLERS 1–5',12,190,10],['Soft play',12,185,9],['Baby slide',12,168,9],['KIDS 5–10',36,190,10],['Bouncy castle',36,185,9],['Trampolines',36,160,9],['Nursing',7,152,9],['GAMES PITCH',22,106,12],['goal posts both ends',22,100,10],['Goal',22,77,9],['Goal',22,131,9],['FLAG DAIS',174,42,10],['Refill path (staff)',58,197.5,8,'start'],['Buffet staff aisle',60,171,8,'start'],['MAIN HANGAR 40 m span',104,148,11],['Cross aisle 12 ft',120,95,10],['Row A',25,5,9],['Row B',25,23,9],['8 ft walkway',70,14,9],['Food hangar 12 m',150,180,10]];
 L.forEach(l=>o+=T(l[1],l[2],l[0],l[3]||11,700,'#1d1410',l[4]||'middle'));
 CTR.forEach(c=>o+=`<text transform="translate(${X((c[1]+c[3])/2)+3},${Y(187)}) rotate(-90)" text-anchor="end" font-size="9" font-family="Manrope" fill="#1d1410" font-weight="700" style="paint-order:stroke;stroke:#fffc;stroke-width:3px">${esc(c[0])}</text>`);
 const dim=(x0,y0,x1,y1,t,off)=>{const v=x0===x1;const a=v?`M${X(x0)+off} ${Y(y0)} V${Y(y1)}`:`M${X(x0)} ${Y(y0)+off} H${X(x1)}`;return `<path d="${a}" stroke="#333" fill="none" marker-start="url(#ar)" marker-end="url(#ar)"/>`+`<text x="${v?X(x0)+off+(off>0?6:-6):(X(x0)+X(x1))/2}" y="${v?(Y(y0)+Y(y1))/2:Y(y0)+off-5}" font-size="12" font-weight="700" text-anchor="${v?(off>0?'start':'end'):'middle'}" font-family="Manrope">${esc(t)}</text>`};
 o+=`<defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 2 L5 5 L0 8" fill="none" stroke="#333"/></marker></defs>`;
 o+=dim(0,G,G,G,'200 ft',-34)+dim(G,0,G,G,'200 ft',58)+dim(130,0,200,0,'70 ft',96);
 o+=`<g transform="translate(${W-36},${44})"><circle r="20" fill="#fff" stroke="#333"/><path d="M0 -16 L6 6 L0 2 L-6 6Z" fill="#a8321e"/><text y="-24" text-anchor="middle" font-size="13" font-weight="800" font-family="Manrope">N</text></g>`;
 o+=T(-6,100,'W  (old hostel fence)',11,700,'#333','end').replace('<text','<text transform="rotate(-90 '+X(-6)+' '+Y(100)+')"');
 o+=T(100,G+3,'N wall (LIG flats behind)',11,700,'#333');
 o+='</svg>';
 document.getElementById('plan2d').innerHTML=o;
 const LG=[[C.stage,'Stage and backstage'],['#2e8b57','Big bin pair (green wet, blue dry)'],['#38bdf8','Movable wash basin'],['#6b7178','CESC meter + main board'],['#1f4e79','Backup generator 125 kVA'],['#ff3d00','LED wall'],['#c1121f','Red carpet (green room → stage)'],['#a8321e','Round table of 4'],['#6e2012','Chairs in rows'],[C.nveg,'Non-veg food row'],[C.veg,'Veg food row'],[C.food,'Live counter'],['#d9cdb4','Staff refill path'],[C.kitchen,'Kitchen'],['#fff','Company stall (A/B codes)'],['#ffe7a8','Registration stall (outside)'],['#f1e6cf','Flag hoisting dais'],[C.lady,'Ladies toilets'],[C.toilet,'Gents toilets'],['#5fb36b','Games pitch'],['#ffb3d6','Toddlers 1–5'],['#ff8a65','Kids 5–10'],['#f7d88a','Canopy (dashed line)']];
 document.getElementById('legend').innerHTML=LG.map(l=>`<span><i style="background:${l[0]}"></i>${esc(l[1])}</span>`).join('');
}

function section2d(){
 const W=1200,H=420,ml=40,mr=30,gy=360,sx=(W-ml-mr)/162,sy=sx*1.2;const X=x=>ml+(x-42)*sx,Yh=h=>gy-h*sy;
 const T=(x,h,t,a='middle',sz=13,fill='#1d1410',w=700)=>`<text x="${X(x)}" y="${Yh(h)}" font-size="${sz}" font-weight="${w}" text-anchor="${a}" fill="${fill}" font-family="Manrope,sans-serif" style="paint-order:stroke;stroke:#fff;stroke-width:3px">${esc(t)}</text>`;
 let o=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;min-width:680px;height:auto;background:#f4f8fb;border-radius:10px">`;
 o+=`<rect x="0" y="${gy}" width="${W}" height="${H-gy}" fill="#9cc47a"/>`;
 o+=`<path d="M${X(48)} ${Yh(0)} V${Yh(36)} H${X(160)} V${Yh(0)}" fill="#f7d88a33" stroke="#c47b00" stroke-dasharray="6 4"/>`+T(104,37.5,'Hangar ridge 36 ft (fabric ceiling under it)',undefined,12,'#8a5a00');
 o+=`<rect x="${X(162)}" y="${Yh(4)}" width="${28*sx}" height="${4*sy}" fill="#5a2416"/>`+`<rect x="${X(160)}" y="${Yh(30.6)}" width="${34*sx}" height="${.6*sy}" fill="#333"/><rect x="${X(160)}" y="${Yh(30)}" width="3" height="${30*sy}" fill="#999"/><rect x="${X(194)}" y="${Yh(30)}" width="3" height="${30*sy}" fill="#999"/>`;
 o+=`<rect x="${X(190)}" y="${Yh(24.4)}" width="8" height="${16.4*sy}" fill="#ff3d00"/>`+T(188,16,'LED 8–24.4 ft','end',12,'#c0392b');
 o+=T(176,1.2,'Stage deck 4 ft',undefined,12,'#fff').replace('stroke:#fff','stroke:#5a2416')+T(177,31.8,'Stage roof 30 ft',undefined,12);
 o+=`<rect x="${X(104)}" y="${Yh(20.5)}" width="6" height="${6.6*sy}" fill="#ff3d00"/>`+T(106,22,'Repeat screen 14–20.5 ft','start',12,'#c0392b');
 const man=(x,h,c='#333')=>`<rect x="${X(x)-4}" y="${Yh(h)}" width="8" height="${h*sy-10}" rx="3" fill="${c}"/><circle cx="${X(x)}" cy="${Yh(h)+5}" r="6" fill="${c}"/>`;
 o+=man(55,4.3,'#6e2012')+T(55,-2.2,'Back row, seated',undefined,12)+man(64,6.0,'#777')+T(64,7.2,'Person standing',undefined,11,'#555',600)+man(150,4.3,'#6e2012')+T(150,-2.2,'Front row',undefined,12);
 const L=(x1,h1,x2,h2,c,d='')=>`<line x1="${X(x1)}" y1="${Yh(h1)}" x2="${X(x2)}" y2="${Yh(h2)}" stroke="${c}" stroke-width="2" ${d}/>`;
 o+=L(150,3.9,190,8,'#2f7d3a')+L(150,3.9,190,24.4,'#2f7d3a');
 o+=L(55,3.9,190,24.4,'#c0392b','stroke-dasharray="6 4"')+L(55,3.9,104,14,'#2f7d3a')+L(55,3.9,104,20.5,'#2f7d3a');
 o+=T(125,10.5,'Main LED from the back row: a standing person can hide it',undefined,12,'#c0392b');
 o+=T(80,15.5,'…but the repeat screen stays clear',undefined,12,'#2f7d3a');
 o+=T(170,-2.2,'Front rows see the whole LED',undefined,12,'#2f7d3a');
 for(let x=50;x<=200;x+=25)o+=`<text x="${X(x)}" y="${H-8}" font-size="11" text-anchor="middle" font-family="Manrope" fill="#333">${x} ft</text>`;
 o+='</svg>';document.getElementById('section2d').innerHTML=o}
/* ---------- VIEWS ---------- */
const VIEWS=[
['bird','Bird\'s eye from the south-west','The whole 200 × 200 ft ground: gate at the bottom, stage on the right (east), kitchen behind it, kids and games on the left (west).',[-75,-95,160],[105,105,0]],
['top','Top plan','Straight down, north at the top. Same layout as the 2D plan.',[100,99.5,345],[100,100,0]],
['campus','Campus road and both gates','The 12 ft campus road with flags on both sides, from the West Gate (back gate, about 200 m) to the East Gate on the Jessore Road side (about 300 m).',[264,-980,380],[264,-20,0],{far:true}],
['egate','East Gate (Jessore Road side)','Welcome arch at the East Gate. From here the flag-lined road leads about 300 m west to the ground.',[ROAD.east+40,-95,30],[ROAD.east-60,-20,10],{far:true}],
['road','Road outside the gate','Flags on both sides of the road. Three registration stalls each side of the gate; R1 and R6 hand out driver food packets for tokens.',[120,-85,26],[120,0,6]],
['pen','Entry pen and QR check','Guests show the QR pass, bouncers check the lanyard colour, then walk into the cross aisle.',[120,-12,14],[120,30,4]],
['stalls','Company stalls (Row A and Row B)','Two rows of 8 × 10 ft stalls facing each other across an 8 ft walkway. Codes A1–A13 and B1–B13.',[20,8,24],[92,15,2],{canopy:false}],
['stall','Inside a company stall','Each stall has 1 table with cloth, 4 chairs, 1 dustbin and 1 electric board on the back wall.',[52,19.5,5.4],[52,2,3],{canopy:false}],
['flag','Flag hoisting dais','Open sky, south of the stage and close to the green room. Three poles, steps on the west, lawn in front.',[150,8,34],[174,46,10],{canopy:false}],
['carpet','Red carpet: green room to stage','From the AVD building door, a red carpet runs north along the east fence and up the ramp to the back of the stage.',[178,-14,26],[196,60,4],{canopy:false}],
['walk','Walking in from the gate','Eye level, 5.5 ft. Stalls on the left, first aid and help desk on the right, stage ahead on the right.',[120,30,5.5],[160,105,10]],
['foh','Stage from the sound desk','What the middle rows see: full LED, stage, side screens.',[80,100,7],[180,100,14]],
['last','From the last row','Seated eye level 3.9 ft. If someone stands, the repeat screens hung mid-hall (14 ft up) still show the stage.',[54,100,3.9],[190,100,14]],
['under','Under the canopy','Pleated colour fabric under a white top skin: soft light by day, no dew at night. No poles inside the hall.',[106,32,5.5],[106,155,13]],
['food','Food court: Non-veg · Veg · Non-veg','Three main food rows facing the hall, live counters along the north wall. Staff refill everything from behind.',[106,136,30],[106,184,2],{canopy:false}],
['refill','Refill paths behind the counters','Canopy hidden. A staff aisle behind the 3 food rows and a refill path behind the live counters both run straight into the kitchen.',[60,150,40],[130,186,0],{canopy:false}],
['kitchen','Kitchen and waiter pick-up','Closed kitchen behind the stage (canopy hidden here). Waiters collect plates at the pick-up counter.',[130,125,50],[178,168,2],{canopy:false}],
['kids','Kids zone in two parts','Left: toddlers 1–5 yrs (soft play, baby slide) with the nursing room. Right: kids 5–10 yrs (bouncy castle, trampolines).',[-34,128,44],[22,176,0]],
['power','Power: generators and meter','Behind the kitchen: 2 silent generators for the stage and a 125 kVA backup generator. The CESC meter and main board stand outside the south wall.',[236,140,40],[206,168,2],{canopy:false}],
['games','Games pitch with goal posts','Netted box for 5-a-side football and box cricket, with a goal post at each end.',[-36,64,40],[22,106,0]],
['toilets','Toilets (south-west)','Ladies block in the corner, gents block just north along the west fence, doors facing different ways.',[48,-4,34],[10,30,0],{canopy:false}],
['night','Night view','Evening: warm lights under the canopy, LED and stage lights on, side curtains down on the west.',[-45,-45,100],[115,115,0],{night:true}],
];
/* ---------- 3D ---------- */
const host=document.getElementById('v3d');
const ui={canopy:true,night:false};let renderer,scene,camera,controls,labels=[],canopy,night=false,seatGroup,lights={},anim=null;
const P=(x,y,h=0)=>new THREE.Vector3(x-100,h,-(y-100));
function mat(c,o={}){const m=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o));m.color.convertSRGBToLinear();return m}
function box(x0,y0,x1,y1,h0,h1,m,parent=scene){const g=new THREE.BoxGeometry(Math.abs(x1-x0),h1-h0,Math.abs(y1-y0));const me=new THREE.Mesh(g,m);me.position.copy(P((x0+x1)/2,(y0+y1)/2,(h0+h1)/2));me.castShadow=true;me.receiveShadow=true;parent.add(me);return me}
function label(t,x,y,h,sz=1,bg='#fff8ecee'){const c=document.createElement('canvas');const ctx=c.getContext('2d');const f=44;ctx.font=`700 ${f}px Manrope, sans-serif`;const w=Math.ceil(ctx.measureText(t).width)+36;c.width=w;c.height=f+30;ctx.font=`700 ${f}px Manrope, sans-serif`;ctx.fillStyle=bg;const r=18;ctx.beginPath();ctx.moveTo(r,0);ctx.arcTo(w,0,w,c.height,r);ctx.arcTo(w,c.height,0,c.height,r);ctx.arcTo(0,c.height,0,0,r);ctx.arcTo(0,0,w,0,r);ctx.fill();ctx.fillStyle='#2a160c';ctx.textBaseline='middle';ctx.fillText(t,18,c.height/2+2);const tx=new THREE.CanvasTexture(c);tx.anisotropy=4;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthTest:false,transparent:true}));const k=0.085*sz;s.scale.set(w*k,c.height*k,1);s.userData.b=[w*k,c.height*k];s.position.copy(P(x,y,h));s.renderOrder=999;scene.add(s);labels.push(s);return s}
function texCanvas(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
function init(){
 renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputEncoding=THREE.sRGBEncoding;
 host.appendChild(renderer.domElement);document.getElementById('loading').remove();
 scene=new THREE.Scene();scene.background=new THREE.Color('#bcdcf2');scene.fog=new THREE.Fog('#bcdcf2',450,950);
 camera=new THREE.PerspectiveCamera(48,1,1,5000);
 controls=new THREE.OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.maxPolarAngle=Math.PI*0.6;controls.minDistance=8;controls.maxDistance=1500;
 lights.hemi=new THREE.HemisphereLight('#fff6e6','#4d6b33',.75);scene.add(lights.hemi);
 lights.sun=new THREE.DirectionalLight('#fff1d6',1.05);lights.sun.position.set(-140,260,120);lights.sun.castShadow=true;lights.sun.shadow.mapSize.set(2048,2048);const sc=lights.sun.shadow.camera;sc.left=-180;sc.right=180;sc.top=180;sc.bottom=-180;sc.far=700;scene.add(lights.sun);
 // ground + surroundings
 const grassT=texCanvas(512,512,(c,w,h)=>{c.fillStyle='#78a854';c.fillRect(0,0,w,h);let s=7;for(let i=0;i<5000;i++){s=s*16807%2147483647;const x=s%w;s=s*16807%2147483647;const y=s%h;c.fillStyle=i%3?'#6c9a49':'#8bb862';c.fillRect(x,y,2,3)}});grassT.wrapS=grassT.wrapT=THREE.RepeatWrapping;grassT.repeat.set(8,8);
 const gr=new THREE.Mesh(new THREE.PlaneGeometry(G,G),mat('#ffffff',{map:grassT}));gr.rotation.x=-Math.PI/2;gr.position.copy(P(100,100,0.02));gr.receiveShadow=true;scene.add(gr);
 const out=new THREE.Mesh(new THREE.PlaneGeometry(4400,2400),mat('#5f7f43'));out.rotation.x=-Math.PI/2;out.position.copy(P(260,0,-0.2));out.receiveShadow=true;scene.add(out);
 // campus road (12 ft) from West Gate to East Gate
 box(ROAD.west,ROAD.y0,ROAD.east,ROAD.y1,-0.1,0.06,mat('#7d7a74'));
 box(ROAD.west,ROAD.y0-0.4,ROAD.east,ROAD.y0,-0.1,0.3,mat('#cfc8b8'));box(ROAD.west,ROAD.y1,ROAD.east,ROAD.y1+0.4,-0.1,0.3,mat('#cfc8b8'));
 box(-12,-14,G+12,0,-0.1,0.04,mat('#9c9a8d'));// verge in front of the wall
 label('Campus road 12 ft',40,-20,6,1.1,'#ffffffcc');
 // flags on poles every 25 ft on both sides of the road
 {const xs=[];for(let x=ROAD.west+10;x<ROAD.east-10;x+=25){if(x>GATE[0]-8&&x<GATE[1]+8)continue;xs.push(x)}
  const pts=[];xs.forEach(x=>{pts.push([x,ROAD.y0-2]);pts.push([x,ROAD.y1+2])});
  const poleG=new THREE.CylinderGeometry(.18,.22,14,6),flagG=new THREE.PlaneGeometry(3.6,2.4);
  const poles=new THREE.InstancedMesh(poleG,mat('#e9e4da',{metalness:.3}),pts.length);
  const fm=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.9});const flags=new THREE.InstancedMesh(flagG,fm,pts.length);
  const fc=['#a8321e','#e8a317','#fbf6ec','#c1272d','#f77f00','#2f9e5b'];const col=new THREE.Color();const d=new THREE.Object3D();
  pts.forEach(([x,y],i)=>{d.position.copy(P(x,y,7));d.rotation.set(0,0,0);d.updateMatrix();poles.setMatrixAt(i,d.matrix);d.position.copy(P(x+1.9,y,12.6));d.rotation.set(0,0,0.06*Math.sin(i));d.updateMatrix();flags.setMatrixAt(i,d.matrix);col.set(fc[i%fc.length]).convertSRGBToLinear();flags.setColorAt(i,col)});
  flags.instanceColor.needsUpdate=true;scene.add(poles,flags);
  // bunting strings over the road every 100 ft
  const bunt=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:false});
  for(let x=ROAD.west+60;x<ROAD.east-40;x+=100){if(x>-30&&x<G+30)continue;for(let k=0;k<8;k++){const t=new THREE.Mesh(new THREE.ConeGeometry(.7,1.4,3),mat(fc[k%fc.length]));t.rotation.x=Math.PI;t.position.copy(P(x,ROAD.y0-1+k*(ROAD.y1-ROAD.y0+2)/7,12.5-Math.sin(k/7*Math.PI)*1.2));scene.add(t)}box(x-.05,ROAD.y0-2,x+.05,ROAD.y1+2,13,13.1,mat('#ddd'))}
 }
 // gates at both ends of the campus road
 const gtex=new THREE.TextureLoader().load(GATETOP);gtex.encoding=THREE.sRGBEncoding;
 const arch=(x,name,sub)=>{box(x-1.5,ROAD.y0-4,x+1.5,ROAD.y0-1,0,20,mat(C.brick));box(x-1.5,ROAD.y1+1,x+1.5,ROAD.y1+4,0,20,mat(C.brick));
  const g=box(x-1,ROAD.y0-4,x+1,ROAD.y1+4,20,26,[mat('#fff',{map:gtex}),mat('#fff',{map:gtex}),mat(C.brick),mat(C.brick),mat(C.brick),mat(C.brick)]);
  for(let k=0;k<10;k++){const b=new THREE.Mesh(new THREE.SphereGeometry(.9,8,6),mat(k%2?'#e8a317':'#c1272d'));b.position.copy(P(x,ROAD.y0-4+k*(ROAD.y1-ROAD.y0+8)/9,27));scene.add(b)}
  const l=label(name,x,(ROAD.y0+ROAD.y1)/2,44,1.8,'#ffd77af2');l.userData.far=true;const l2=label(sub,x,(ROAD.y0+ROAD.y1)/2,34,1.1);l2.userData.far=true};
 arch(ROAD.east,'EAST GATE','Jessore Road side · ≈ 300 m to the ground');arch(ROAD.west,'WEST GATE','back gate · ≈ 200 m to the ground');
 {const a=label('≈ 300 m to the East Gate →',(G+ROAD.east)/2,-20,22,1.4);a.userData.far=true;const b=label('← ≈ 200 m to the West Gate',ROAD.west/2,-20,22,1.4);b.userData.far=true}
 // trees east (jungle), west and along the campus road
 const treeG=new THREE.SphereGeometry(1,10,8),trunkG=new THREE.CylinderGeometry(.5,.7,1,6);const tm=mat('#3f7a33'),trm=mat('#5b3a22');let sd=11;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
 const tree=(x,y,r)=>{const t=new THREE.Mesh(trunkG,trm);t.scale.set(r*.25,r*1.2,r*.25);t.position.copy(P(x,y,r*.6));scene.add(t);const c=new THREE.Mesh(treeG,tm);c.scale.set(r,r*.85,r);c.position.copy(P(x,y,r*1.6));c.castShadow=true;scene.add(c)};
 for(let i=0;i<46;i++)tree(240+rnd()*50,48+rnd()*170,6+rnd()*6);
 for(let i=0;i<18;i++)tree(-14-rnd()*30,-8+rnd()*210,5+rnd()*6);
 for(let i=0;i<70;i++){const x=ROAD.west+rnd()*(ROAD.east-ROAD.west);if(x>-60&&x<300)continue;tree(x,(rnd()<.5?ROAD.y0-14-rnd()*40:ROAD.y1+14+rnd()*60),6+rnd()*6)}
 // LIG flats north
 for(let i=0;i<5;i++)box(-8+i*46,216,30+i*46,242,0,30,mat('#9a9792'));
 box(-50,40,-22,160,0,22,mat('#b9a98e'));label('Old hostel',-36,100,26,1);
 // AVD building (green room) with its door into the ground
 box(202,-6,234,40,0,24,mat('#e3d2b6'));box(202,-6,234,40,24,25.5,mat('#a8321e'));label('AVD building · green room',218,17,30,1.1);
 box(200,8,201,18,0,8,mat('#4a2a18'));
 // fence: 8 ft cloth fence
 const fm=mat('#efe4cf',{side:THREE.DoubleSide});
 box(0,-0.5,GATE[0],0.5,0,8,fm);box(GATE[1],-0.5,G,0.5,0,8,fm);box(-0.5,0,0.5,G,0,8,fm);box(199.5,68,200.5,G,0,8,fm);box(199.5,0,200.5,8,0,8,fm);box(199.5,18,200.5,68,0,8,fm);box(0,199.5,G,200.5,0,8,mat('#b25f43'));
 // main gate arch
 box(GATE[0]-3,-2,GATE[0],2,0,18,mat(C.brick));box(GATE[1],-2,GATE[1]+3,2,0,18,mat(C.brick));
 const gb=box(GATE[0]-3,-1,GATE[1]+3,1,18,24,[mat(C.brick),mat(C.brick),mat(C.brick),mat(C.brick),mat('#fff',{map:gtex}),mat(C.brick)]);
 // entry pen barricades + QR podiums + bouncers
 const rail=mat('#c9c9c9',{metalness:.5,roughness:.4});
 [[106,0,106.4,26],[133.6,0,134,26],[106,25.6,114,26],[126,25.6,134,26]].forEach(b=>box(...b,0,3.5,rail));
 for(let i=1;i<5;i++)box(109+i*4.6,2,109.3+i*4.6,18,0,3.2,rail);
 for(let i=0;i<5;i++){box(110+i*4.6,18,111.2+i*4.6,19.2,0,3.8,mat('#333'));}
 const person=(x,y,c,hh=5.8)=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(.9,1,hh*.72,8),mat(c));b.position.copy(P(x,y,hh*.36));b.castShadow=true;scene.add(b);const hd=new THREE.Mesh(new THREE.SphereGeometry(.55,10,8),mat('#8d5a3b'));hd.position.copy(P(x,y,hh*.85));scene.add(hd)};
 [[108,22],[132,22],[108,4],[132,4]].forEach(p=>person(p[0],p[1],'#111',6.2));[[120,-5],[113,-5]].forEach(p=>person(p[0],p[1],'#1f3a68'));
 // registration stalls outside (tents)
 const tentRoof=(x0,y0,x1,y1,h,c)=>{const g=new THREE.ConeGeometry(Math.hypot(x1-x0,y1-y0)/2*1.02,4,4,1);const m=new THREE.Mesh(g,mat(c));m.rotation.y=Math.PI/4;m.position.copy(P((x0+x1)/2,(y0+y1)/2,h+2));m.castShadow=true;scene.add(m)};
 REG.forEach(r=>{box(r[1]+.3,r[2]+.3,r[3]-.3,r[2]+3,0,3,mat('#fff'));[[r[1],r[2]],[r[3],r[2]],[r[1],r[4]],[r[3],r[4]]].forEach(p=>box(p[0]-.2,p[1]-.2,p[0]+.2,p[1]+.2,0,8,mat('#ddd')));tentRoof(r[1],r[2],r[3],r[4],8,r[0]==='R1'||r[0]==='R6'?C.mari:'#fff4d6');label(r[0]+(r[0]==='R1'||r[0]==='R6'?' + driver food':''),(r[1]+r[3])/2,r[2]-2,14,.7)});
 // zones
 Z.forEach(z=>{const[id,lb,x0,y0,x1,y1,h,c]=z;if(['tod','big','games','lane','stage','back','pen','flag'].includes(id))return;
  if(id==='ladies'||id==='gents'){box(x0,y0,x1,y1,0,.25,mat('#d8d2c4'));const sc=mat(c,{transparent:true,opacity:.35,side:THREE.DoubleSide});box(x1-.2,y0,x1,y1,0,7,sc);box(x0,y1-.2,x1,y1,0,7,sc);label(lb,(x0+x1)/2,(y0+y1)/2,12,.8);return}
  if(id==='kitchen'){box(x0,y0,x1,y1,0,h,mat('#9aa3a8',{transparent:true,opacity:.9}));box(x0-1,y0-1,x1+1,y1+1,h,h+1.2,mat('#7b8186'));[[168,192,198],[168,168,173],[168,146,154]].forEach(d=>box(d[0]-.3,d[1],d[0]+.3,d[2],0,7,mat('#4a2a18')));label('Kitchen (closed)',(x0+x1)/2,(y0+y1)/2,h+6,1.1);return}
  if(id==='aid'){const t=texCanvas(128,128,(c)=>{c.fillStyle='#fff';c.fillRect(0,0,128,128);c.fillStyle='#d62828';c.fillRect(48,18,32,92);c.fillRect(18,48,92,32)});box(x0,y0,x1,y1,0,h,[mat('#fff'),mat('#fff'),mat('#fff'),mat('#fff'),mat('#fff',{map:t}),mat('#fff',{map:t})]);label('First aid',(x0+x1)/2,(y0+y1)/2,h+5,.8);return}
  if(id==='nurse'){box(x0,y0,x1,y1,0,h,mat(c));label('Nursing room',(x0+x1)/2,(y0+y1)/2,h+5,.75);return}
  box(x0,y0,x1,y1,0,h,mat(c));label(lb,(x0+x1)/2,(y0+y1)/2,h+5,['foh','wash','pass'].includes(id)?.65:.8)});
 label('Entry pen · QR check',120,13,9,.85);label('Registration stalls R1–R6 (outside)',120,-30,12,.9);
 // toilets detail: rows of units
 for(let i=0;i<7;i++){box(1+i*3.8,1,4.4+i*3.8,5,0,8,mat(i===6?'#9b59b6':C.lady));if(i<6)box(1+i*3.8,15,4.4+i*3.8,19,0,8,mat(C.lady))}
 for(let i=0;i<10;i++)box(.6,31+i*3,3.4,33.6+i*3,0,6,mat('#5c9be0'));for(let i=0;i<5;i++)box(9,33+i*5,13,37+i*5,0,8,mat(C.toilet));
 // company stalls, Row A (faces north) and Row B (faces south)
 const stallM=mat('#ffffff'),fasc=mat(C.brick);const BR=['#1d4e89','#00838f','#6a1b9a','#2e7d32','#c62828','#ef6c00','#283593'];
 const tblM=mat('#f2c12e'),clothM=mat('#fff7e6'),chairM=mat('#8a2412'),boardM=mat('#3d4148'),binS=new THREE.CylinderGeometry(.55,.45,2,10),binM=mat('#5f6b73');
 STALLS.forEach((st,i)=>{const[n,x0,y0,x1,y1,face]=st;const back=face==='S'?[y0,y0+.4]:[y1-.4,y1],front=face==='S'?y1:y0;
  box(x0+.2,back[0],x1-.2,back[1],0,8,mat(BR[i%BR.length]));box(x0,y0,x0+.3,y1,0,8,stallM);box(x1-.3,y0,x1,y1,0,8,stallM);box(x0,y0,x1,y1,8,8.4,mat('#f2ede3'));
  box(x0,front-.2,x1,front+.2,7,8.8,fasc);const yb=face==='S'?y0:y1,dd=face==='S'?1:-1,at=t=>yb+dd*t,bx=(xa,ta,xb,tb,h0,h1,m)=>box(xa,Math.min(at(ta),at(tb)),xb,Math.max(at(ta),at(tb)),h0,h1,m);
  bx(x0+1.2,5.6,x1-1.2,8,0,2.6,tblM);bx(x0+1.1,5.5,x1-1.1,8.1,2.6,2.75,clothM);
  [[x0+2.3,4.2],[x1-2.3,4.2],[x0+1.4,1.5],[x1-1.4,1.5]].forEach(([cx,t])=>{bx(cx-.7,t-.7,cx+.7,t+.7,0,1.55,chairM);bx(cx-.7,t-.8,cx+.7,t-.6,1.55,3,chairM)});
  bx((x0+x1)/2-.7,.4,(x0+x1)/2+.7,.75,4,5.6,boardM);
  {const b=new THREE.Mesh(binS,binM);b.position.copy(P(x0+.9,at(9.1),1));scene.add(b)}
  label(n,(x0+x1)/2,(y0+y1)/2,11,.75,'#ffffffee')});
 box(30,10,106,18,0,.12,mat('#d9cfbd'));box(136,10,190,18,0,.12,mat('#d9cfbd'));
 label('Company stalls · Row A (A1–A13)',68,4,17,1);label('Row B (B1–B13)',68,24,17,.9);label('8 ft walkway',66,14,6,.6);
 // red carpet lane (green room → back of stage) + ramp
 box(190,0,200,68,0,.3,mat('#c9bfae'));box(190,0,190.3,68,0,3.5,rail);
 const carpet=mat('#c1121f',{roughness:1});box(193,9,197,52,0.3,0.42,carpet);box(200.2,10,206,16,0.02,0.14,carpet);
 const ramp=new THREE.Mesh(new THREE.BoxGeometry(6,0.5,32.5),mat('#8a6b4e'));ramp.position.copy(P(195,52+16,2));ramp.rotation.x=Math.atan2(4,32);scene.add(ramp);
 const rc=new THREE.Mesh(new THREE.BoxGeometry(4,0.15,32.6),carpet);rc.position.copy(P(195,68,2.33));rc.rotation.x=Math.atan2(4,32);scene.add(rc);
 box(193,84,197,100,4.05,4.25,carpet);
 for(let y=12;y<52;y+=8){box(191.6,y-.15,191.9,y+.15,0,3,mat('#d4af37',{metalness:.6}));box(198.1,y-.15,198.4,y+.15,0,3,mat('#d4af37',{metalness:.6}))}
 label('Red carpet: green room → back of stage',195,30,10,.8);
 // FLAG HOISTING dais
 box(166,36,182,52,0,1.5,mat('#f1e6cf'));box(165.6,35.6,182.4,36.2,0,1.7,mat('#a8321e'));for(let k=0;k<3;k++)box(163-k*1.2,40,164.2-k*1.2,48,0,1.5-k*.5,mat('#e3d6bb'));
 const flagTex=(a,b)=>texCanvas(192,128,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);c.fillStyle=b;c.fillRect(0,h*.36,w,h*.28);c.strokeStyle=b;c.lineWidth=8;c.strokeRect(4,4,w-8,h-8)});
 [[170,24,'#e8a317','#a8321e'],[174,30,'#a8321e','#fbf6ec'],[178,24,'#e8a317','#a8321e']].forEach(([x,h,a,b])=>{box(x-.25,49.75,x+.25,50.25,1.5,1.5+h,mat('#eeeeee',{metalness:.6,roughness:.3}));const f=new THREE.Mesh(new THREE.PlaneGeometry(6,4),new THREE.MeshStandardMaterial({map:flagTex(a,b),side:THREE.DoubleSide}));f.position.copy(P(x+3.1,50,1.5+h-2.2));scene.add(f);const k=new THREE.Mesh(new THREE.SphereGeometry(.4,8,6),mat('#d4af37',{metalness:.7}));k.position.copy(P(x,50,1.5+h+.3));scene.add(k)});
 label('Flag hoisting dais',174,44,36,.95);
 // STAGE
 box(162,76,190,124,0,4,mat('#2a1a14'));box(162,76,190,124,4,4.2,mat('#6e2012'));box(180,85,189,115,4.2,5.2,mat('#3a2018'));box(190,68,200,132,0,4,mat('#2a1a14'));
 [[156,78,162,84],[156,116,162,122]].forEach(s=>{for(let k=0;k<4;k++)box(s[0]+k*1.5,s[1],s[0]+k*1.5+1.5,s[3],0,4-k,mat('#3a2018'))});
 const tr=mat('#bfc3c7',{metalness:.7,roughness:.35});
 [[160,66],[194,66],[160,134],[194,134]].forEach(p=>box(p[0]-.8,p[1]-.8,p[0]+.8,p[1]+.8,0,30,tr));
 box(159,65,195,66.6,28.4,30,tr);box(159,133.4,195,135,28.4,30,tr);box(159.2,65,160.8,135,28.4,30,tr);box(193.2,65,194.8,135,28.4,30,tr);
 box(160,66,194,134,30.2,30.6,mat('#2b2b2b',{side:THREE.DoubleSide}));
 [[162,71],[162,129]].forEach(p=>{for(let k=0;k<6;k++)box(p[0]-2,p[1]-1.6,p[0]+1,p[1]+1.6,25-k*1.4,26.2-k*1.4,mat('#151515'))});
 const ledT=new THREE.TextureLoader().load(BACKDROP);ledT.encoding=THREE.sRGBEncoding;
 const ledM=new THREE.MeshBasicMaterial({map:ledT});const led=new THREE.Mesh(new THREE.PlaneGeometry(LED.y1-LED.y0,LED.z1-LED.z0),ledM);led.position.copy(P(LED.x-.6,100,(LED.z0+LED.z1)/2));led.rotation.y=-Math.PI/2;scene.add(led);
 box(190.2,LED.y0-.5,191.4,LED.y1+.5,LED.z0-.5,LED.z1+.5,mat('#111'));box(190.6,LED.y0,191.2,LED.y1,4,LED.z0,mat('#222'));
 [[168,69,1],[168,131,-1]].forEach(([x,y,s])=>{box(x-.8,y-.8,x+.8,y+.8,0,22,tr);const scr=new THREE.Mesh(new THREE.PlaneGeometry(13,8),new THREE.MeshBasicMaterial({map:ledT}));scr.position.copy(P(x-1.2,y,16));scr.rotation.y=-Math.PI/2+s*0.35;scene.add(scr);const bk=new THREE.Mesh(new THREE.BoxGeometry(13.4,8.4,.8),mat('#111'));bk.position.copy(P(x-.7,y,16));bk.rotation.y=-Math.PI/2+s*0.35;scene.add(bk)});
 [70,130].forEach(y=>{const scr=new THREE.Mesh(new THREE.PlaneGeometry(9.8,6.6),new THREE.MeshBasicMaterial({map:ledT}));scr.position.copy(P(103.6,y,17.3));scr.rotation.y=-Math.PI/2;scene.add(scr);box(104,y-5.2,105,y+5.2,13.7,21,mat('#111'));box(104.3,y-.2,104.7,y+.2,21,34,mat('#555'))});label('Repeat screens for back rows',104,100,22,.8);
 label('Main stage 48 × 28 ft',176,100,34,1.2);label('LED wall 12 × 5 m',194,100,28,.9);
 person(170,95,'#e8a317');person(173,105,'#f5ead2');person(184,100,'#222');
 // FOOD: staff refill path + buffet staff aisle (both lead into the kitchen)
 box(...REFILL,0,.12,mat('#cdbf9f'));box(...BAISLE,0,.12,mat('#d9cdb4'));
 for(let x=52;x<166;x+=10){const ar=new THREE.Mesh(new THREE.ConeGeometry(.9,2,3),mat('#7a5a3a'));ar.rotation.z=Math.PI/2;ar.position.copy(P(x,197.5,.6));scene.add(ar)}
 label('Refill path (staff only) → kitchen',100,197.5,9,.7);label('Buffet staff aisle → kitchen',100,171,8,.65);
 // live counters (north wall, backs on the refill path)
 CTR.forEach((c,i)=>{const[n,x0,y0,x1,y1]=c;box(x0,y0,x1,y0+3,0,3.2,mat('#fff'));box(x0,y0-.4,x1,y0,0,3.2,mat(C.food));box(x0,y0+3,x1,y1,0,.1,mat('#e9dcc2'));box(x0,y1-.3,x1,y1,0,8,mat('#f3e6cf'));box(x0,y0-.5,x1,y0,7,9,mat(i%2?C.brick:C.mari));[[x0,y0],[x1,y0]].forEach(p=>box(p[0]-.15,p[1]-.15,p[0]+.15,p[1]+.15,0,7,mat('#ccc')));label(n,(x0+x1)/2,y0+1,12,.62)});
 // 3 main food rows: Non-veg · Veg · Non-veg (served from behind)
 BUFFET.forEach(b=>{const[n,x0,y0,x1,y1,k]=b;const col=C[k];box(x0,y0,x1,y1,0,3,mat('#fff'));box(x0,y0-.3,x1,y0,0,3,mat(col));box(x0,y0,x1,y1,3,3.2,mat('#d4a04a'));for(let j=0;j<7;j++){const ch=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,.8,12),mat('#c0c0c0',{metalness:.8,roughness:.3}));ch.position.copy(P(x0+2+j*4,(y0+y1)/2,3.6));scene.add(ch)}
  [[x0,y0],[x1,y0],[x0,y1+3],[x1,y1+3]].forEach(p=>box(p[0]-.15,p[1]-.15,p[0]+.15,p[1]+.15,0,9,mat('#ddd')));box(x0,y0-.5,x1,y0,8,10,mat(col));
  label(n==='Veg'?'VEG':n.toUpperCase(),(x0+x1)/2,y0,13,1,k==='veg'?'#e6f6e8ee':'#fde7e2ee')});
 [[70,170.5],[108,170.5],[146,170.5]].forEach(p=>person(p[0],p[1],'#fff'));[[100,191],[64,191],[136,191]].forEach(p=>person(p[0],p[1],'#fff'));
 // waiters + serving women
 [[116,145],[124,120],[100,75],[135,55],[140,105],[75,115]].forEach(p=>person(p[0],p[1],'#7a1f12'));[[95,155],[125,157],[65,125]].forEach(p=>person(p[0],p[1],'#f5ead2'));
 // KIDS: toddlers 1–5 (west) and kids 5–10 (east), separate fences
 box(0,162,24,200,0,.2,mat('#ffd6e8'));box(26,146,46,200,0,.2,mat('#ffe3c4'));
 const pinkF=mat('#ff7ab8'),orF=mat('#ff8c42');
 box(0,162,24,162.3,0,4,pinkF);box(23.7,162,24,200,0,4,pinkF);box(14,160,14.3,162,0,4,pinkF);
 box(26,146,46,146.3,0,4,orF);box(26,146,26.3,200,0,4,orF);box(45.7,146,46,200,0,4,orF);
 const net=new THREE.MeshBasicMaterial({color:'#ffffff',wireframe:true,transparent:true,opacity:.55});
 box(2,176,22,198,0,6,net);box(2,176,22,198,0,.6,mat('#ff9ccc'));
 const ballC=['#e63946','#f4a261','#2a9d8f','#457b9d','#ffd166'];let bs=3;for(let i=0;i<90;i++){bs=bs*16807%2147483647;const x=3+(bs%180)/10;bs=bs*16807%2147483647;const y=177+(bs%200)/10;const b=new THREE.Mesh(new THREE.SphereGeometry(.45,8,6),mat(ballC[i%5]));b.position.copy(P(x,y,.9));scene.add(b)}
 for(let i=0;i<=16;i++){const a=Math.PI*i/16;const b=new THREE.Mesh(new THREE.SphereGeometry(.9,10,8),mat(ballC[i%5],{roughness:.3}));b.position.copy(P(12+Math.cos(a)*6,176,Math.sin(a)*8+1));scene.add(b)}
 // baby slide + soft blocks
 box(4,165,9,172,0,3,mat('#4cc9f0'));const sl=new THREE.Mesh(new THREE.BoxGeometry(2.4,.3,7),mat('#ffd166'));sl.position.copy(P(11.5,168.5,1.6));sl.rotation.z=0;sl.rotation.x=0;sl.rotation.order='YXZ';sl.rotation.y=Math.PI/2;sl.rotation.x=-Math.atan2(3,7);scene.add(sl);
 [[16,166,'#e63946'],[19,169,'#2a9d8f'],[17,171,'#ffd166']].forEach(b=>box(b[0],b[1],b[0]+2.2,b[1]+2.2,0,2.2,mat(b[2])));
 // bouncy castle
 box(27,176,45,196,0,4,mat('#ff6b35'));[[27,176],[45,176],[27,196],[45,196]].forEach(p=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.6,11,12),mat('#3a86ff'));t.position.copy(P(p[0],p[1],5.5));scene.add(t);const cn=new THREE.Mesh(new THREE.ConeGeometry(2,3,12),mat('#ffbe0b'));cn.position.copy(P(p[0],p[1],12.5));scene.add(cn)});box(27,194,45,196,4,10,mat('#ffbe0b'));
 for(let i=0;i<4;i++){const x=31+(i%2)*10,y=153+Math.floor(i/2)*11;const t=new THREE.Mesh(new THREE.CylinderGeometry(4,4,1.5,20),mat('#264653'));t.position.copy(P(x,y,.75));scene.add(t);const tt=new THREE.Mesh(new THREE.CylinderGeometry(3.6,3.6,.2,20),mat('#111'));tt.position.copy(P(x,y,1.6));scene.add(tt);const nt=new THREE.Mesh(new THREE.CylinderGeometry(4,4,6,16,1,true),net);nt.position.copy(P(x,y,4.5));scene.add(nt)}
 label('Toddlers 1–5 yrs',12,188,16,.9,'#ffe1efee');label('Kids 5–10 yrs',36,186,18,.9,'#ffe6ccee');label('Soft play + baby slide',12,170,9,.6);label('Bouncy castle + trampolines',36,160,9,.6);
 // games pitch net + goal posts
 box(0,68,44,142,0,.15,mat('#4f9f5c'));box(3,72,41,138,0,15,net);box(21.6,100,22.4,112,0,.25,mat('#d9c38f'));
 const gp=mat('#ffffff',{roughness:.4});[[73,1],[137,-1]].forEach(([y,s])=>{box(16,y-.25,16.5,y+.25,0,6.5,gp);box(27.5,y-.25,28,y+.25,0,6.5,gp);box(16,y-.25,28,y+.25,6.2,6.7,gp);box(16,y,28,y+s*3,0,6.5,net)});
 for(let x=3;x<=41;x+=38)box(x-.1,72,x+.1,138,0,.3,mat('#fff'));box(3,104.9,41,105.1,0,.3,mat('#fff'));
 label('Games pitch · goal post at each end',22,106,22,.95);label('Goal',22,73,10,.6);label('Goal',22,137,10,.6);
 // canopy (hangar) with pleated fabric
 canopy=new THREE.Group();scene.add(canopy);
 const stripes=['#e8a317','#c1272d','#d6336c','#2f9e5b','#f77f00','#7b2cbf','#e8a317','#c1272d'];
 const hangar=(H)=>{const{x0,x1,y0,y1,eave,ridge}=H;
  const span=y1-y0,mid=(y0+y1)/2;const fr=mat('#d8dde0',{metalness:.6,roughness:.4});
  const bays=Math.max(2,Math.round((x1-x0)/16.4));
  for(let i=0;i<=bays;i++){const x=x0+(x1-x0)*i/bays;box(x-.5,y0-.5,x+.5,y0+.5,0,eave,fr,canopy);box(x-.5,y1-.5,x+.5,y1+.5,0,eave,fr,canopy);
   [[y0,eave,mid,ridge],[y1,eave,mid,ridge]].forEach(([ya,ha,yb,hb])=>{const len=Math.hypot(yb-ya,hb-ha);const g=new THREE.BoxGeometry(.8,.9,len);const m=new THREE.Mesh(g,fr);m.position.copy(P(x,(ya+yb)/2,(ha+hb)/2));m.rotation.x=-Math.atan2(hb-ha,Math.abs(yb-ya))*(yb>ya?-1:1);canopy.add(m)})}
  const sk=mat('#ffffff',{transparent:true,opacity:.42,side:THREE.DoubleSide,depthWrite:false});
  [[y0,mid],[y1,mid]].forEach(([ya,yb])=>{const len=Math.hypot(yb-ya,ridge-eave);const pl=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,len),sk);pl.position.copy(P((x0+x1)/2,(ya+yb)/2,(eave+ridge)/2+.4));pl.rotation.order='YXZ';pl.rotation.x=-Math.PI/2+(yb>ya?-1:1)*-Math.atan2(ridge-eave,Math.abs(yb-ya));canopy.add(pl)});
  const n=Math.round((x1-x0)/3.2);
  for(let i=0;i<n;i++){const xs=x0+(x1-x0)*(i+.5)/n;const shape=new THREE.PlaneGeometry((x1-x0)/n*1.02,span,1,24);const pos=shape.attributes.position;for(let k=0;k<pos.count;k++){const yy=pos.getY(k);const t=yy/span;const h=eave+(ridge-eave)*(1-Math.abs(t)*2)-1.5-Math.abs(Math.sin(t*Math.PI*6))*1.2;pos.setZ(k,h)}shape.computeVertexNormals();const m=new THREE.Mesh(shape,mat(stripes[i%stripes.length],{side:THREE.DoubleSide,roughness:1}));m.rotation.x=-Math.PI/2;m.position.copy(P(xs,mid,0));m.receiveShadow=true;canopy.add(m)}
  const jh=texCanvas(256,64,(c,w,h)=>{for(let i=0;i<16;i++){c.fillStyle=stripes[i%stripes.length];c.beginPath();c.moveTo(i*16,0);c.lineTo(i*16+16,0);c.lineTo(i*16+8,h);c.fill()}});jh.wrapS=THREE.RepeatWrapping;jh.repeat.set((x1-x0)/8,1);
  [y0,y1].forEach(y=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,2.4),new THREE.MeshStandardMaterial({map:jh,transparent:true,alphaTest:.1,side:THREE.DoubleSide}));p.position.copy(P((x0+x1)/2,y,eave-1.2));canopy.add(p)});
 };
 hangar(HANGAR);hangar(FOODTENT);
 const k=mat('#f6e7c8',{side:THREE.DoubleSide,transparent:true,opacity:.85});box(47.8,28,48.2,159,6,13,k,canopy);
 lights.bulbs=[];const bulbM=new THREE.MeshBasicMaterial({color:'#ffd27a'});
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){const b=new THREE.Mesh(new THREE.SphereGeometry(.35,8,6),bulbM);b.position.copy(P(60+i*18,45+j*33,17));canopy.add(b)}
 lights.warm=[];for(let i=0;i<3;i++)for(let j=0;j<2;j++){const pl=new THREE.PointLight('#ffcf8a',0,140,2);pl.position.copy(P(72+i*36,65+j*60,15));scene.add(pl);lights.warm.push(pl)}
 lights.stage=new THREE.SpotLight('#ffe0b0',0,260,Math.PI/5,.5,1);lights.stage.position.copy(P(150,100,40));lights.stage.target.position.copy(P(180,100,4));scene.add(lights.stage);scene.add(lights.stage.target);
 label('Main hall: clear-span hangar, colour fabric ceiling',104,93,40,1.15);label('Food court',108,182,24,1);
 seatGroup=new THREE.Group();scene.add(seatGroup);buildSeats();
 box(204,150,216,158,0,7,mat('#2f5d3a'));box(204,160,216,168,0,7,mat('#2f5d3a'));label('2 silent generators (stage)',210,160,12,.75);
 box(BACKUP[0],BACKUP[1],BACKUP[2],BACKUP[3],0,7,mat('#1f4e79'));box(BACKUP[0]-2,BACKUP[1]+2,BACKUP[0],BACKUP[3]-2,0,4,mat('#888'));label('Backup generator 125 kVA (standby)',210,175,11,.75);
 box(METER[0],METER[1],METER[2],METER[3],0,6,mat('#6b7178'));box(METER[0]+.5,METER[1]-.1,METER[2]-.5,METER[1],1.5,5.5,mat('#f2c12e'));label('CESC meter + main board',173,-4.5,10,.7);
 {const gb=new THREE.CylinderGeometry(.8,.7,3.2,12),gr=mat('#2e8b57'),bl=mat('#1e6fd9'),lid=new THREE.CylinderGeometry(.85,.85,.2,12),ld=mat('#222');
  BINS.forEach(([x,y])=>[[x-.95,gr],[x+.95,bl]].forEach(([bxx,m])=>{const c=new THREE.Mesh(gb,m);c.position.copy(P(bxx,y,1.6));c.castShadow=true;scene.add(c);const l=new THREE.Mesh(lid,ld);l.position.copy(P(bxx,y,3.25));scene.add(l)}));
  [[204,184],[204,188]].forEach(([x,y])=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1,3.6,12),gr);c.position.copy(P(x,y,1.8));scene.add(c)});box(203,192,208,196,0,4.3,mat('#24603d'));label('Kitchen bins',205,190,7,.6);
  label('Big bins: green wet, blue dry',119,30,5,.6);label('Big bins',55,162.5,5,.55);}
 {const ped=mat('#f4f4f4'),tank=mat('#2a9df4'),tg=new THREE.CylinderGeometry(.6,.6,1.5,12);
  BASINS.forEach(([x,y])=>{box(x-1,y-.7,x+1,y+.7,0,2.7,ped);box(x-1.15,y-.85,x+1.15,y+.85,2.7,3.1,ped);const t=new THREE.Mesh(tg,tank);t.position.copy(P(x,y+.3,3.9));scene.add(t)});
  label('Wash basins',50.5,168.5,6,.6);label('Wash basins',89,167.5,6,.55);label('Wash basins',127,167.5,6,.55);label('Wash basins',6,25,6,.55);}
 {const bm=mat('#3d4148'),km=mat('#c0392b');CTR.forEach(c=>box((c[1]+c[3])/2-.6,c[4]-.7,(c[1]+c[3])/2+.6,c[4]-.35,3.6,4.8,bm));BUFFET.forEach(b=>[b[1]+2,(b[1]+b[3])/2,b[3]-2].forEach(x=>box(x-.6,b[4]+.1,x+.6,b[4]+.45,1.2,2.6,bm)));
  [160,166].forEach(y=>box(199.2,y-.8,199.7,y+.8,4,5.8,km));label('2 × 16 A boards',196,163,7,.55);}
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
function go(v,animate=true){const o=v[5]||{};if(scene){scene.fog.near=o.far?2200:450;scene.fog.far=o.far?5000:950}if(canopy)canopy.visible=o.canopy===undefined?ui.canopy:o.canopy;if(scene)setNight(o.night===undefined?ui.night:o.night);document.getElementById('cap').innerHTML=`<b>${esc(v[1])}</b><span>${esc(v[2])}</span>`;
 document.querySelectorAll('#views button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===v[0]));
 const toP=P(...v[3]),toT=P(...v[4]);
 if(!animate){camera.position.copy(toP);controls.target.copy(toT);controls.update();return}
 const fp=camera.position.clone(),ft=controls.target.clone();const t0=performance.now();const D=900;
 anim=(now)=>{let t=Math.min(1,(now-t0)/D);t=1-Math.pow(1-t,3);camera.position.lerpVectors(fp,toP,t);controls.target.lerpVectors(ft,toT,t);if(t>=1)anim=null};
}
function loop(){requestAnimationFrame(loop);if(anim)anim(performance.now());controls.update();if(camera.position.y<1.5)camera.position.y=1.5;for(const l of labels){const d=camera.position.distanceTo(l.position);const f=l.userData.far?d/520:Math.min(1,d/150);l.scale.set(l.userData.b[0]*f,l.userData.b[1]*f,1)}renderer.render(scene,camera)}
function setNight(on){night=on;scene.background.set(on?'#0d1630':'#bcdcf2');scene.fog.color.set(on?'#0d1630':'#bcdcf2');lights.hemi.intensity=on?.18:.75;lights.sun.intensity=on?.05:1.05;lights.warm.forEach(l=>l.intensity=on?1.3:0);lights.stage.intensity=on?2.2:0}
/* ---------- UI ---------- */
document.getElementById('views').innerHTML=VIEWS.map((v,i)=>`<button data-id="${v[0]}"><i>${i+1}</i>${esc(v[1])}</button>`).join('');
document.getElementById('views').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=VIEWS.find(x=>x[0]===b.dataset.id);if(v&&renderer)go(v);try{location.hash=v[0]}catch(_){}});
function seg(){document.getElementById('seg').innerHTML=Object.keys(PLANS).map(k=>`<button data-k="${k}" aria-pressed="${k===plan}">${esc(PLANS[k].name)} · ${SEATS[k].seats} seats</button>`).join('');document.getElementById('segnote').textContent=`Plan ${plan} on screen: ${SEATS[plan].seats} seats (${SEATS[plan].tables} round tables of 4${SEATS[plan].long.length?`, ${SEATS[plan].long.length} long tables of 12`:''}${SEATS[plan].chairs.length?`, ${SEATS[plan].chairs.length} chairs in rows`:''}). Tap A, B or C to switch the 3D model and the plan.`}
document.getElementById('seg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;plan=b.dataset.k;seg();kpis();plan2d();if(seatGroup)buildSeats()});
const tg=(id,fn)=>{const b=document.getElementById(id);b.addEventListener('click',()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);fn(on)})};
tg('tCanopy',on=>{ui.canopy=on;canopy&&(canopy.visible=on)});tg('tLabels',on=>labels.forEach(l=>l.visible=on));tg('tNight',on=>{ui.night=on;scene&&setNight(on)});
seg();kpis();capacity();stallCodes();specs();plan2d();section2d();chips('lanyards',LANY);chips('uniforms',UNI);
window.__api={go:id=>go(VIEWS.find(v=>v[0]===id),false),VIEWS,SEATS,setPlan:k=>{plan=k;seg();kpis();plan2d();buildSeats()},canopy:on=>canopy.visible=on,labels:on=>labels.forEach(l=>l.visible=on),night:setNight};
try{if(window.THREE){init();const h=location.hash.slice(1);const v=VIEWS.find(x=>x[0]===h);if(v)go(v,false)}else document.getElementById('loading').textContent='The 3D model could not load. The plan below still works.'}catch(err){const l=document.getElementById('loading');if(l)l.textContent='3D error: '+err.message}
}
