/* bengalvets.org/purchase — open Requests for Quotation (RFQ) for the 54th Veterinary Reunion.
   One source for the web page, the online quote form and the printable PDFs.
   Every text is [English, বাংলা]. Quantities are our best guess from ground plan v3.1 and the budget. */

export type T = [string, string];
export type MapKind = 'plan' | 'sound' | 'security';

export interface Line { id: string; t: T; s?: T; u: T; q: number }
export interface Part { t: T; note?: T; lines: Line[] }
export interface Block { h: T; items: T[] }
export interface Rfq {
  id: string; no: string; slug: string; icon: string; color: string;
  t: T; who: T; short: T; blocks: Block[]; parts: Part[]; map?: MapKind; ask?: T[];
}

export const RFQ_DATE = '2026-12-05';
export const LAST_DATE = '2026-12-15';
export const LAST_TIME: T = ['6:00 PM', 'সন্ধ্যা ৬টা'];
export const OPEN_DATE = '2026-12-16';
export const MEMO = '54th Vet. Reunion/RFQ';
export const QUOTE_EMAIL = 'contact@bengalvets.org';
export const QUOTE_PHONE = '9433330888';
export const POST_TO: T = [
  'The Organizing Secretary, 54th Veterinary Reunion Organizing Committee, Bengal Veterinary College campus, 37 Kshudiram Bose Sarani, Belgachia, Kolkata 700037',
  'সাংগঠনিক সম্পাদক, ৫৪তম ভেটেরিনারি পুনর্মিলন সাংগঠনিক কমিটি, বেঙ্গল ভেটেরিনারি কলেজ ক্যাম্পাস, ৩৭ ক্ষুদিরাম বসু সরণি, বেলগাছিয়া, কলকাতা ৭০০০৩৭',
];

/* ---------- facts every vendor needs ---------- */
export const EVENT: T[] = [
  ['Event: 54th Veterinary Reunion, Sunday 10 January 2027, about 8 AM to 10 PM.', 'অনুষ্ঠান: ৫৪তম ভেটেরিনারি পুনর্মিলন, রবিবার ১০ জানুয়ারি ২০২৭, সকাল প্রায় ৮টা থেকে রাত ১০টা।'],
  ['Place: Bengal Veterinary College Ground, Belgachia, Kolkata 700037. Ground 200 × 200 ft. One gate, 20 ft wide, on the south wall.', 'স্থান: বেঙ্গল ভেটেরিনারি কলেজ মাঠ, বেলগাছিয়া, কলকাতা ৭০০০৩৭। মাঠ ২০০ × ২০০ ফুট। দক্ষিণের দেওয়ালে একটাই গেট, ২০ ফুট চওড়া।'],
  ['People: about 1,100 (it can be 900 to 1,500). Final numbers by 3 January 2027 (food by 6 January).', 'লোকসংখ্যা: প্রায় ১,১০০ (৯০০ থেকে ১,৫০০ হতে পারে)। চূড়ান্ত সংখ্যা ৩ জানুয়ারি ২০২৭-এর মধ্যে (খাবারের সংখ্যা ৬ জানুয়ারির মধ্যে)।'],
  ['Set-up: ground open from 3 January. Everything ready and tested by 9 January, 2 PM. Take-down 11 January; ground clean by 14 January.', 'তৈরির সময়: ৩ জানুয়ারি থেকে মাঠ পাওয়া যাবে। ৯ জানুয়ারি দুপুর ২টার মধ্যে সব তৈরি ও পরীক্ষা শেষ। ১১ জানুয়ারি খোলা শুরু; ১৪ জানুয়ারির মধ্যে মাঠ পরিষ্কার।'],
];

/* ---------- rules for every RFQ ---------- */
export const TERMS: T[] = [
  ['Open to all. Any firm or person can quote. There is no fee and no form to buy.', 'সবার জন্য খোলা। যে কোনো সংস্থা বা ব্যক্তি কোটেশন দিতে পারেন। কোনো ফি নেই, কোনো ফর্ম কিনতে হবে না।'],
  ['Quote for any items you can supply. You do not have to quote for all. Leave the rest blank.', 'যে জিনিসগুলো আপনি দিতে পারবেন, শুধু সেগুলোর রেট দিন। সব লাইনে রেট দিতে হবে না। বাকিগুলো ফাঁকা রাখুন।'],
  ['We compare item by item. Different items can go to different vendors (for example chairs from one, canopy from another).', 'আমরা প্রতিটি লাইন আলাদা করে মিলিয়ে দেখব। আলাদা জিনিস আলাদা জনকে দেওয়া হতে পারে (যেমন চেয়ার একজনের কাছ থেকে, ক্যানোপি আরেকজনের কাছ থেকে)।'],
  ['Write the rate per unit in rupees, without GST. Write the GST % separately. The rate must include transport, labour, setting up and taking down.', 'প্রতি ইউনিটের রেট টাকায় লিখুন, জিএসটি ছাড়া। জিএসটি কত % তা আলাদা লিখুন। রেটের মধ্যে গাড়িভাড়া, মজুরি, লাগানো ও খোলা সব ধরা থাকবে।'],
  ['Quantities are our best guess. The final number may go up or down by 20% at the same rate.', 'সংখ্যাগুলো আমাদের আন্দাজ। চূড়ান্ত সংখ্যা ২০% পর্যন্ত কম-বেশি হতে পারে, রেট একই থাকবে।'],
  ['You may suggest a better or cheaper way. Write it in the remarks. Photos of past work are welcome.', 'ভালো বা কম খরচের অন্য উপায় থাকলে মন্তব্যে লিখুন। আগের কাজের ছবি দিলে ভালো হয়।'],
  ['You can come and see the ground any day, 10 AM to 4 PM. Please call first.', 'যে কোনো দিন সকাল ১০টা থেকে বিকেল ৪টার মধ্যে মাঠ দেখে যেতে পারেন। আগে একটু ফোন করে নিন।'],
  ['All quotes are opened together on 16 December 2026 in front of the Organizing Committee. Any vendor may come and watch. Then the item-by-item comparison is put up on bengalvets.org/purchase.', '১৬ ডিসেম্বর ২০২৬ সাংগঠনিক কমিটির সামনে সব কোটেশন একসঙ্গে খোলা হবে। যে কোনো বিক্রেতা এসে দেখতে পারেন। তারপর প্রতিটি লাইনের তুলনা bengalvets.org/purchase-এ দেওয়া হবে।'],
  ['Safety and licences are a must: fire safety, electrical licence, FSSAI for food, PSARA for security, as the trade needs.', 'নিরাপত্তা ও লাইসেন্স বাধ্যতামূলক: কাজ অনুযায়ী অগ্নি-নিরাপত্তা, বৈদ্যুতিক লাইসেন্স, খাবারের জন্য FSSAI, নিরাপত্তারক্ষীর জন্য PSARA।'],
  ['Payment only by bank transfer to the firm’s own account, against a proper bill. No cash. Write your payment terms (advance and balance) in the form.', 'টাকা দেওয়া হবে শুধু ব্যাংক ট্রান্সফারে, সংস্থার নিজের অ্যাকাউন্টে, ঠিকঠাক বিল দেখে। নগদ নয়। আপনার শর্ত (অগ্রিম কত, বাকি কবে) ফর্মে লিখুন।'],
  ['No middle-man. Nobody needs to “help” you get this work. If anyone asks you for money or a favour, tell us at once.', 'কোনো দালাল নেই। কাজ পেতে কারও “সাহায্য” লাগবে না। কেউ টাকা বা অন্য সুবিধা চাইলে সঙ্গে সঙ্গে আমাদের জানান।'],
  ['The Organizing Committee may accept or reject any quote, fully or in part. Its decision is final.', 'সাংগঠনিক কমিটি যে কোনো কোটেশন পুরো বা আংশিক গ্রহণ বা বাতিল করতে পারে। কমিটির সিদ্ধান্তই চূড়ান্ত।'],
];

const U = {
  sqft: ['sq ft', 'বর্গফুট'] as T, pc: ['piece', 'পিস'] as T, set: ['set', 'সেট'] as T, lump: ['lump sum', 'থোক'] as T,
  rft: ['running ft', 'রানিং ফুট'] as T, day: ['day', 'দিন'] as T, head: ['per head', 'মাথাপিছু'] as T,
  pkt: ['packet', 'প্যাকেট'] as T, man: ['person-day', 'জন-দিন'] as T, night: ['person-night', 'জন-রাত'] as T,
  cnt: ['counter-day', 'কাউন্টার-দিন'] as T, pair: ['pair', 'জোড়া'] as T, unit: ['unit-day', 'ইউনিট-দিন'] as T,
  show: ['show', 'শো'] as T, team: ['team-day', 'দল-দিন'] as T, pr: ['print', 'প্রিন্ট'] as T, btl: ['bottle', 'বোতল'] as T, jar: ['jar', 'জার'] as T,
};

/* ================================================================== */
export const RFQS: Rfq[] = [
/* ---------------- 01 Pandal & decoration ---------------- */
{
  id: '01', no: `${MEMO}/01`, slug: 'pandal', icon: 'tent', color: '#b8502a', map: 'plan',
  t: ['Pandal, decoration, chairs, tables and wiring', 'প্যান্ডেল, সাজসজ্জা, চেয়ার-টেবিল ও ওয়্যারিং'],
  who: ['Decorators and pandal makers', 'ডেকোরেটর ও প্যান্ডেল নির্মাতা'],
  short: ['Covered hall and food court, colour canopy with jhalar, 26 stalls, chairs, tables, fence, gates, lights, electric wiring, bins and wash basins.', 'ঢাকা হল ও খাবারের জায়গা, ঝালর দেওয়া রঙিন ক্যানোপি, ২৬টি স্টল, চেয়ার, টেবিল, ঘেরা, গেট, আলো, বিদ্যুতের ওয়্যারিং, ডাস্টবিন ও হাত ধোয়ার বেসিন।'],
  blocks: [
    { h: ['The ground and where each part goes', 'মাঠ ও কোথায় কী হবে'], items: [
      ['See the ground plan (drawn to scale, sizes in feet). North wall with LIG flats behind; old hostel fence on the west; AVD building (green room) at the south-east corner.', 'মাঠের নকশা দেখুন (মাপমতো আঁকা, মাপ ফুটে)। উত্তরে দেওয়াল, পিছনে LIG ফ্ল্যাট; পশ্চিমে পুরনো হস্টেলের বেড়া; দক্ষিণ-পূর্ব কোণে AVD ভবন (গ্রিন রুম)।'],
      ['Main seating hall in the middle: 131 ft (north–south) × 112 ft (east–west), open towards the stage on the east.', 'মাঝখানে প্রধান বসার হল: ১৩১ ফুট (উত্তর-দক্ষিণ) × ১১২ ফুট (পূর্ব-পশ্চিম), পূর্বদিকে মঞ্চের দিকে খোলা।'],
      ['Food court along the north wall: 41 × 120 ft. Closed kitchen at the north-east, behind the stage: 32 × 60 ft.', 'উত্তরের দেওয়াল বরাবর খাবারের জায়গা: ৪১ × ১২০ ফুট। মঞ্চের পিছনে উত্তর-পূর্ব কোণে বন্ধ রান্নাঘর: ৩২ × ৬০ ফুট।'],
      ['26 company stalls on the south side in two rows facing each other across an 8 ft walkway (Row A A1–A13 on the wall, Row B B1–B13 inside).', 'দক্ষিণ দিকে ২৬টি কোম্পানির স্টল, দুই সারি মুখোমুখি, মাঝে ৮ ফুট রাস্তা (সারি A: A1–A13 দেওয়ালের দিকে, সারি B: B1–B13 ভিতরে)।'],
      ['Kids zone and nursing room at the north-west; games pitch on the west; toilets at the south-west; flag dais south of the stage.', 'উত্তর-পশ্চিমে শিশুদের জায়গা ও মায়েদের ঘর; পশ্চিমে খেলার মাঠ; দক্ষিণ-পশ্চিমে শৌচাগার; মঞ্চের দক্ষিণে পতাকা তোলার মঞ্চ।'],
      ['Leave 4 ft clear from the boundary walls (fire rule). Keep a 12 ft cross aisle from the gate to the food court and two 6 ft side aisles towards the stage.', 'সীমানার দেওয়াল থেকে ৪ ফুট ফাঁকা রাখতে হবে (অগ্নি-বিধি)। গেট থেকে খাবারের জায়গা পর্যন্ত ১২ ফুট চওড়া রাস্তা, আর মঞ্চের দিকে দুটি ৬ ফুটের রাস্তা খোলা রাখুন।'],
    ] },
    { h: ['Pandal and canopy', 'প্যান্ডেল ও ক্যানোপি'], items: [
      ['Option A (bamboo and cloth): bamboo pillars, side pillars 14 ft high, middle (ridge) pillars 20 ft. Spacing not more than 12 ft along the length and 15 ft across. Our count is about 110 pillars for the main hall and 44 for the food court. Write your own count and height in the form.', 'বিকল্প A (বাঁশ ও কাপড়): বাঁশের পিলার, পাশের পিলার ১৪ ফুট উঁচু, মাঝের (চূড়ার) পিলার ২০ ফুট। লম্বায় ১২ ফুটের বেশি নয় আর চওড়ায় ১৫ ফুটের বেশি নয় এমন দূরত্বে। আমাদের হিসাবে প্রধান হলে প্রায় ১১০টি আর খাবারের জায়গায় ৪৪টি পিলার। আপনার নিজের হিসাব ও উচ্চতা ফর্মে লিখুন।'],
      ['Pillars must stand only on aisle lines, not in front of the stage view. Every pillar wrapped in cloth of the canopy colours.', 'পিলার বসবে শুধু রাস্তার লাইনে, মঞ্চ দেখার পথে নয়। প্রতিটি পিলার ক্যানোপির রঙের কাপড়ে মোড়া।'],
      ['Option B (aluminium hangar): clear-span hangar, no pillars inside, 40 m span for the hall and 12 m for the food court, white PVC top. Quote this too if you can.', 'বিকল্প B (অ্যালুমিনিয়াম হ্যাঙ্গার): ভিতরে কোনো পিলার নেই, হলের জন্য ৪০ মিটার আর খাবারের জায়গার জন্য ১২ মিটার স্প্যান, উপরে সাদা PVC। পারলে এটারও রেট দিন।'],
      ['On top: white waterproof sheet against night dew and noon sun.', 'সবার উপরে: রাতের শিশির আর দুপুরের রোদ আটকাতে সাদা জলরোধী শিট।'],
      ['Under it: pleated (kuchi) cloth ceiling in stripes, each stripe 3 ft wide, in this order again and again: marigold, red, magenta (rani), green, saffron. Gap between pleats 6 inches.', 'তার নীচে: কুঁচি দেওয়া কাপড়ের সিলিং, ডোরা কাটা, প্রতিটি ডোরা ৩ ফুট চওড়া, এই ক্রমে বারবার: গাঁদা-হলুদ, লাল, রানি গোলাপি, সবুজ, গেরুয়া। কুঁচির মাঝে ফাঁক ৬ ইঞ্চি।'],
      ['Jhalar: 12 inch drop on every pillar line under the ceiling, 18 inch drop on the outer edges. Clear height under the jhalar at least 11 ft.', 'ঝালর: সিলিংয়ের নীচে প্রতিটি পিলার-লাইনে ১২ ইঞ্চি ঝুলবে, বাইরের ধারে ১৮ ইঞ্চি। ঝালরের নীচে অন্তত ১১ ফুট ফাঁকা উচ্চতা।'],
      ['Cloth walls (kanat) 8 ft, roll-down, on the west and north sides of the hall for the evening chill. Fire-retardant cloth where possible.', 'হলের পশ্চিম ও উত্তর দিকে ৮ ফুটের গুটিয়ে রাখা যায় এমন কাপড়ের দেওয়াল (কানাত), সন্ধ্যার ঠান্ডার জন্য। যতটা সম্ভব আগুনে-না-ধরা কাপড়।'],
    ] },
    { h: ['Chairs, tables and covers', 'চেয়ার, টেবিল ও কভার'], items: [
      ['Chairs in rows: strong moulded plastic chairs with arms, seat 17–18 inch high, white stretch cover. Rows 3 ft apart.', 'সারিতে চেয়ার: হাতলওয়ালা শক্ত প্লাস্টিকের চেয়ার, বসার উচ্চতা ১৭–১৮ ইঞ্চি, সাদা টাইট কভার। সারির মাঝে ৩ ফুট।'],
      ['Front blocks: round tables 42 inch across, 30 inch high, 4 cushioned banquet chairs each, white cover with a sash. Table cloths maroon and marigold, one after the other.', 'সামনের ব্লক: গোল টেবিল ৪২ ইঞ্চি ব্যাস, ৩০ ইঞ্চি উঁচু, প্রতিটিতে ৪টি গদিওয়ালা ব্যাংকোয়েট চেয়ার, সাদা কভার ও সাশ। টেবিলক্লথ মেরুন আর গাঁদা-হলুদ, একটার পর একটা।'],
      ['Long tables 6 × 2.5 ft with white cloth and frill skirting for food rows, counters and desks.', 'খাবারের সারি, কাউন্টার ও ডেস্কের জন্য ৬ × ২.৫ ফুট লম্বা টেবিল, সাদা কাপড় ও ঝালর দেওয়া স্কার্ট।'],
    ] },
    { h: ['Stalls, gate and fence', 'স্টল, গেট ও ঘেরা'], items: [
      ['Each company stall 8 ft front × 10 ft deep: octanorm frame, fascia board with the company name, 1 table with cloth, 4 chairs, 1 dustbin, 2 lights, 1 electric board (2 sockets of 6 A + MCB).', 'প্রতিটি কোম্পানির স্টল সামনে ৮ ফুট × গভীরে ১০ ফুট: অক্টানর্ম ফ্রেম, কোম্পানির নাম লেখা ফেসিয়া বোর্ড, কাপড় দেওয়া ১টি টেবিল, ৪টি চেয়ার, ১টি ডাস্টবিন, ২টি আলো, ১টি বিদ্যুতের বোর্ড (৬ A-র ২টি সকেট + MCB)।'],
      ['6 registration stalls outside the gate (R1–R6), each 10 × 12 ft, with 2 tables and 4 chairs. First aid and help desk inside, right of the gate, 10 × 10 ft each.', 'গেটের বাইরে ৬টি রেজিস্ট্রেশন স্টল (R1–R6), প্রতিটি ১০ × ১২ ফুট, ২টি টেবিল ও ৪টি চেয়ার। গেটের ভিতরে ডানদিকে প্রাথমিক চিকিৎসা ও সাহায্য কেন্দ্র, প্রতিটি ১০ × ১০ ফুট।'],
      ['Entry pen inside the gate, 28 × 26 ft, with 4 QR lanes and 1 wheelchair/VIP lane made with barricades.', 'গেটের ভিতরে ২৮ × ২৬ ফুটের প্রবেশ-ঘের, ব্যারিকেড দিয়ে ৪টি QR লাইন আর ১টি হুইলচেয়ার/ভিআইপি লাইন।'],
      ['8 ft cloth or tin fence wherever there is no wall. Only the south gate opens to guests.', 'যেখানে দেওয়াল নেই সেখানে ৮ ফুটের কাপড় বা টিনের ঘেরা। অতিথিদের জন্য শুধু দক্ষিণের গেট খোলা।'],
      ['Welcome arches at the ground gate and at both campus gates (East Gate on Jessore Road side, West Gate). 12 ft bamboo poles every 25 ft on both sides of the campus road for our flags (we give the flags).', 'মাঠের গেটে আর ক্যাম্পাসের দুই গেটে (যশোর রোডের দিকে পূর্ব গেট, পশ্চিম গেট) স্বাগত তোরণ। ক্যাম্পাসের রাস্তার দুপাশে প্রতি ২৫ ফুটে ১২ ফুটের বাঁশের খুঁটি, আমাদের পতাকার জন্য (পতাকা আমরা দেব)।'],
    ] },
    { h: ['Electric wiring and lights (part of this contract)', 'বিদ্যুতের ওয়্যারিং ও আলো (এই কাজের মধ্যেই)'], items: [
      ['All wiring by a Govt. licensed electrical contractor, who signs the CESC Test Form. Main power: CESC temporary supply, about 100 kW. Meter and main board in a locked box outside the south wall, east of R6.', 'সব ওয়্যারিং করবেন সরকারি লাইসেন্সপ্রাপ্ত ইলেকট্রিক্যাল কন্ট্রাক্টর, তিনিই CESC-র টেস্ট ফর্মে সই করবেন। প্রধান বিদ্যুৎ: CESC-র অস্থায়ী সংযোগ, প্রায় ১০০ কিলোওয়াট। মিটার ও মেন বোর্ড দক্ষিণের দেওয়ালের বাইরে, R6-এর পূর্বে, তালা দেওয়া বাক্সে।'],
      ['New copper cable only (7/20 main line, 3/20 other wiring), connectors at joints, earth wire at every board, boards away from cloth.', 'শুধু নতুন তামার তার (মেন লাইনে ৭/২০, বাকি ৩/২০), জোড়ে কানেক্টর, প্রতিটি বোর্ডে আর্থ, বোর্ড কাপড় থেকে দূরে।'],
      ['Boards: 6 A at 10 live counters, 3 per food row, R1–R6, help desk, first aid and QR gate; 2 × 16 A in the kitchen; 16 A in the kids zone. Stage: sound 32 A (own clean line), lights 63 A three-phase, 2 × 16 A on stage.', 'বোর্ড: ১০টি লাইভ কাউন্টারে, প্রতিটি খাবারের সারিতে ৩টি, R1–R6, সাহায্য কেন্দ্র, প্রাথমিক চিকিৎসা ও QR গেটে ৬ A; রান্নাঘরে ২টি ১৬ A; শিশুদের জায়গায় ১৬ A। মঞ্চে: সাউন্ড ৩২ A (আলাদা পরিষ্কার লাইন), আলো ৬৩ A থ্রি-ফেজ, মঞ্চে ২টি ১৬ A।'],
      ['Warm-white LED lights under the canopy, at least 150 lux at table height. Fairy lights on the arches, gate, flag dais and road poles.', 'ক্যানোপির নীচে উষ্ণ-সাদা LED আলো, টেবিলের উচ্চতায় অন্তত ১৫০ লাক্স। তোরণ, গেট, পতাকা-মঞ্চ ও রাস্তার খুঁটিতে টুনি বাল্ব।'],
      ['Backup: 125 kVA silent generator with a changeover switch at the main board and an operator all day. Test on 9 January by switching CESC off.', 'ব্যাকআপ: ১২৫ কেভিএ সাইলেন্ট জেনারেটর, মেন বোর্ডে চেঞ্জওভার সুইচ, সারাদিন অপারেটর। ৯ জানুয়ারি CESC বন্ধ করে পরীক্ষা।'],
    ] },
  ],
  parts: [
    { t: ['A. Pandal and canopy', 'ক. প্যান্ডেল ও ক্যানোপি'], lines: [
      { id: 'P01', t: ['Main hall, Option A: bamboo and cloth pandal with waterproof top, kuchi colour ceiling and jhalar as above', 'প্রধান হল, বিকল্প A: বাঁশ ও কাপড়ের প্যান্ডেল, জলরোধী ছাদ, উপরের মতো কুঁচি রঙিন সিলিং ও ঝালর'], s: ['131 × 112 ft', '১৩১ × ১১২ ফুট'], u: U.sqft, q: 14672 },
      { id: 'P02', t: ['Food court, Option A: same pandal', 'খাবারের জায়গা, বিকল্প A: একই প্যান্ডেল'], s: ['41 × 120 ft', '৪১ × ১২০ ফুট'], u: U.sqft, q: 4920 },
      { id: 'P03', t: ['Main hall + food court, Option B: aluminium hangar without inside pillars, white PVC top', 'প্রধান হল + খাবারের জায়গা, বিকল্প B: ভিতরে পিলার ছাড়া অ্যালুমিনিয়াম হ্যাঙ্গার, সাদা PVC ছাদ'], s: ['40 m and 12 m span', '৪০ মি ও ১২ মি স্প্যান'], u: U.sqft, q: 19592 },
      { id: 'P04', t: ['Kuchi colour cloth ceiling with jhalar under the hangar (only with Option B)', 'হ্যাঙ্গারের নীচে ঝালর সহ কুঁচি রঙিন কাপড়ের সিলিং (শুধু বিকল্প B-র সঙ্গে)'], u: U.sqft, q: 19592 },
      { id: 'P05', t: ['Canopy over the stall walkway, entry pen, first aid and help desk', 'স্টলের রাস্তা, প্রবেশ-ঘের, প্রাথমিক চিকিৎসা ও সাহায্য কেন্দ্রের উপর ক্যানোপি'], u: U.sqft, q: 2610 },
      { id: 'P06', t: ['Roll-down cloth walls (kanat), 8 ft, west and north of the hall', 'গুটিয়ে রাখা যায় এমন কাপড়ের দেওয়াল (কানাত), ৮ ফুট, হলের পশ্চিম ও উত্তরে'], u: U.rft, q: 250 },
      { id: 'P07', t: ['Closed kitchen 32 × 60 ft: tin or tarpaulin walls and roof, 3 doors on the west, gas cylinder cage outside', 'বন্ধ রান্নাঘর ৩২ × ৬০ ফুট: টিন বা ত্রিপলের দেওয়াল ও ছাদ, পশ্চিমে ৩টি দরজা, বাইরে গ্যাস সিলিন্ডারের খাঁচা'], u: U.lump, q: 1 },
      { id: 'P08', t: ['Fence 8 ft (cloth or tin) where there is no wall', 'দেওয়াল নেই এমন জায়গায় ৮ ফুটের ঘেরা (কাপড় বা টিন)'], u: U.rft, q: 450 },
    ] },
    { t: ['B. Chairs, tables and furniture', 'খ. চেয়ার, টেবিল ও আসবাব'], lines: [
      { id: 'P09', t: ['Plastic chair with arms + white stretch cover (rows)', 'হাতলওয়ালা প্লাস্টিকের চেয়ার + সাদা টাইট কভার (সারিতে)'], u: U.pc, q: 1150 },
      { id: 'P10', t: ['Cushioned banquet chair + white cover + sash (front round tables)', 'গদিওয়ালা ব্যাংকোয়েট চেয়ার + সাদা কভার + সাশ (সামনের গোল টেবিল)'], u: U.pc, q: 140 },
      { id: 'P11', t: ['Round table 42 inch with cloth (maroon / marigold)', 'গোল টেবিল ৪২ ইঞ্চি, কাপড় সহ (মেরুন / গাঁদা-হলুদ)'], u: U.pc, q: 40 },
      { id: 'P12', t: ['Long table 6 × 2.5 ft with white cloth and frill skirting', 'লম্বা টেবিল ৬ × ২.৫ ফুট, সাদা কাপড় ও ঝালর স্কার্ট'], u: U.pc, q: 40 },
      { id: 'P13', t: ['VIP sofa set for the front row (3-seater + centre table)', 'সামনের সারির ভিআইপি সোফা সেট (৩ জনের + সেন্টার টেবিল)'], u: U.set, q: 12 },
    ] },
    { t: ['C. Stalls, gate, fence and other structures', 'গ. স্টল, গেট, ঘেরা ও অন্য কাঠামো'], lines: [
      { id: 'P14', t: ['Company stall 8 × 10 ft, complete as above (octanorm, fascia, table, 4 chairs, bin, 2 lights, board)', 'কোম্পানির স্টল ৮ × ১০ ফুট, উপরের মতো সম্পূর্ণ (অক্টানর্ম, ফেসিয়া, টেবিল, ৪ চেয়ার, বিন, ২ আলো, বোর্ড)'], u: U.pc, q: 26 },
      { id: 'P15', t: ['Registration stall 10 × 12 ft with 2 tables, 4 chairs, fascia (R1–R6)', 'রেজিস্ট্রেশন স্টল ১০ × ১২ ফুট, ২ টেবিল, ৪ চেয়ার, ফেসিয়া (R1–R6)'], u: U.pc, q: 6 },
      { id: 'P16', t: ['First aid and help desk booths 10 × 10 ft with table and chairs', 'প্রাথমিক চিকিৎসা ও সাহায্য কেন্দ্রের বুথ ১০ × ১০ ফুট, টেবিল-চেয়ার সহ'], u: U.pc, q: 2 },
      { id: 'P17', t: ['Entry pen with barricades: 4 QR lanes + 1 wheelchair/VIP lane', 'ব্যারিকেড দিয়ে প্রবেশ-ঘের: ৪টি QR লাইন + ১টি হুইলচেয়ার/ভিআইপি লাইন'], u: U.lump, q: 1 },
      { id: 'P18', t: ['Nursing room 14 × 14 ft, closed, with door, sofa, fan heater, changing table', 'মায়েদের ঘর ১৪ × ১৪ ফুট, বন্ধ, দরজা, সোফা, ফ্যান হিটার, বাচ্চার কাপড় বদলানোর টেবিল'], u: U.pc, q: 1 },
      { id: 'P19', t: ['Flag dais 16 × 16 ft, 1.5 ft high, steps, carpet, with 3 metal poles (30 ft centre, 2 × 24 ft) with pulleys', 'পতাকা-মঞ্চ ১৬ × ১৬ ফুট, ১.৫ ফুট উঁচু, সিঁড়ি, কার্পেট, পুলি সহ ৩টি ধাতুর খুঁটি (মাঝে ৩০ ফুট, দুপাশে ২৪ ফুট)'], u: U.lump, q: 1 },
      { id: 'P20', t: ['Red carpet lane from the AVD building to the back of the stage, 10 ft lane, rope stanchions, path lights', 'AVD ভবন থেকে মঞ্চের পিছন পর্যন্ত লাল কার্পেট, ১০ ফুটের রাস্তা, দড়ির খুঁটি, পথের আলো'], u: U.rft, q: 160 },
      { id: 'P21', t: ['Sound and light desk platform 10 × 10 ft, 1.5 ft high, with cover', 'সাউন্ড ও আলোর ডেস্কের মঞ্চ ১০ × ১০ ফুট, ১.৫ ফুট উঁচু, ঢাকা সহ'], u: U.pc, q: 1 },
      { id: 'P22', t: ['Games pitch: 15 ft high net around 38 × 66 ft, 2 goal posts 12 × 6.5 ft', 'খেলার মাঠ: ৩৮ × ৬৬ ফুট ঘিরে ১৫ ফুট উঁচু জাল, ২টি গোলপোস্ট ১২ × ৬.৫ ফুট'], u: U.lump, q: 1 },
      { id: 'P23', t: ['Low picket fence for the kids zone (2 parts)', 'শিশুদের জায়গার নিচু বেড়া (২ ভাগ)'], u: U.rft, q: 160 },
      { id: 'P24', t: ['Welcome arch (ground gate + East Gate + West Gate)', 'স্বাগত তোরণ (মাঠের গেট + পূর্ব গেট + পশ্চিম গেট)'], u: U.pc, q: 3 },
      { id: 'P25', t: ['12 ft bamboo flag pole along the campus road, every 25 ft both sides (we give flags)', 'ক্যাম্পাসের রাস্তায় ১২ ফুটের বাঁশের পতাকা-খুঁটি, দুপাশে প্রতি ২৫ ফুটে (পতাকা আমাদের)'], u: U.pc, q: 130 },
      { id: 'P26', t: ['Flower decoration: gates, arches, flag dais, entry pen', 'ফুলের সাজ: গেট, তোরণ, পতাকা-মঞ্চ, প্রবেশ-ঘের'], u: U.lump, q: 1 },
    ] },
    { t: ['D. Electric, lights and backup', 'ঘ. বিদ্যুৎ, আলো ও ব্যাকআপ'], lines: [
      { id: 'P27', t: ['Complete wiring as above, main board, earthing, licensed contractor, CESC Test Form', 'উপরের মতো সম্পূর্ণ ওয়্যারিং, মেন বোর্ড, আর্থিং, লাইসেন্সপ্রাপ্ত কন্ট্রাক্টর, CESC টেস্ট ফর্ম'], u: U.lump, q: 1 },
      { id: 'P28', t: ['Electric board 6 A (counters, food rows, R1–R6, desks, gate)', 'বিদ্যুতের বোর্ড ৬ A (কাউন্টার, খাবারের সারি, R1–R6, ডেস্ক, গেট)'], u: U.pc, q: 28 },
      { id: 'P29', t: ['Electric board 16 A (kitchen 2, kids 1, stage 2)', 'বিদ্যুতের বোর্ড ১৬ A (রান্নাঘর ২, শিশু ১, মঞ্চ ২)'], u: U.pc, q: 5 },
      { id: 'P30', t: ['Stage boards: sound 32 A (clean line) + lights 63 A three-phase', 'মঞ্চের বোর্ড: সাউন্ড ৩২ A (পরিষ্কার লাইন) + আলো ৬৩ A থ্রি-ফেজ'], u: U.set, q: 1 },
      { id: 'P31', t: ['Warm-white LED batten 20 W under the canopy', 'ক্যানোপির নীচে উষ্ণ-সাদা LED ব্যাটেন ২০ ওয়াট'], u: U.pc, q: 150 },
      { id: 'P32', t: ['LED flood light 100 W for open areas', 'খোলা জায়গার জন্য LED ফ্লাড লাইট ১০০ ওয়াট'], u: U.pc, q: 30 },
      { id: 'P33', t: ['Fairy lights: arches, gate, flag dais, road poles', 'টুনি বাল্ব: তোরণ, গেট, পতাকা-মঞ্চ, রাস্তার খুঁটি'], u: U.lump, q: 1 },
      { id: 'P34', t: ['Backup silent generator 125 kVA with changeover and operator (diesel extra, at actual)', 'ব্যাকআপ সাইলেন্ট জেনারেটর ১২৫ কেভিএ, চেঞ্জওভার ও অপারেটর সহ (ডিজেল আলাদা, যা লাগবে)'], u: U.day, q: 1 },
      { id: 'P35', t: ['Fire extinguishers: ABC 6 kg (20) + CO2 4.5 kg (4) + sand buckets (20)', 'অগ্নিনির্বাপক: ABC ৬ কেজি (২০) + CO2 ৪.৫ কেজি (৪) + বালির বালতি (২০)'], u: U.set, q: 1 },
    ] },
    { t: ['E. Bins and wash basins', 'ঙ. ডাস্টবিন ও হাত ধোয়ার বেসিন'], lines: [
      { id: 'P36', t: ['Wheelie bins 120 L, pair (green wet + blue dry)', 'চাকাওয়ালা বিন ১২০ লিটার, জোড়া (সবুজ ভেজা + নীল শুকনো)'], u: U.pair, q: 24 },
      { id: 'P37', t: ['Big bins behind the kitchen: 240 L × 2 + 1,100 L × 1', 'রান্নাঘরের পিছনে বড় বিন: ২৪০ লিটার × ২ + ১,১০০ লিটার × ১'], u: U.set, q: 1 },
      { id: 'P38', t: ['Movable wash basin with foot pedal, own water tank, soap, tissue, bucket', 'পায়ে চাপা নড়ানো যায় এমন বেসিন, নিজস্ব জলের ট্যাঙ্ক, সাবান, টিস্যু, বালতি'], u: U.pc, q: 18 },
    ] },
  ],
  ask: [['How many bamboo pillars will you use, and how high?', 'কতগুলো বাঁশের পিলার দেবেন, আর কত উঁচু?'], ['How many days do you need to build?', 'তৈরি করতে কত দিন লাগবে?']],
},

/* ---------------- 02 Stage ---------------- */
{
  id: '02', no: `${MEMO}/02`, slug: 'stage', icon: 'stage', color: '#8a3f74', map: 'plan',
  t: ['Stage, truss roof, stage lights and stage décor', 'মঞ্চ, ট্রাস ছাদ, মঞ্চের আলো ও মঞ্চসজ্জা'],
  who: ['Stage builders and light vendors', 'মঞ্চ নির্মাতা ও আলোর বিক্রেতা'],
  short: ['48 × 28 ft stage, 4 ft high, open on 3 sides, with roof truss, ramp, stage lights, flowers and dignitary furniture.', '৪৮ × ২৮ ফুট মঞ্চ, ৪ ফুট উঁচু, তিন দিক খোলা, ট্রাসের ছাদ, র‍্যাম্প, মঞ্চের আলো, ফুল ও অতিথিদের আসবাব।'],
  blocks: [
    { h: ['Stage', 'মঞ্চ'], items: [
      ['On the east side of the ground, facing west. Deck 48 ft wide × 28 ft deep, 4 ft high, plywood on steel frames, black skirting, carpet.', 'মাঠের পূর্ব দিকে, পশ্চিমমুখী। মঞ্চ ৪৮ ফুট চওড়া × ২৮ ফুট গভীর, ৪ ফুট উঁচু, স্টিলের ফ্রেমে প্লাইউড, কালো স্কার্টিং, কার্পেট।'],
      ['Orchestra riser at the back: 30 × 9 ft, 1 ft higher than the deck. Backstage strip 10 ft deep behind the LED wall, at deck height.', 'পিছনে বাজনার জন্য উঁচু মঞ্চ: ৩০ × ৯ ফুট, মঞ্চের থেকে ১ ফুট উঁচু। LED দেওয়ালের পিছনে মঞ্চের সমান উচ্চতায় ১০ ফুট গভীর ব্যাকস্টেজ।'],
      ['Open on three sides. Steps with railing at both front corners. Back ramp 1:8, about 32 ft long and 5 ft wide, with railing and carpet, from the red carpet.', 'তিন দিক খোলা। সামনের দুই কোণে রেলিং সহ সিঁড়ি। লাল কার্পেট থেকে পিছনের র‍্যাম্প ১:৮ ঢাল, প্রায় ৩২ ফুট লম্বা ও ৫ ফুট চওড়া, রেলিং ও কার্পেট সহ।'],
      ['Roof: ground-support box truss 68 × 34 ft, roof sheet at 30 ft. The front truss must carry the line-array speakers (ask the sound vendor for the weight).', 'ছাদ: মাটিতে দাঁড়ানো বক্স ট্রাস ৬৮ × ৩৪ ফুট, ৩০ ফুট উঁচুতে ছাদের শিট। সামনের ট্রাসে লাইন-অ্যারে স্পিকার ঝুলবে (ওজন সাউন্ডের বিক্রেতার কাছ থেকে জেনে নিন)।'],
      ['Main LED wall 12 × 5 m stands behind the deck (separate RFQ 03). Side flats either side of the LED and a front fascia with printed flex (we give the design).', '১২ × ৫ মিটারের প্রধান LED দেওয়াল মঞ্চের পিছনে থাকবে (আলাদা RFQ ০৩)। LED-র দুপাশে সাইড ফ্ল্যাট আর সামনে প্রিন্ট করা ফ্লেক্সের ফেসিয়া (নকশা আমরা দেব)।'],
      ['A 9 ft free strip in front of the stage for photographers, with a low barricade.', 'মঞ্চের সামনে ফটোগ্রাফারদের জন্য ৯ ফুট ফাঁকা জায়গা, নিচু ব্যারিকেড সহ।'],
    ] },
    { h: ['Stage lights', 'মঞ্চের আলো'], items: [
      ['24 LED PAR (RGBW), 8 beam moving heads, 4 wash moving heads, 4 blinders, 2 follow spots with operators, a low hazer, a DMX console with an operator.', '২৪টি LED PAR (RGBW), ৮টি বিম মুভিং হেড, ৪টি ওয়াশ মুভিং হেড, ৪টি ব্লাইন্ডার, অপারেটর সহ ২টি ফলো স্পট, হালকা হেজার, অপারেটর সহ DMX কনসোল।'],
      ['Warm white front light on the speakers’ faces so they look good on camera and on the LED.', 'বক্তাদের মুখে উষ্ণ-সাদা সামনের আলো, যাতে ক্যামেরায় আর LED-তে ভালো দেখায়।'],
    ] },
    { h: ['Stage furniture and flowers', 'মঞ্চের আসবাব ও ফুল'], items: [
      ['15 dignitary chairs or sofas, 4 centre tables, 1 wooden lectern, 1 brass lamp stand (5 ft) with oil and wicks for lighting the lamp.', '১৫টি অতিথি চেয়ার বা সোফা, ৪টি সেন্টার টেবিল, ১টি কাঠের লেকটার্ন, প্রদীপ জ্বালানোর জন্য তেল ও সলতে সহ ১টি পিতলের প্রদীপ-স্ট্যান্ড (৫ ফুট)।'],
      ['Fresh flowers on the stage front edge, lectern and lamp stand. Green room set-up in the AVD building: 2 lit mirrors, 10 chairs, 2 tables, 1 clothes rack.', 'মঞ্চের সামনের ধারে, লেকটার্নে ও প্রদীপে টাটকা ফুল। AVD ভবনে গ্রিন রুম: আলো দেওয়া ২টি আয়না, ১০টি চেয়ার, ২টি টেবিল, ১টি জামা রাখার র‍্যাক।'],
    ] },
  ],
  parts: [
    { t: ['A. Structure', 'ক. কাঠামো'], lines: [
      { id: 'S01', t: ['Stage deck 48 × 28 ft, 4 ft high, steel frame, plywood, skirting, carpet', 'মঞ্চ ৪৮ × ২৮ ফুট, ৪ ফুট উঁচু, স্টিলের ফ্রেম, প্লাইউড, স্কার্টিং, কার্পেট'], u: U.sqft, q: 1344 },
      { id: 'S02', t: ['Orchestra riser 30 × 9 ft (1 ft above the deck)', 'বাজনার উঁচু মঞ্চ ৩০ × ৯ ফুট (মঞ্চ থেকে ১ ফুট উঁচু)'], u: U.sqft, q: 270 },
      { id: 'S03', t: ['Backstage strip 48 × 10 ft at deck height', 'ব্যাকস্টেজ ৪৮ × ১০ ফুট, মঞ্চের সমান উঁচু'], u: U.sqft, q: 480 },
      { id: 'S04', t: ['Front steps with railing (2) + back ramp 32 × 5 ft with railing and carpet', 'রেলিং সহ সামনের সিঁড়ি (২টি) + রেলিং ও কার্পেট সহ পিছনের র‍্যাম্প ৩২ × ৫ ফুট'], u: U.lump, q: 1 },
      { id: 'S05', t: ['Box truss roof 68 × 34 ft, roof sheet at 30 ft, front truss for line array', 'বক্স ট্রাসের ছাদ ৬৮ × ৩৪ ফুট, ৩০ ফুটে ছাদের শিট, লাইন-অ্যারের জন্য সামনের ট্রাস'], u: U.lump, q: 1 },
      { id: 'S06', t: ['Side flats + front fascia with printed flex (we give the design)', 'সাইড ফ্ল্যাট + সামনের ফেসিয়া, প্রিন্ট করা ফ্লেক্স সহ (নকশা আমাদের)'], u: U.sqft, q: 512 },
      { id: 'S07', t: ['Low barricade in front of the stage', 'মঞ্চের সামনে নিচু ব্যারিকেড'], u: U.rft, q: 60 },
    ] },
    { t: ['B. Stage lights', 'খ. মঞ্চের আলো'], lines: [
      { id: 'S08', t: ['Light package as above (PARs, moving heads, blinders, hazer, front light, console)', 'উপরের মতো আলোর প্যাকেজ (PAR, মুভিং হেড, ব্লাইন্ডার, হেজার, সামনের আলো, কনসোল)'], u: U.day, q: 1 },
      { id: 'S09', t: ['Follow spot with operator', 'অপারেটর সহ ফলো স্পট'], u: U.pc, q: 2 },
      { id: 'S10', t: ['Light operator + crew, rehearsal on 9 January evening', 'আলোর অপারেটর ও কর্মী, ৯ জানুয়ারি সন্ধ্যায় মহড়া'], u: U.lump, q: 1 },
    ] },
    { t: ['C. Furniture and flowers', 'গ. আসবাব ও ফুল'], lines: [
      { id: 'S11', t: ['Dignitary chair or sofa on stage', 'মঞ্চে অতিথিদের চেয়ার বা সোফা'], u: U.pc, q: 15 },
      { id: 'S12', t: ['Centre table with cloth', 'কাপড় সহ সেন্টার টেবিল'], u: U.pc, q: 4 },
      { id: 'S13', t: ['Wooden lectern + brass lamp stand with oil and wicks', 'কাঠের লেকটার্ন + তেল-সলতে সহ পিতলের প্রদীপ-স্ট্যান্ড'], u: U.set, q: 1 },
      { id: 'S14', t: ['Fresh flowers: stage front, lectern, lamp, dignitary tables', 'টাটকা ফুল: মঞ্চের সামনে, লেকটার্ন, প্রদীপ, অতিথিদের টেবিল'], u: U.lump, q: 1 },
      { id: 'S15', t: ['Green room set-up in the AVD building (mirrors, chairs, tables, rack)', 'AVD ভবনে গ্রিন রুম (আয়না, চেয়ার, টেবিল, র‍্যাক)'], u: U.lump, q: 1 },
    ] },
  ],
},

/* ---------------- 03 LED ---------------- */
{
  id: '03', no: `${MEMO}/03`, slug: 'led', icon: 'screen', color: '#2f5d9e', map: 'plan',
  t: ['LED screens: main wall, side screens and repeat screens', 'LED স্ক্রিন: প্রধান দেওয়াল, পাশের স্ক্রিন ও রিপিট স্ক্রিন'],
  who: ['LED screen rental firms', 'LED স্ক্রিন ভাড়া দেওয়ার সংস্থা'],
  short: ['Main LED 12 × 5 m (P3.9 outdoor), 2 side screens 4 × 2.5 m with live camera, 2 repeat screens 3 × 2 m for the back rows.', 'প্রধান LED ১২ × ৫ মিটার (P3.9 আউটডোর), লাইভ ক্যামেরা সহ ২টি পাশের স্ক্রিন ৪ × ২.৫ মিটার, পিছনের সারির জন্য ২টি রিপিট স্ক্রিন ৩ × ২ মিটার।'],
  blocks: [
    { h: ['Main LED wall', 'প্রধান LED দেওয়াল'], items: [
      ['12 m wide × 5 m high (39.4 × 16.4 ft) = 24 × 10 cabinets of 500 × 500 mm, about 646 sq ft, behind the stage deck.', '১২ মিটার চওড়া × ৫ মিটার উঁচু (৩৯.৪ × ১৬.৪ ফুট) = ৫০০ × ৫০০ মিমি-র ২৪ × ১০টি ক্যাবিনেট, প্রায় ৬৪৬ বর্গফুট, মঞ্চের পিছনে।'],
      ['Pixel pitch P3.9 outdoor (P4.8 also accepted, say which). At least 4,500 nits so it reads in noon sun. IP65. Refresh rate at least 3,840 Hz so it does not flicker on camera.', 'পিক্সেল পিচ P3.9 আউটডোর (P4.8-ও চলবে, কোনটা দেবেন লিখুন)। অন্তত ৪,৫০০ নিট, যাতে দুপুরের রোদেও পড়া যায়। IP65। রিফ্রেশ রেট অন্তত ৩,৮৪০ Hz, যাতে ক্যামেরায় কাঁপে না।'],
      ['Bottom edge 8 ft above the ground, top edge about 24.4 ft. Ground-stacked or flown on your own truss.', 'নীচের ধার মাটি থেকে ৮ ফুট উপরে, উপরের ধার প্রায় ২৪.৪ ফুট। মাটিতে দাঁড় করানো বা নিজের ট্রাসে ঝোলানো।'],
    ] },
    { h: ['Side screens and repeat screens', 'পাশের স্ক্রিন ও রিপিট স্ক্রিন'], items: [
      ['Two side screens 4 × 2.5 m (P3.9 outdoor) on truss towers at the two front corners of the stage, bottom 10 ft. They show the live camera.', 'মঞ্চের সামনের দুই কোণে ট্রাস টাওয়ারে ২টি পাশের স্ক্রিন ৪ × ২.৫ মিটার (P3.9 আউটডোর), নীচের ধার ১০ ফুট। এতে লাইভ ক্যামেরা দেখাবে।'],
      ['Two repeat (extender) screens 3 × 2 m in the middle of the hall, bottom 14 ft, facing the back rows, on stands or hung from the pandal.', 'হলের মাঝখানে ২টি রিপিট (এক্সটেন্ডার) স্ক্রিন ৩ × ২ মিটার, নীচের ধার ১৪ ফুট, পিছনের সারির দিকে মুখ করে, স্ট্যান্ডে বা প্যান্ডেল থেকে ঝোলানো।'],
    ] },
    { h: ['Control, camera and power', 'কন্ট্রোল, ক্যামেরা ও বিদ্যুৎ'], items: [
      ['Processor (Novastar or equal), video switcher with at least 4 inputs, spare cabinets, all cables. A laptop with an operator for our videos, slides and the sponsor loop.', 'প্রসেসর (নোভাস্টার বা সমমানের), অন্তত ৪টি ইনপুট সহ ভিডিও সুইচার, বাড়তি ক্যাবিনেট, সব তার। আমাদের ভিডিও, স্লাইড আর স্পনসরদের লুপ চালানোর জন্য অপারেটর সহ ল্যাপটপ।'],
      ['2 HD cameras with operators and a vision mixer for the live feed to all screens. Give us the recording.', 'সব স্ক্রিনে লাইভ দেখানোর জন্য অপারেটর সহ ২টি HD ক্যামেরা ও ভিশন মিক্সার। রেকর্ডিং আমাদের দিতে হবে।'],
      ['Bring your own silent generator for the LED, with fuel and an operator. Rehearsal on 9 January evening. Running time 10 January, 7 AM to 10:30 PM.', 'LED-র জন্য নিজের সাইলেন্ট জেনারেটর, জ্বালানি ও অপারেটর সহ। ৯ জানুয়ারি সন্ধ্যায় মহড়া। চলবে ১০ জানুয়ারি সকাল ৭টা থেকে রাত সাড়ে ১০টা।'],
    ] },
  ],
  parts: [
    { t: ['A. Screens (rate per sq ft for the day)', 'ক. স্ক্রিন (সারাদিনের জন্য বর্গফুট প্রতি রেট)'], lines: [
      { id: 'L01', t: ['Main LED wall 12 × 5 m, P3.9 outdoor, 4,500+ nits, IP65', 'প্রধান LED দেওয়াল ১২ × ৫ মি, P3.9 আউটডোর, ৪,৫০০+ নিট, IP65'], u: U.sqft, q: 646 },
      { id: 'L02', t: ['Side screens 2 × (4 × 2.5 m), P3.9 outdoor', 'পাশের স্ক্রিন ২ × (৪ × ২.৫ মি), P3.9 আউটডোর'], u: U.sqft, q: 215 },
      { id: 'L03', t: ['Repeat screens 2 × (3 × 2 m) for the back rows', 'পিছনের সারির জন্য রিপিট স্ক্রিন ২ × (৩ × ২ মি)'], u: U.sqft, q: 129 },
    ] },
    { t: ['B. Structure, control, camera, power', 'খ. কাঠামো, কন্ট্রোল, ক্যামেরা, বিদ্যুৎ'], lines: [
      { id: 'L04', t: ['Truss towers for side screens + stands for repeat screens', 'পাশের স্ক্রিনের ট্রাস টাওয়ার + রিপিট স্ক্রিনের স্ট্যান্ড'], u: U.lump, q: 1 },
      { id: 'L05', t: ['Processor, switcher, spare cabinets, cables, playback laptop with operator', 'প্রসেসর, সুইচার, বাড়তি ক্যাবিনেট, তার, অপারেটর সহ প্লেব্যাক ল্যাপটপ'], u: U.lump, q: 1 },
      { id: 'L06', t: ['Live camera set: 2 HD cameras + operators + vision mixer, recording given to us', 'লাইভ ক্যামেরা: ২টি HD ক্যামেরা + অপারেটর + ভিশন মিক্সার, রেকর্ডিং আমাদের'], u: U.day, q: 1 },
      { id: 'L07', t: ['Silent generator for the LED with fuel and operator', 'জ্বালানি ও অপারেটর সহ LED-র সাইলেন্ট জেনারেটর'], u: U.day, q: 1 },
    ] },
  ],
},

/* ---------------- 04 Sound ---------------- */
{
  id: '04', no: `${MEMO}/04`, slug: 'sound', icon: 'speaker', color: '#1f7a52', map: 'sound',
  t: ['Sound system for the stage and the whole campus', 'মঞ্চ ও পুরো ক্যাম্পাসের সাউন্ড সিস্টেম'],
  who: ['Sound system vendors', 'সাউন্ড সিস্টেমের বিক্রেতা'],
  short: ['Line array for the show, mixer, wireless and extender mics, plus speaker boxes across the campus (zones Z1–Z11) for songs and announcements.', 'অনুষ্ঠানের জন্য লাইন অ্যারে, মিক্সার, ওয়্যারলেস ও এক্সটেন্ডার মাইক, আর গান ও ঘোষণার জন্য পুরো ক্যাম্পাসে স্পিকার বক্স (জোন Z1–Z11)।'],
  blocks: [
    { h: ['Main sound for the stage', 'মঞ্চের প্রধান সাউন্ড'], items: [
      ['Line array: 2 hangs of 8 boxes (dual 10 or 12 inch), flown from the stage front truss, and 8 subwoofers (dual 18 inch) on the ground. Brands like JBL VTX, L-Acoustics, d&b, RCF, Martin or equal. Write your brand and model.', 'লাইন অ্যারে: মঞ্চের সামনের ট্রাসে দুদিকে ৮টি করে বক্স (ডুয়াল ১০ বা ১২ ইঞ্চি), মাটিতে ৮টি সাবউফার (ডুয়াল ১৮ ইঞ্চি)। JBL VTX, L-Acoustics, d&b, RCF, Martin বা সমমানের। আপনার ব্র্যান্ড ও মডেল লিখুন।'],
      ['4 front fills and 2 out-fills. 2 delay towers in the middle of the hall (D1, D2 on the plan), 4 boxes each, time-aligned, so the back rows hear clearly without making the front too loud.', '৪টি ফ্রন্ট ফিল ও ২টি আউট-ফিল। হলের মাঝখানে ২টি ডিলে টাওয়ার (নকশায় D1, D2), প্রতিটিতে ৪টি বক্স, সময় মিলিয়ে, যাতে সামনে বেশি জোর না করেই পিছনের সারি পরিষ্কার শোনে।'],
      ['Stage: 8 monitor wedges (15 inch) and 1 pair of side fills.', 'মঞ্চে: ৮টি মনিটর ওয়েজ (১৫ ইঞ্চি) ও ১ জোড়া সাইড ফিল।'],
      ['Mixer: digital console with 32 or more channels and a stage box at the sound desk (FOH, middle of the hall), plus 1 small spare mixer.', 'মিক্সার: হলের মাঝখানে সাউন্ড ডেস্কে (FOH) ৩২ বা তার বেশি চ্যানেলের ডিজিটাল কনসোল ও স্টেজ বক্স, আর ১টি ছোট বাড়তি মিক্সার।'],
    ] },
    { h: ['Mics', 'মাইক'], items: [
      ['8 wireless handheld (digital UHF, Shure or Sennheiser), 4 wireless lapel or headset, 2 gooseneck mics on the lectern, 12 wired vocal mics with stands, 1 instrument mic kit (drums, 6 instrument mics, 8 DI boxes).', '৮টি ওয়্যারলেস হ্যান্ডহেল্ড (ডিজিটাল UHF, শিওর বা সেনহাইজার), ৪টি ওয়্যারলেস ল্যাপেল বা হেডসেট, লেকটার্নে ২টি গুজনেক মাইক, স্ট্যান্ড সহ ১২টি তারওয়ালা ভোকাল মাইক, ১টি বাজনার মাইক কিট (ড্রাম, ৬টি বাজনার মাইক, ৮টি DI বক্স)।'],
      ['2 extender (roaming) wireless mics that work anywhere in the hall, for anchors and the audience, with antenna distribution.', 'হলের যে কোনো জায়গা থেকে চলবে এমন ২টি এক্সটেন্ডার (ঘোরানো) ওয়্যারলেস মাইক, সঞ্চালক ও দর্শকদের জন্য, অ্যান্টেনা ডিস্ট্রিবিউশন সহ।'],
      ['2 paging mic stations (help desk and sound desk) that can announce on any zone or on all zones.', '২টি পেজিং মাইক (সাহায্য কেন্দ্র ও সাউন্ড ডেস্কে), যা দিয়ে যে কোনো জোনে বা সব জোনে একসঙ্গে ঘোষণা করা যাবে।'],
    ] },
    { h: ['Speaker boxes across the campus (zones)', 'পুরো ক্যাম্পাসে স্পিকার বক্স (জোন)'], items: [
      ['Songs play softly all day, and announcements go out on top (the music dips when someone speaks). Each zone has its own volume. 100 V line or powered speakers, with a zone mixer or matrix.', 'সারাদিন আস্তে গান চলবে, আর ঘোষণা তার উপরে শোনা যাবে (কেউ কথা বললে গান নিজে থেকে কমে যাবে)। প্রতিটি জোনের আলাদা ভলিউম। ১০০ V লাইন বা পাওয়ার্ড স্পিকার, জোন মিক্সার বা ম্যাট্রিক্স সহ।'],
      ['Z1 gate, entry pen and registration stalls outside: 4 · Z2 stall walkway: 4 · Z3 food court and live counters: 4 · Z4 kids zone (low volume): 2 · Z5 games pitch: 2 · Z6 toilets and photo wall: 2 · Z7 flag dais and lawn: 2 · Z8 kitchen and pick-up (announcements only): 1 · Z9 green room in the AVD building (stage feed): 1 · Z10 campus road to the East Gate, about every 60 m, and the arch: 5 · Z11 campus road to the West Gate and the arch: 4. Total about 31 boxes.', 'Z1 গেট, প্রবেশ-ঘের ও বাইরের রেজিস্ট্রেশন স্টল: ৪ · Z2 স্টলের রাস্তা: ৪ · Z3 খাবারের জায়গা ও লাইভ কাউন্টার: ৪ · Z4 শিশুদের জায়গা (কম ভলিউম): ২ · Z5 খেলার মাঠ: ২ · Z6 শৌচাগার ও ফটো ওয়াল: ২ · Z7 পতাকা-মঞ্চ ও লন: ২ · Z8 রান্নাঘর ও পিক-আপ (শুধু ঘোষণা): ১ · Z9 AVD ভবনের গ্রিন রুম (মঞ্চের আওয়াজ): ১ · Z10 পূর্ব গেট পর্যন্ত ক্যাম্পাসের রাস্তা, প্রায় প্রতি ৬০ মিটারে, আর তোরণ: ৫ · Z11 পশ্চিম গেট পর্যন্ত রাস্তা ও তোরণ: ৪। মোট প্রায় ৩১টি বক্স।'],
      ['Flag hoisting at the dais: national anthem played clearly on Z7.', 'পতাকা-মঞ্চে পতাকা তোলার সময় Z7-এ জাতীয় সংগীত পরিষ্কার বাজবে।'],
    ] },
    { h: ['Loudness (decibel) and rules', 'আওয়াজের মাত্রা (ডেসিবেল) ও নিয়ম'], items: [
      ['Music show: about 95–100 dB(A) at the sound desk, never above 100 dB(A) averaged over 15 minutes. Speeches: 80–85 dB(A). Campus zone boxes: 70–75 dB(A) at 3 m. Kids zone: 65 dB(A) or less.', 'গানের অনুষ্ঠান: সাউন্ড ডেস্কে প্রায় ৯৫–১০০ dB(A), ১৫ মিনিটের গড়ে কখনও ১০০ dB(A)-র বেশি নয়। বক্তৃতা: ৮০–৮৫ dB(A)। ক্যাম্পাসের জোন বক্স: ৩ মিটার দূরে ৭০–৭৫ dB(A)। শিশুদের জায়গা: ৬৫ dB(A) বা কম।'],
      ['Follow the West Bengal Pollution Control Board rules: sound limiter fitted, and all sound off by 10 PM. Flats are just behind the north wall.', 'পশ্চিমবঙ্গ দূষণ নিয়ন্ত্রণ পর্ষদের নিয়ম মানতে হবে: সাউন্ড লিমিটার লাগানো থাকবে, আর রাত ১০টার মধ্যে সব আওয়াজ বন্ধ। উত্তরের দেওয়ালের ঠিক পিছনেই ফ্ল্যাট।'],
      ['Sound check 9 January, 5–9 PM, and 10 January from 7 AM. The singer’s team will use this system. Record the whole programme and give it to us.', '৯ জানুয়ারি বিকেল ৫টা থেকে রাত ৯টা আর ১০ জানুয়ারি সকাল ৭টা থেকে সাউন্ড চেক। গায়কের দলও এই সিস্টেমই ব্যবহার করবে। পুরো অনুষ্ঠান রেকর্ড করে আমাদের দিতে হবে।'],
    ] },
  ],
  parts: [
    { t: ['A. Main sound', 'ক. প্রধান সাউন্ড'], lines: [
      { id: 'D01', t: ['Line array 2 × 8 boxes + 8 subwoofers, amps, processor (write brand)', 'লাইন অ্যারে ২ × ৮ বক্স + ৮ সাবউফার, অ্যাম্প, প্রসেসর (ব্র্যান্ড লিখুন)'], u: U.day, q: 1 },
      { id: 'D02', t: ['Front fills (4) + out-fills (2)', 'ফ্রন্ট ফিল (৪) + আউট-ফিল (২)'], u: U.set, q: 1 },
      { id: 'D03', t: ['Delay tower with 4 boxes, time-aligned (D1, D2)', '৪ বক্সের ডিলে টাওয়ার, সময় মেলানো (D1, D2)'], u: U.pc, q: 2 },
      { id: 'D04', t: ['Stage monitors: 8 wedges + 1 pair side fills', 'মঞ্চের মনিটর: ৮টি ওয়েজ + ১ জোড়া সাইড ফিল'], u: U.set, q: 1 },
      { id: 'D05', t: ['Digital mixer 32+ channels with stage box + spare small mixer', 'স্টেজ বক্স সহ ৩২+ চ্যানেলের ডিজিটাল মিক্সার + ছোট বাড়তি মিক্সার'], u: U.set, q: 1 },
    ] },
    { t: ['B. Mics', 'খ. মাইক'], lines: [
      { id: 'D06', t: ['Wireless handheld mic (digital UHF)', 'ওয়্যারলেস হ্যান্ডহেল্ড মাইক (ডিজিটাল UHF)'], u: U.pc, q: 8 },
      { id: 'D07', t: ['Wireless lapel or headset mic', 'ওয়্যারলেস ল্যাপেল বা হেডসেট মাইক'], u: U.pc, q: 4 },
      { id: 'D08', t: ['Gooseneck lectern mic', 'লেকটার্নের গুজনেক মাইক'], u: U.pc, q: 2 },
      { id: 'D09', t: ['Wired vocal mic with stand', 'স্ট্যান্ড সহ তারওয়ালা ভোকাল মাইক'], u: U.pc, q: 12 },
      { id: 'D10', t: ['Instrument mic kit (drums, 6 mics, 8 DI)', 'বাজনার মাইক কিট (ড্রাম, ৬ মাইক, ৮ DI)'], u: U.set, q: 1 },
      { id: 'D11', t: ['Extender (roaming) wireless mic with antenna distribution', 'অ্যান্টেনা ডিস্ট্রিবিউশন সহ এক্সটেন্ডার (ঘোরানো) ওয়্যারলেস মাইক'], u: U.pc, q: 2 },
      { id: 'D12', t: ['Paging mic station (help desk, sound desk)', 'পেজিং মাইক (সাহায্য কেন্দ্র, সাউন্ড ডেস্ক)'], u: U.pc, q: 2 },
    ] },
    { t: ['C. Campus zones', 'গ. ক্যাম্পাসের জোন'], lines: [
      { id: 'D13', t: ['Zone speaker box (column or horn) fixed on pole or wall, Z1–Z11', 'খুঁটি বা দেওয়ালে লাগানো জোন স্পিকার বক্স (কলাম বা হর্ন), Z1–Z11'], u: U.pc, q: 31 },
      { id: 'D14', t: ['Zone mixer/matrix, amplifiers, music player, auto music dip, cables', 'জোন মিক্সার/ম্যাট্রিক্স, অ্যাম্প, গান চালানোর যন্ত্র, গান নিজে থেকে কমার ব্যবস্থা, তার'], u: U.lump, q: 1 },
    ] },
    { t: ['D. Crew, power and extras', 'ঘ. কর্মী, বিদ্যুৎ ও অন্যান্য'], lines: [
      { id: 'D15', t: ['Sound engineer (FOH) + monitor engineer + 3 technicians, sound check 9 and 10 Jan', 'সাউন্ড ইঞ্জিনিয়ার (FOH) + মনিটর ইঞ্জিনিয়ার + ৩ জন টেকনিশিয়ান, ৯ ও ১০ জানুয়ারি সাউন্ড চেক'], u: U.lump, q: 1 },
      { id: 'D16', t: ['Silent generator for sound (clean power), fuel and operator', 'সাউন্ডের জন্য সাইলেন্ট জেনারেটর (পরিষ্কার বিদ্যুৎ), জ্বালানি ও অপারেটর'], u: U.day, q: 1 },
      { id: 'D17', t: ['Recording of the whole programme, given to us', 'পুরো অনুষ্ঠানের রেকর্ডিং, আমাদের দেওয়া হবে'], u: U.lump, q: 1 },
      { id: 'D18', t: ['Walkie-talkie set for stage, sound, light and organisers', 'মঞ্চ, সাউন্ড, আলো ও আয়োজকদের জন্য ওয়াকি-টকি'], u: U.pc, q: 12 },
    ] },
  ],
},

/* ---------------- 05 Food ---------------- */
{
  id: '05', no: `${MEMO}/05`, slug: 'food', icon: 'food', color: '#c27c12', map: 'plan',
  t: ['Food and catering (full catering, cook team or serving team)', 'খাবার ও ক্যাটারিং (পুরো ক্যাটারিং, রান্নার দল বা পরিবেশনের দল)'],
  who: ['Caterers, cook teams (thakur) and serving teams', 'ক্যাটারার, রান্নার দল (ঠাকুর) ও পরিবেশনের দল'],
  short: ['Breakfast, lunch, evening snacks and dinner for about 1,100, 10 live counters, and packets for drivers and crew. Quote full catering, or only cooking, or only serving.', 'প্রায় ১,১০০ জনের জলখাবার, দুপুরের খাবার, বিকেলের টিফিন ও রাতের খাবার, ১০টি লাইভ কাউন্টার, আর ড্রাইভার ও কর্মীদের প্যাকেট। পুরো ক্যাটারিং, বা শুধু রান্না, বা শুধু পরিবেশনের রেট দিন।'],
  blocks: [
    { h: ['Meal times and how food is served', 'খাওয়ার সময় ও কীভাবে পরিবেশন'], items: [
      ['Welcome breakfast and tea: 8:00–10:30 AM. Lunch: 12:30–3:30 PM in two waves (12:30 and 2:00). Evening snacks and tea: 4:30–6:00 PM. Dinner: 8:00–10:00 PM.', 'স্বাগত জলখাবার ও চা: সকাল ৮টা–সাড়ে ১০টা। দুপুরের খাবার: সাড়ে ১২টা–সাড়ে ৩টা, দুই দফায় (সাড়ে ১২টা ও ২টো)। বিকেলের টিফিন ও চা: সাড়ে ৪টা–৬টা। রাতের খাবার: রাত ৮টা–১০টা।'],
      ['Waiters serve at the tables all day (the programme never stops for lunch). 3 buffet rows side by side: Non-veg 1 · Veg · Non-veg 2, each 28 ft long, served from behind, refilled from a staff aisle that runs into the kitchen.', 'সারাদিন ওয়েটাররা টেবিলে খাবার দেবেন (খাওয়ার জন্য অনুষ্ঠান থামবে না)। পাশাপাশি ৩টি বুফে সারি: আমিষ ১ · নিরামিষ · আমিষ ২, প্রতিটি ২৮ ফুট লম্বা, পিছন থেকে পরিবেশন, রান্নাঘরে যাওয়া কর্মীদের রাস্তা দিয়ে ভরানো।'],
      ['10 live counters (8 ft each) along the north wall: paan, ice cream, live pizza, fuchka × 2, snacks × 2, water and soft drinks, tea and coffee × 2.', 'উত্তরের দেওয়াল বরাবর ১০টি লাইভ কাউন্টার (প্রতিটি ৮ ফুট): পান, আইসক্রিম, লাইভ পিৎজা, ফুচকা × ২, স্ন্যাকস × ২, জল ও ঠান্ডা পানীয়, চা ও কফি × ২।'],
      ['Closed kitchen 32 × 60 ft is built by the pandal vendor. Commercial gas cylinders in a cage outside. No open flame inside the pandal.', '৩২ × ৬০ ফুটের বন্ধ রান্নাঘর প্যান্ডেলের বিক্রেতা বানাবেন। বাণিজ্যিক গ্যাস সিলিন্ডার বাইরে খাঁচায়। প্যান্ডেলের ভিতরে খোলা আগুন নয়।'],
    ] },
    { h: ['Menu (you may suggest changes)', 'মেনু (বদলের পরামর্শ দিতে পারেন)'], items: [
      ['Breakfast: luchi (4), cholar dal or aloor dom, 1 sweet (sandesh or rosogolla), tea or coffee.', 'জলখাবার: লুচি (৪টি), ছোলার ডাল বা আলুর দম, ১টি মিষ্টি (সন্দেশ বা রসগোল্লা), চা বা কফি।'],
      ['Lunch Menu A: basanti pulao or white rice, moong dal, begun bhaja, mixed vegetable, fish (bhetki paturi or rui kalia), mutton kosha, chutney, papad, salad, rosogolla, mishti doi. Menu B: same, with chicken instead of mutton.', 'দুপুরের মেনু A: বাসন্তী পোলাও বা সাদা ভাত, মুগ ডাল, বেগুন ভাজা, মিক্সড ভেজ, মাছ (ভেটকি পাতুরি বা রুই কালিয়া), মাটন কষা, চাটনি, পাঁপড়, স্যালাড, রসগোল্লা, মিষ্টি দই। মেনু B: একই, মাটনের বদলে চিকেন।'],
      ['Veg lunch: same, with paneer and chhanar dalna instead of fish and meat.', 'নিরামিষ দুপুরের খাবার: একই, মাছ-মাংসের বদলে পনির ও ছানার ডালনা।'],
      ['Evening snacks: fish fry or veg chop, 1 sweet, tea or coffee.', 'বিকেলের টিফিন: ফিশ ফ্রাই বা ভেজ চপ, ১টি মিষ্টি, চা বা কফি।'],
      ['Dinner: fried rice or pulao, chicken kosha or chilli chicken, paneer butter masala, naan or luchi, salad, 1 sweet.', 'রাতের খাবার: ফ্রায়েড রাইস বা পোলাও, চিকেন কষা বা চিলি চিকেন, পনির বাটার মশলা, নান বা লুচি, স্যালাড, ১টি মিষ্টি।'],
      ['Packets (sealed boxes), handed out at R1 and R6 against a token: breakfast packet, lunch packet (rice, dal, sabji, egg or chicken curry), dinner packet. About 150 drivers + 120 crew.', 'প্যাকেট (বন্ধ বাক্সে), টোকেন দেখে R1 ও R6-এ দেওয়া হবে: জলখাবারের প্যাকেট, দুপুরের প্যাকেট (ভাত, ডাল, সবজি, ডিম বা চিকেন কারি), রাতের প্যাকেট। প্রায় ১৫০ ড্রাইভার + ১২০ কর্মী।'],
    ] },
    { h: ['Must have', 'অবশ্যই চাই'], items: [
      ['FSSAI licence. Clean uniform, caps and gloves for all staff. Food tasting for the committee about one week before.', 'FSSAI লাইসেন্স। সব কর্মীর পরিষ্কার পোশাক, টুপি ও গ্লাভস। প্রায় এক সপ্তাহ আগে কমিটির জন্য খাবার চেখে দেখার ব্যবস্থা।'],
      ['Eco-friendly plates and cups (areca or sal leaf plates, paper or clay cups, wooden spoons). No single-use plastic.', 'পরিবেশবান্ধব থালা ও কাপ (সুপারি বা শালপাতার থালা, কাগজ বা মাটির কাপ, কাঠের চামচ)। একবার-ব্যবহারের প্লাস্টিক নয়।'],
      ['The cook team and the serving team can be the same firm or two different firms. Quote any part.', 'রান্নার দল আর পরিবেশনের দল একই সংস্থা হতে পারে, আবার আলাদাও হতে পারে। যে কোনো অংশের রেট দিন।'],
    ] },
  ],
  parts: [
    { t: ['A. Full catering: cooking + serving (rate per head per meal)', 'ক. পুরো ক্যাটারিং: রান্না + পরিবেশন (প্রতি বেলায় মাথাপিছু রেট)'], lines: [
      { id: 'F01', t: ['Welcome breakfast + tea/coffee', 'স্বাগত জলখাবার + চা/কফি'], u: U.head, q: 1100 },
      { id: 'F02', t: ['Lunch, Menu A (with mutton)', 'দুপুরের খাবার, মেনু A (মাটন সহ)'], u: U.head, q: 950 },
      { id: 'F03', t: ['Lunch, Menu B (with chicken instead of mutton)', 'দুপুরের খাবার, মেনু B (মাটনের বদলে চিকেন)'], u: U.head, q: 950 },
      { id: 'F04', t: ['Veg lunch (paneer, chhanar dalna)', 'নিরামিষ দুপুরের খাবার (পনির, ছানার ডালনা)'], u: U.head, q: 150 },
      { id: 'F05', t: ['Evening snacks + tea/coffee', 'বিকেলের টিফিন + চা/কফি'], u: U.head, q: 1100 },
      { id: 'F06', t: ['Dinner', 'রাতের খাবার'], u: U.head, q: 1000 },
      { id: 'F07', t: ['Live counter, staffed all day (say what you serve): paan, ice cream, pizza, fuchka ×2, snacks ×2, water & soft drinks, tea & coffee ×2', 'লাইভ কাউন্টার, সারাদিন লোক সহ (কী দেবেন লিখুন): পান, আইসক্রিম, পিৎজা, ফুচকা ×২, স্ন্যাকস ×২, জল ও ঠান্ডা পানীয়, চা ও কফি ×২'], u: U.cnt, q: 10 },
      { id: 'F08', t: ['Packaged drinking water 500 ml', 'প্যাকেট করা খাবার জল ৫০০ মিলি'], u: U.btl, q: 3000 },
      { id: 'F09', t: ['Drinking water jar 20 L with dispenser', 'ডিসপেন্সার সহ খাবার জলের জার ২০ লিটার'], u: U.jar, q: 60 },
    ] },
    { t: ['B. Packets for drivers and crew', 'খ. ড্রাইভার ও কর্মীদের প্যাকেট'], lines: [
      { id: 'F10', t: ['Breakfast packet', 'জলখাবারের প্যাকেট'], u: U.pkt, q: 270 },
      { id: 'F11', t: ['Lunch packet (rice, dal, sabji, egg or chicken curry)', 'দুপুরের প্যাকেট (ভাত, ডাল, সবজি, ডিম বা চিকেন কারি)'], u: U.pkt, q: 270 },
      { id: 'F12', t: ['Dinner packet', 'রাতের প্যাকেট'], u: U.pkt, q: 270 },
      { id: 'F13', t: ['Dinner packet on 9 January for volunteers and crew', '৯ জানুয়ারি স্বেচ্ছাসেবক ও কর্মীদের রাতের প্যাকেট'], u: U.pkt, q: 60 },
    ] },
    { t: ['C. Only the cook team (we buy the raw materials)', 'গ. শুধু রান্নার দল (কাঁচামাল আমরা কিনব)'], lines: [
      { id: 'F14', t: ['Head cook (thakur) + cooks + helpers for the whole day menu above', 'উপরের সারাদিনের মেনুর জন্য প্রধান রাঁধুনি (ঠাকুর) + রাঁধুনি + সাহায্যকারী'], u: U.lump, q: 1 },
      { id: 'F15', t: ['Big utensils, burners and kitchen tools (if not in the line above)', 'বড় বাসন, উনুন ও রান্নার সরঞ্জাম (উপরের লাইনে না থাকলে)'], u: U.lump, q: 1 },
    ] },
    { t: ['D. Only the serving team', 'ঘ. শুধু পরিবেশনের দল'], lines: [
      { id: 'F16', t: ['Waiter in uniform, cap and gloves (8 AM–10 PM)', 'পোশাক, টুপি ও গ্লাভস পরা ওয়েটার (সকাল ৮টা–রাত ১০টা)'], u: U.man, q: 50 },
      { id: 'F17', t: ['Buffet and counter staff', 'বুফে ও কাউন্টারের কর্মী'], u: U.man, q: 20 },
      { id: 'F18', t: ['Service supervisor', 'পরিবেশনের তত্ত্বাবধায়ক'], u: U.man, q: 3 },
      { id: 'F19', t: ['Chafing dishes, serving bowls, trays, buffet set-up', 'চেফিং ডিশ, পরিবেশনের বাটি, ট্রে, বুফে সাজানো'], u: U.lump, q: 1 },
      { id: 'F20', t: ['Eco-friendly plate + bowl + glass + spoon set', 'পরিবেশবান্ধব থালা + বাটি + গ্লাস + চামচের সেট'], u: U.set, q: 3500 },
    ] },
  ],
},

/* ---------------- 06 Security ---------------- */
{
  id: '06', no: `${MEMO}/06`, slug: 'security', icon: 'shield', color: '#2a251f', map: 'security',
  t: ['Security service and bouncers', 'নিরাপত্তা পরিষেবা ও বাউন্সার'],
  who: ['Licensed security agencies (PSARA)', 'লাইসেন্সপ্রাপ্ত নিরাপত্তা সংস্থা (PSARA)'],
  short: ['8 bouncers, 10 guards and 4 lady guards on the day at fixed posts, a supervisor, night guards for the pandal, metal detectors and walkie-talkies.', 'অনুষ্ঠানের দিন নির্দিষ্ট জায়গায় ৮ জন বাউন্সার, ১০ জন রক্ষী ও ৪ জন মহিলা রক্ষী, একজন সুপারভাইজার, প্যান্ডেলের রাতের পাহারা, মেটাল ডিটেক্টর ও ওয়াকি-টকি।'],
  blocks: [
    { h: ['Posts on the day (see the plan)', 'অনুষ্ঠানের দিনের পোস্ট (নকশা দেখুন)'], items: [
      ['G1 entry pen, QR check: 4 bouncers + 1 guard + 1 lady guard (for ladies). G2 road outside the gate and registration stalls: 2 guards. G3 stage front: 2 bouncers. G4 backstage, red carpet and green room: 1 bouncer + 1 guard.', 'G1 প্রবেশ-ঘের, QR পরীক্ষা: ৪ বাউন্সার + ১ রক্ষী + ১ মহিলা রক্ষী (মহিলাদের জন্য)। G2 গেটের বাইরের রাস্তা ও রেজিস্ট্রেশন স্টল: ২ রক্ষী। G3 মঞ্চের সামনে: ২ বাউন্সার। G4 ব্যাকস্টেজ, লাল কার্পেট ও গ্রিন রুম: ১ বাউন্সার + ১ রক্ষী।'],
      ['G5 kitchen and staff door: 1 guard. G6 stall walkway: 1 guard. G7 kids zone: 1 lady guard. G8 ladies toilets: 1 lady guard. G9 East campus gate: 2 guards. G10 West campus gate: 2 guards. G11 floating (VIPs, help desk, cash desk): 1 bouncer + the supervisor + 1 lady guard.', 'G5 রান্নাঘর ও কর্মীদের দরজা: ১ রক্ষী। G6 স্টলের রাস্তা: ১ রক্ষী। G7 শিশুদের জায়গা: ১ মহিলা রক্ষী। G8 মহিলাদের শৌচাগার: ১ মহিলা রক্ষী। G9 ক্যাম্পাসের পূর্ব গেট: ২ রক্ষী। G10 ক্যাম্পাসের পশ্চিম গেট: ২ রক্ষী। G11 ঘুরে ঘুরে (ভিআইপি, সাহায্য কেন্দ্র, টাকার ডেস্ক): ১ বাউন্সার + সুপারভাইজার + ১ মহিলা রক্ষী।'],
      ['Duty on 10 January: 7 AM to 11 PM. Night guards for the pandal and goods: 4 guards each night from 7 January to 10 January (8 PM to 8 AM).', '১০ জানুয়ারি ডিউটি: সকাল ৭টা থেকে রাত ১১টা। প্যান্ডেল ও জিনিসপত্র পাহারার জন্য ৭ থেকে ১০ জানুয়ারি প্রতি রাতে ৪ জন রক্ষী (রাত ৮টা থেকে সকাল ৮টা)।'],
    ] },
    { h: ['Must have', 'অবশ্যই চাই'], items: [
      ['PSARA licence, police-verified staff, uniform and photo ID, no alcohol on duty, polite to elders and guests.', 'PSARA লাইসেন্স, পুলিশ-যাচাই করা কর্মী, পোশাক ও ছবি দেওয়া পরিচয়পত্র, ডিউটিতে মদ নয়, প্রবীণ ও অতিথিদের সঙ্গে ভদ্র ব্যবহার।'],
      ['They let in only people with a valid QR ID card (our volunteers scan it). They work under our security in-charge.', 'শুধু বৈধ QR আইডি কার্ড থাকলেই ঢুকতে দেবেন (আমাদের স্বেচ্ছাসেবকরা স্ক্যান করবেন)। আমাদের নিরাপত্তা-প্রধানের নির্দেশে কাজ করবেন।'],
    ] },
  ],
  parts: [
    { t: ['A. On 10 January (7 AM–11 PM)', 'ক. ১০ জানুয়ারি (সকাল ৭টা–রাত ১১টা)'], lines: [
      { id: 'X01', t: ['Bouncer (black uniform)', 'বাউন্সার (কালো পোশাক)'], u: U.man, q: 8 },
      { id: 'X02', t: ['Security guard (male, uniform)', 'নিরাপত্তারক্ষী (পুরুষ, পোশাক সহ)'], u: U.man, q: 10 },
      { id: 'X03', t: ['Lady security guard', 'মহিলা নিরাপত্তারক্ষী'], u: U.man, q: 4 },
      { id: 'X04', t: ['Supervisor with walkie-talkie', 'ওয়াকি-টকি সহ সুপারভাইজার'], u: U.man, q: 1 },
    ] },
    { t: ['B. Nights and equipment', 'খ. রাতের পাহারা ও সরঞ্জাম'], lines: [
      { id: 'X05', t: ['Night guard for pandal and goods, 7–10 January (8 PM–8 AM)', 'প্যান্ডেল ও জিনিস পাহারার রাতের রক্ষী, ৭–১০ জানুয়ারি (রাত ৮টা–সকাল ৮টা)'], u: U.night, q: 16 },
      { id: 'X06', t: ['Handheld metal detector', 'হাতে ধরা মেটাল ডিটেক্টর'], u: U.pc, q: 4 },
      { id: 'X07', t: ['Door-frame metal detector at the entry pen (optional)', 'প্রবেশ-ঘেরে দরজার মতো মেটাল ডিটেক্টর (ঐচ্ছিক)'], u: U.pc, q: 1 },
      { id: 'X08', t: ['Walkie-talkie set for security', 'নিরাপত্তার জন্য ওয়াকি-টকি'], u: U.pc, q: 8 },
    ] },
  ],
},

/* ---------------- 07 Kids zone ---------------- */
{
  id: '07', no: `${MEMO}/07`, slug: 'kids', icon: 'balloon', color: '#d6452a', map: 'plan',
  t: ['Kids’ zone: play, balloons and entertainers', 'শিশুদের জায়গা: খেলা, বেলুন ও বিনোদন'],
  who: ['Kids party and event entertainers', 'শিশুদের পার্টি ও অনুষ্ঠানের বিনোদনকারী'],
  short: ['Soft play for toddlers, bouncy castle, trampolines, balloons, a kids’ anchor, magic show, cartoon characters, a joker and face painting, 10 AM to 7 PM.', 'ছোটদের সফট প্লে, লাফানোর ক্যাসেল, ট্রাম্পোলিন, বেলুন, শিশুদের সঞ্চালক, ম্যাজিক শো, কার্টুন চরিত্র, জোকার ও মুখে রং, সকাল ১০টা থেকে সন্ধ্যা ৭টা।'],
  blocks: [
    { h: ['Where and for whom', 'কোথায় ও কাদের জন্য'], items: [
      ['North-west corner of the ground, away from the stage noise, in two fenced parts (the fence is built by the pandal vendor). About 60–100 children.', 'মাঠের উত্তর-পশ্চিম কোণে, মঞ্চের আওয়াজ থেকে দূরে, দুই ভাগে বেড়া দেওয়া (বেড়া দেবেন প্যান্ডেলের বিক্রেতা)। প্রায় ৬০–১০০ জন শিশু।'],
      ['Toddlers (1–5 years): soft-play pen 20 × 20 ft with ball pool, baby slide and soft mats. Kids (5–10 years): bouncy castle 18 × 20 ft and 4 trampolines with safety nets.', 'ছোটরা (১–৫ বছর): বল-পুল, ছোট স্লিপ ও নরম ম্যাট সহ ২০ × ২০ ফুটের সফট-প্লে ঘের। বড়রা (৫–১০ বছর): ১৮ × ২০ ফুটের লাফানোর ক্যাসেল ও সেফটি নেট সহ ৪টি ট্রাম্পোলিন।'],
      ['A balloon arch at the entry and balloon decoration of the whole zone.', 'ঢোকার মুখে বেলুনের তোরণ আর পুরো জায়গায় বেলুনের সাজ।'],
    ] },
    { h: ['People who keep the children happy', 'যাঁরা শিশুদের মাতিয়ে রাখবেন'], items: [
      ['A kids’ anchor (lady or man) who runs games and keeps the children busy from 11 AM to 6 PM, with a small speaker and 1 wireless mic.', 'একজন শিশুদের সঞ্চালক (মহিলা বা পুরুষ), যিনি সকাল ১১টা থেকে সন্ধ্যা ৬টা খেলা চালাবেন ও শিশুদের ব্যস্ত রাখবেন, ছোট স্পিকার ও ১টি ওয়্যারলেস মাইক সহ।'],
      ['Magic show (2 shows of 45 minutes), 2 cartoon costume characters for walking and photos (3 hours), a joker or clown with balloon twisting, a face painting and tattoo artist, a drawing corner with paper, crayons and small prizes.', 'ম্যাজিক শো (৪৫ মিনিটের ২টি শো), হাঁটা ও ছবির জন্য ২টি কার্টুন-পোশাকের চরিত্র (৩ ঘণ্টা), বেলুন দিয়ে জিনিস বানানো জোকার, মুখে রং ও ট্যাটু শিল্পী, কাগজ, রং-পেন্সিল ও ছোট পুরস্কার সহ আঁকার কোণ।'],
      ['One trained attendant at every ride. Soft mats under everything. No child leaves the zone without the parent.', 'প্রতিটি খেলার জিনিসে একজন প্রশিক্ষিত সহকারী। সবকিছুর নীচে নরম ম্যাট। অভিভাবক ছাড়া কোনো শিশু জায়গা ছেড়ে যাবে না।'],
    ] },
  ],
  parts: [
    { t: ['A. Play equipment (10 AM–7 PM, with attendants)', 'ক. খেলার সরঞ্জাম (সকাল ১০টা–সন্ধ্যা ৭টা, সহকারী সহ)'], lines: [
      { id: 'K01', t: ['Toddler soft-play pen 20 × 20 ft with ball pool, baby slide, mats + 2 attendants', 'ছোটদের সফট-প্লে ঘের ২০ × ২০ ফুট, বল-পুল, স্লিপ, ম্যাট + ২ জন সহকারী'], u: U.day, q: 1 },
      { id: 'K02', t: ['Bouncy castle 18 × 20 ft with blower and attendant', 'ব্লোয়ার ও সহকারী সহ লাফানোর ক্যাসেল ১৮ × ২০ ফুট'], u: U.day, q: 1 },
      { id: 'K03', t: ['Trampoline with safety net and attendant', 'সেফটি নেট ও সহকারী সহ ট্রাম্পোলিন'], u: U.pc, q: 4 },
      { id: 'K04', t: ['Balloon arch + balloon decoration of the zone', 'বেলুনের তোরণ + পুরো জায়গায় বেলুনের সাজ'], u: U.lump, q: 1 },
    ] },
    { t: ['B. Entertainers', 'খ. বিনোদনকারী'], lines: [
      { id: 'K05', t: ['Kids’ anchor (11 AM–6 PM) with small speaker and wireless mic', 'শিশুদের সঞ্চালক (সকাল ১১টা–সন্ধ্যা ৬টা), ছোট স্পিকার ও ওয়্যারলেস মাইক সহ'], u: U.day, q: 1 },
      { id: 'K06', t: ['Magic show, 45 minutes', 'ম্যাজিক শো, ৪৫ মিনিট'], u: U.show, q: 2 },
      { id: 'K07', t: ['Cartoon costume character, 3 hours', 'কার্টুন-পোশাকের চরিত্র, ৩ ঘণ্টা'], u: U.pc, q: 2 },
      { id: 'K08', t: ['Joker / clown with balloon twisting', 'বেলুন দিয়ে জিনিস বানানো জোকার'], u: U.day, q: 1 },
      { id: 'K09', t: ['Face painting and tattoo artist', 'মুখে রং ও ট্যাটু শিল্পী'], u: U.day, q: 1 },
      { id: 'K10', t: ['Drawing corner: paper, crayons, small prizes for about 100 children', 'আঁকার কোণ: প্রায় ১০০ শিশুর জন্য কাগজ, রং-পেন্সিল, ছোট পুরস্কার'], u: U.lump, q: 1 },
    ] },
  ],
},

/* ---------------- 08 Bio-toilets ---------------- */
{
  id: '08', no: `${MEMO}/08`, slug: 'toilets', icon: 'toilet', color: '#1f6f8b', map: 'plan',
  t: ['Bio-toilets and cleaning', 'বায়ো-টয়লেট ও পরিষ্কার'],
  who: ['Private bio-toilet providers', 'বেসরকারি বায়ো-টয়লেট সরবরাহকারী'],
  short: ['About 10 units for ladies and 10 for gents at the south-west corner, hand-wash stations and cleaners every 30 minutes. Per-unit rates, because we may take fewer.', 'দক্ষিণ-পশ্চিম কোণে মহিলাদের প্রায় ১০টি আর পুরুষদের ১০টি ইউনিট, হাত ধোয়ার ব্যবস্থা, আর প্রতি ৩০ মিনিটে পরিষ্কার। ইউনিট প্রতি রেট, কারণ কম নিতেও পারি।'],
  blocks: [
    { h: ['What we need', 'কী চাই'], items: [
      ['Ladies: 7 Indian-style + 3 western-style bio-toilets (1 of them wheelchair-friendly), screened, with a female attendant. Gents: 7 urinals + 3 bio-toilet latrines along the west fence, screened.', 'মহিলা: ৭টি ভারতীয় ধাঁচের + ৩টি পশ্চিমী ধাঁচের বায়ো-টয়লেট (তার ১টি হুইলচেয়ারে যাওয়া যায় এমন), আড়াল দেওয়া, একজন মহিলা সহকারী সহ। পুরুষ: পশ্চিমের বেড়া বরাবর ৭টি ইউরিনাল + ৩টি বায়ো-টয়লেট, আড়াল দেওয়া।'],
      ['Each unit: light inside, lock, water tank, mug, hand-wash nearby. 4 hand-wash stations with water tanks and soap.', 'প্রতিটি ইউনিটে: ভিতরে আলো, তালা, জলের ট্যাঙ্ক, মগ, কাছেই হাত ধোয়ার জায়গা। জলের ট্যাঙ্ক ও সাবান সহ ৪টি হাত ধোয়ার জায়গা।'],
      ['We may use the campus building toilets too, and then take fewer units. So please give a rate per unit. Also quote for 2 cleaners for the campus toilets.', 'ক্যাম্পাসের ভবনের শৌচাগারও ব্যবহার করতে পারি, তখন কম ইউনিট নেব। তাই ইউনিট প্রতি রেট দিন। ক্যাম্পাসের শৌচাগারের জন্য ২ জন সাফাইকর্মীর রেটও দিন।'],
      ['Cleaners clean every 30 minutes, 7 AM to 11 PM, with phenyl, soap, tissue and air freshener. Delivery by 9 January, 4 PM; removal on 11 January. Emptying (suction) on 10 January if needed.', 'সাফাইকর্মীরা সকাল ৭টা থেকে রাত ১১টা প্রতি ৩০ মিনিটে পরিষ্কার করবেন, ফিনাইল, সাবান, টিস্যু ও এয়ার ফ্রেশনার সহ। ৯ জানুয়ারি বিকেল ৪টার মধ্যে পৌঁছে দেওয়া; ১১ জানুয়ারি তুলে নেওয়া। দরকার হলে ১০ জানুয়ারি খালি করা (সাকশন)।'],
    ] },
  ],
  parts: [
    { t: ['A. Units (rate per unit for the event)', 'ক. ইউনিট (অনুষ্ঠানের জন্য ইউনিট প্রতি রেট)'], lines: [
      { id: 'T01', t: ['Ladies bio-toilet, Indian style', 'মহিলাদের বায়ো-টয়লেট, ভারতীয় ধাঁচ'], u: U.unit, q: 7 },
      { id: 'T02', t: ['Ladies bio-toilet, western style (1 wheelchair-friendly)', 'মহিলাদের বায়ো-টয়লেট, পশ্চিমী ধাঁচ (১টি হুইলচেয়ার-উপযোগী)'], u: U.unit, q: 3 },
      { id: 'T03', t: ['Gents urinal (per user place)', 'পুরুষদের ইউরিনাল (প্রতি জনের জায়গা)'], u: U.unit, q: 7 },
      { id: 'T04', t: ['Gents bio-toilet latrine', 'পুরুষদের বায়ো-টয়লেট'], u: U.unit, q: 3 },
      { id: 'T05', t: ['Hand-wash station with water tank and soap', 'জলের ট্যাঙ্ক ও সাবান সহ হাত ধোয়ার জায়গা'], u: U.unit, q: 4 },
      { id: 'T06', t: ['Privacy screens, signs and lights', 'আড়াল, সাইনবোর্ড ও আলো'], u: U.lump, q: 1 },
      { id: 'T07', t: ['Water refill and suction emptying on the day', 'অনুষ্ঠানের দিন জল ভরা ও সাকশনে খালি করা'], u: U.lump, q: 1 },
    ] },
    { t: ['B. Cleaners (7 AM–11 PM, every 30 minutes)', 'খ. সাফাইকর্মী (সকাল ৭টা–রাত ১১টা, প্রতি ৩০ মিনিটে)'], lines: [
      { id: 'T08', t: ['Cleaner for the bio-toilets (male for gents, female for ladies) with materials', 'বায়ো-টয়লেটের সাফাইকর্মী (পুরুষদের জন্য পুরুষ, মহিলাদের জন্য মহিলা), জিনিস সহ'], u: U.man, q: 4 },
      { id: 'T09', t: ['Cleaner for the campus building toilets, with materials', 'ক্যাম্পাসের ভবনের শৌচাগারের সাফাইকর্মী, জিনিস সহ'], u: U.man, q: 2 },
    ] },
  ],
},

/* ---------------- 09 Photography ---------------- */
{
  id: '09', no: `${MEMO}/09`, slug: 'photo', icon: 'camera', color: '#6d4bb3', map: 'plan',
  t: ['Photography, video and the selfie zone', 'ফটোগ্রাফি, ভিডিও ও সেলফি জোন'],
  who: ['Photographers and video teams', 'ফটোগ্রাফার ও ভিডিওর দল'],
  short: ['Candid and stage photos, a 4K video team, and a selfie zone with its own photographer. A 4-ring flip number behind each photo shows the delegate’s ID, so every photo reaches the right person.', 'ক্যান্ডিড ও মঞ্চের ছবি, 4K ভিডিওর দল, আর নিজস্ব ফটোগ্রাফার সহ সেলফি জোন। প্রতিটি ছবির পিছনে ৪টি রিংয়ের উল্টানো নম্বরে ডেলিগেটের আইডি থাকবে, যাতে প্রতিটি ছবি ঠিক মানুষের কাছে পৌঁছয়।'],
  blocks: [
    { h: ['Photos and video of the day', 'দিনের ছবি ও ভিডিও'], items: [
      ['2 still photographers, 8 AM to 10 PM. Mostly candid photos: friends meeting, laughing, families, seniors. Also the stage, flag hoisting, honouring of seniors and the cultural show.', '২ জন স্টিল ফটোগ্রাফার, সকাল ৮টা থেকে রাত ১০টা। বেশিরভাগ ক্যান্ডিড ছবি: বন্ধুদের দেখা হওয়া, হাসি, পরিবার, প্রবীণরা। আর মঞ্চ, পতাকা তোলা, প্রবীণদের সম্মান ও সাংস্কৃতিক অনুষ্ঠান।'],
      ['1 video team (4K camera + assistant). A highlight film of 3–5 minutes and a full edited film of the programme. No drone.', '১টি ভিডিওর দল (4K ক্যামেরা + সহকারী)। ৩–৫ মিনিটের হাইলাইট ফিল্ম আর পুরো অনুষ্ঠানের এডিট করা ফিল্ম। ড্রোন নয়।'],
    ] },
    { h: ['Selfie zone with the flip-number stand', 'উল্টানো নম্বরের স্ট্যান্ড সহ সেলফি জোন'], items: [
      ['One photographer only for the selfie zone (photo wall near the west side), 10 AM to 8 PM, with softbox or ring light.', 'শুধু সেলফি জোনের জন্য একজন ফটোগ্রাফার (পশ্চিম দিকের ফটো ওয়ালের কাছে), সকাল ১০টা থেকে রাত ৮টা, সফটবক্স বা রিং লাইট সহ।'],
      ['Behind the person, a bar hangs with 4 rings of number cards, like a desk calendar. Each ring has cards 0 to 9 (A5 size, big black digits on white). The photographer flips the cards to the 4-digit number on the delegate’s ID card, then takes the photo. Make 2 sets (1 spare).', 'মানুষটির পিছনে একটা দণ্ডে টেবিল-ক্যালেন্ডারের মতো ৪টি রিংয়ে নম্বরের কার্ড ঝুলবে। প্রতিটি রিংয়ে ০ থেকে ৯ (A5 মাপ, সাদার উপর বড় কালো অঙ্ক)। ফটোগ্রাফার ডেলিগেটের আইডি কার্ডের ৪ অঙ্কের নম্বর মিলিয়ে কার্ড উল্টে দেবেন, তারপর ছবি তুলবেন। ২ সেট বানাতে হবে (১টি বাড়তি)।'],
      ['Later every selfie-zone photo is edited (crop, colour) and put in a folder named with that ID number, so we can send each person their own photos.', 'পরে সেলফি জোনের প্রতিটি ছবি এডিট (ক্রপ, রং) করে সেই আইডি নম্বরের নামের ফোল্ডারে রাখা হবে, যাতে প্রত্যেককে তাঁর নিজের ছবি পাঠানো যায়।'],
    ] },
    { h: ['Delivery and rights', 'ফাইল দেওয়া ও স্বত্ব'], items: [
      ['All raw photos within 3 days. Edited photos and selfie folders within 10 days. Films within 15 days. On Google Drive and a pen drive.', 'সব কাঁচা ছবি ৩ দিনের মধ্যে। এডিট করা ছবি ও সেলফি ফোল্ডার ১০ দিনের মধ্যে। ফিল্ম ১৫ দিনের মধ্যে। গুগল ড্রাইভে ও পেন ড্রাইভে।'],
      ['All photos and films belong to the Organizing Committee. Not to be used elsewhere without our written permission.', 'সব ছবি ও ফিল্মের স্বত্ব সাংগঠনিক কমিটির। আমাদের লিখিত অনুমতি ছাড়া অন্য কোথাও ব্যবহার করা যাবে না।'],
    ] },
  ],
  parts: [
    { t: ['A. Photo and video team', 'ক. ছবি ও ভিডিওর দল'], lines: [
      { id: 'H01', t: ['Still photographer, 8 AM–10 PM', 'স্টিল ফটোগ্রাফার, সকাল ৮টা–রাত ১০টা'], u: U.man, q: 2 },
      { id: 'H02', t: ['Video team: 4K camera + assistant', 'ভিডিওর দল: 4K ক্যামেরা + সহকারী'], u: U.team, q: 1 },
      { id: 'H03', t: ['Highlight film 3–5 min + full edited film', 'হাইলাইট ফিল্ম ৩–৫ মিনিট + পুরো এডিট করা ফিল্ম'], u: U.lump, q: 1 },
      { id: 'H04', t: ['Editing of all photos, delivery on Drive and pen drive', 'সব ছবি এডিট, ড্রাইভ ও পেন ড্রাইভে দেওয়া'], u: U.lump, q: 1 },
    ] },
    { t: ['B. Selfie zone', 'খ. সেলফি জোন'], lines: [
      { id: 'H05', t: ['Selfie-zone photographer with softbox or ring light, 10 AM–8 PM', 'সফটবক্স বা রিং লাইট সহ সেলফি জোনের ফটোগ্রাফার, সকাল ১০টা–রাত ৮টা'], u: U.man, q: 1 },
      { id: 'H06', t: ['Flip-number stand: 4 rings of cards 0–9, A5, on a hanging bar', 'উল্টানো নম্বরের স্ট্যান্ড: ০–৯ কার্ডের ৪টি রিং, A5, ঝোলানো দণ্ডে'], u: U.set, q: 2 },
      { id: 'H07', t: ['Editing of selfie photos into folders by ID number', 'সেলফির ছবি এডিট করে আইডি নম্বর অনুযায়ী ফোল্ডারে রাখা'], u: U.lump, q: 1 },
      { id: 'H08', t: ['Photo-wall frame 12 × 8 ft with printed flex (we give the design)', 'প্রিন্ট করা ফ্লেক্স সহ ফটো-ওয়াল ফ্রেম ১২ × ৮ ফুট (নকশা আমাদের)'], u: U.pc, q: 1 },
    ] },
    { t: ['C. Optional', 'গ. ঐচ্ছিক'], lines: [
      { id: 'H09', t: ['Instant 4 × 6 inch print at the selfie zone', 'সেলফি জোনে সঙ্গে সঙ্গে ৪ × ৬ ইঞ্চি প্রিন্ট'], u: U.pr, q: 500 },
      { id: 'H10', t: ['Live stream on YouTube (2 cameras)', 'ইউটিউবে লাইভ সম্প্রচার (২ ক্যামেরা)'], u: U.day, q: 1 },
    ] },
  ],
},
];

export const bySlug = (s: string) => RFQS.find((r) => r.slug === s);
