/* bengalvets.org/purchase — open Requests for Quotation (RFQ) for the 54th Veterinary Reunion.
   One source for the web page, the online quote form and the printable PDFs.
   Every text is [English, বাংলা]. Quantities follow the approved Smart plan (05.12.2026). */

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
  ['People: about 800 delegates; about 1,100 at lunch with families and guests; about 900 seats in the hall. It is mainly a daytime event. The evening has a music show and dinner for about 500. Final numbers by 3 January 2027 (food by 6 January, from pre-booking).', 'লোকসংখ্যা: প্রায় ৮০০ ডেলিগেট; পরিবার ও অতিথি মিলিয়ে দুপুরে প্রায় ১,১০০ জন; হলে প্রায় ৯০০টি আসন। অনুষ্ঠান মূলত দিনের বেলায়। সন্ধ্যায় গানের অনুষ্ঠান আর প্রায় ৫০০ জনের রাতের খাবার। চূড়ান্ত সংখ্যা ৩ জানুয়ারি ২০২৭-এর মধ্যে (খাবারের সংখ্যা ৬ জানুয়ারির মধ্যে, আগাম বুকিং থেকে)।'],
  ['Ground plan: it shows the earlier, bigger layout (hall, stage 48 × 28 ft, LED 12 × 5 m). We have made these smaller (hall about 8,500 sq ft, stage 40 × 24 ft, LED 10 × 4 m) in the same places. Each RFQ gives the new sizes.', 'মাঠের নকশা: এতে আগের বড় মাপ দেখানো আছে (হল, মঞ্চ ৪৮ × ২৮ ফুট, LED ১২ × ৫ মি)। আমরা এগুলো ছোট করেছি (হল প্রায় ৮,৫০০ বর্গফুট, মঞ্চ ৪০ × ২৪ ফুট, LED ১০ × ৪ মি), একই জায়গায়। প্রতিটি RFQ-তে নতুন মাপ দেওয়া আছে।'],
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
  ['Leave the ground as you found it: take away all your waste and goods, fill and level every pit you dug. The last payment is made only after the ground is checked.', 'মাঠ যেমন পেয়েছিলেন তেমন রেখে যাবেন: সব আবর্জনা ও জিনিস সরিয়ে নেবেন, যত গর্ত খুঁড়েছেন সব ভরাট করে সমান করবেন। মাঠ দেখে নেওয়ার পরেই শেষ কিস্তির টাকা দেওয়া হবে।'],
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

/* stage + LED + sound can be one bid */
const BUNDLE: Block = { h: ['One bid for stage + LED + sound + lights', 'মঞ্চ + LED + সাউন্ড + আলো: একটাই কোটেশন'], items: [
  ['One firm may quote RFQ 02 (stage and lights), RFQ 03 (LED) and RFQ 04 (sound) together. Then there is one contract, one crew and one silent generator for LED and sound.', 'একটাই সংস্থা RFQ ০২ (মঞ্চ ও আলো), RFQ ০৩ (LED) আর RFQ ০৪ (সাউন্ড) একসঙ্গে কোটেশন দিতে পারেন। তাহলে একটাই চুক্তি, একটাই দল, আর LED ও সাউন্ডের জন্য একটাই সাইলেন্ট জেনারেটর।'],
  ['Fill the rates in each of the three forms as usual. In the answer box, write the discount (%) you give if you get all three. We still compare item by item.', 'তিনটি ফর্মেই যথারীতি রেট লিখুন। তিনটিই পেলে কত ছাড় (%) দেবেন, তা উত্তরের ঘরে লিখুন। আমরা তবুও প্রতিটি লাইন আলাদা করে মিলিয়ে দেখব।'],
] };
const ASK_BUNDLE: T = ['If you get stage, LED and sound together (RFQ 02 + 03 + 04), what discount (%) will you give on the total?', 'মঞ্চ, LED ও সাউন্ড একসঙ্গে পেলে (RFQ ০২ + ০৩ + ০৪) মোট দামে কত ছাড় (%) দেবেন?'];

/* ================================================================== */
export const RFQS: Rfq[] = [
/* ---------------- 01 Pandal & decoration ---------------- */
{
  id: '01', no: `${MEMO}/01`, slug: 'pandal', icon: 'tent', color: '#b8502a', map: 'plan',
  t: ['Pandal, decoration, chairs, tables and wiring', 'প্যান্ডেল, সাজসজ্জা, চেয়ার-টেবিল ও ওয়্যারিং'],
  who: ['Decorators and pandal makers', 'ডেকোরেটর ও প্যান্ডেল নির্মাতা'],
  short: ['Plain white shamiana for shade (hall about 8,500 sq ft), canopy over the food counters, garden umbrellas, 26 stalls, chairs, tables, fence, gate, lights, electric wiring, bins and wash basins.', 'ছায়ার জন্য সাদা শামিয়ানা (হল প্রায় ৮,৫০০ বর্গফুট), খাবারের কাউন্টারের উপর ক্যানোপি, বাগানের ছাতা, ২৬টি স্টল, চেয়ার, টেবিল, ঘেরা, গেট, আলো, বিদ্যুতের ওয়্যারিং, ডাস্টবিন ও হাত ধোয়ার বেসিন।'],
  blocks: [
    { h: ['The ground and where each part goes', 'মাঠ ও কোথায় কী হবে'], items: [
      ['See the ground plan (drawn to scale, sizes in feet). North wall with LIG flats behind; old hostel fence on the west; AVD building (green room) at the south-east corner. We fix the final layout with you at the site visit.', 'মাঠের নকশা দেখুন (মাপমতো আঁকা, মাপ ফুটে)। উত্তরে দেওয়াল, পিছনে LIG ফ্ল্যাট; পশ্চিমে পুরনো হস্টেলের বেড়া; দক্ষিণ-পূর্ব কোণে AVD ভবন (গ্রিন রুম)। চূড়ান্ত মাপ মাঠ দেখার দিন আপনার সঙ্গে ঠিক করা হবে।'],
      ['Main seating hall in the middle: about 8,500 sq ft (for example 100 ft north–south × 85 ft east–west) for about 900 seats, open towards the stage on the east.', 'মাঝখানে প্রধান বসার হল: প্রায় ৮,৫০০ বর্গফুট (যেমন ১০০ ফুট উত্তর-দক্ষিণ × ৮৫ ফুট পূর্ব-পশ্চিম), প্রায় ৯০০টি আসন, পূর্বদিকে মঞ্চের দিকে খোলা।'],
      ['Food along the north wall: a canopy only over the buffet rows and counters (about 1,600 sq ft). People eat at tables in the open winter sun, under garden umbrellas. Kitchen at the north-east, behind the stage: you build a 32 × 60 ft frame and the gas cage; the caterer covers it with its own kitchen tent.', 'উত্তরের দেওয়াল বরাবর খাবার: শুধু বুফে সারি ও কাউন্টারের উপর ক্যানোপি (প্রায় ১,৬০০ বর্গফুট)। লোকে খোলা জায়গায় শীতের রোদে, বাগানের ছাতার নীচে টেবিলে বসে খাবেন। মঞ্চের পিছনে উত্তর-পূর্ব কোণে রান্নাঘর: ৩২ × ৬০ ফুটের ফ্রেম ও গ্যাসের খাঁচা আপনি বানাবেন; ক্যাটারার নিজের রান্নাঘরের তাঁবু দিয়ে ঢাকবেন।'],
      ['26 company stalls on the south side in two rows facing each other across an 8 ft walkway (Row A A1–A13 on the wall, Row B B1–B13 inside).', 'দক্ষিণ দিকে ২৬টি কোম্পানির স্টল, দুই সারি মুখোমুখি, মাঝে ৮ ফুট রাস্তা (সারি A: A1–A13 দেওয়ালের দিকে, সারি B: B1–B13 ভিতরে)।'],
      ['Kids zone at the north-west (the nursing room is a room in the AVD building); games pitch on the west; toilets at the south-west; flag dais south of the stage.', 'উত্তর-পশ্চিমে শিশুদের জায়গা (মায়েদের ঘর AVD ভবনের একটি ঘরে); পশ্চিমে খেলার মাঠ; দক্ষিণ-পশ্চিমে শৌচাগার; মঞ্চের দক্ষিণে পতাকা তোলার মঞ্চ।'],
      ['Leave 4 ft clear from the boundary walls (fire rule). Keep a 12 ft cross aisle from the gate to the food court and two 6 ft side aisles towards the stage.', 'সীমানার দেওয়াল থেকে ৪ ফুট ফাঁকা রাখতে হবে (অগ্নি-বিধি)। গেট থেকে খাবারের জায়গা পর্যন্ত ১২ ফুট চওড়া রাস্তা, আর মঞ্চের দিকে দুটি ৬ ফুটের রাস্তা খোলা রাখুন।'],
    ] },
    { h: ['Shamiana and shade (daytime, dry January)', 'শামিয়ানা ও ছায়া (দিনের অনুষ্ঠান, শুকনো জানুয়ারি)'], items: [
      ['The event is in the day in dry January, so we need shade, not a rain-proof roof. Plain white shamiana (cloth) on bamboo for the hall: side pillars 12–14 ft, middle pillars up to 18 ft. Spacing not more than 12 ft along the length and 15 ft across. Write your pillar count and height in the form.', 'অনুষ্ঠান জানুয়ারির শুকনো দিনে, দিনের বেলায়, তাই জলরোধী ছাদ নয়, শুধু ছায়া চাই। হলের জন্য বাঁশের উপর সাদা শামিয়ানা (কাপড়): পাশের পিলার ১২–১৪ ফুট, মাঝের পিলার ১৮ ফুট পর্যন্ত। লম্বায় ১২ ফুটের বেশি নয় আর চওড়ায় ১৫ ফুটের বেশি নয় এমন দূরত্বে। কতগুলো পিলার ও কত উঁচু, ফর্মে লিখুন।'],
      ['Pillars must stand only on aisle lines, not in front of the stage view. Plain white or cream cloth. No colour ceiling, no jhalar, no waterproof top.', 'পিলার বসবে শুধু রাস্তার লাইনে, মঞ্চ দেখার পথে নয়। সাদা বা ক্রিম রঙের সাধারণ কাপড়। রঙিন সিলিং, ঝালর বা জলরোধী ছাদ লাগবে না।'],
      ['Plain shade cloth over the food counters, the stall walkway, the entry pen, first aid and help desk.', 'খাবারের কাউন্টার, স্টলের রাস্তা, প্রবেশ-ঘের, প্রাথমিক চিকিৎসা ও সাহায্য কেন্দ্রের উপর সাধারণ ছায়ার কাপড়।'],
      ['30 garden umbrellas (about 7 ft) with stands, for the dining tables in the open.', 'খোলা জায়গার খাবার টেবিলের জন্য স্ট্যান্ড সহ ৩০টি বাগানের ছাতা (প্রায় ৭ ফুট)।'],
      ['Floor matting only where it is needed: food counters, stage front and walkways (about 3,000 sq ft). Grass everywhere else.', 'যেখানে দরকার শুধু সেখানে মেঝেতে ম্যাট: খাবারের কাউন্টার, মঞ্চের সামনে ও হাঁটার রাস্তা (প্রায় ৩,০০০ বর্গফুট)। বাকি সব জায়গায় ঘাস।'],
      ['Roll-down cloth wall (kanat) 8 ft, only on the west side of the hall, for the evening chill. Keep tarpaulins ready in case of rain (charge only if they are used).', 'সন্ধ্যার ঠান্ডার জন্য শুধু হলের পশ্চিম দিকে ৮ ফুটের গুটিয়ে রাখা যায় এমন কাপড়ের দেওয়াল (কানাত)। বৃষ্টির জন্য ত্রিপল তৈরি রাখবেন (ব্যবহার হলে তবেই টাকা)।'],
      ['After the event: take out every bamboo, fill every pit with earth and level it, and leave the ground clean. This is part of the work, at no extra cost.', 'অনুষ্ঠানের পরে: সব বাঁশ তুলে প্রতিটি গর্ত মাটি দিয়ে ভরাট করে সমান করবেন, আর মাঠ পরিষ্কার করে দেবেন। এটা কাজের মধ্যেই, আলাদা টাকা নয়।'],
    ] },
    { h: ['Chairs and tables', 'চেয়ার ও টেবিল'], items: [
      ['Chairs in rows: strong moulded plastic chairs with arms, seat 17–18 inch high, clean. No covers. Rows 3 ft apart.', 'সারিতে চেয়ার: হাতলওয়ালা শক্ত প্লাস্টিকের চেয়ার, বসার উচ্চতা ১৭–১৮ ইঞ্চি, পরিষ্কার। কভার লাগবে না। সারির মাঝে ৩ ফুট।'],
      ['Dining in the open: 100 plastic round tables (about 4 ft across) with cloth. VIP front tables: 80 cushioned banquet chairs with cover.', 'খোলা জায়গায় খাওয়ার জন্য: কাপড় সহ ১০০টি প্লাস্টিকের গোল টেবিল (প্রায় ৪ ফুট ব্যাস)। সামনের ভিআইপি টেবিলের জন্য: কভার সহ ৮০টি গদিওয়ালা ব্যাংকোয়েট চেয়ার।'],
      ['Long tables 6 × 2.5 ft with white cloth and frill skirting for food rows, counters and desks.', 'খাবারের সারি, কাউন্টার ও ডেস্কের জন্য ৬ × ২.৫ ফুট লম্বা টেবিল, সাদা কাপড় ও ঝালর দেওয়া স্কার্ট।'],
    ] },
    { h: ['Stalls, gate and fence', 'স্টল, গেট ও ঘেরা'], items: [
      ['Each company stall 8 ft front × 10 ft deep: octanorm frame, fascia board with the company name, 1 table with cloth, 4 chairs, 1 dustbin, 2 lights, 1 electric board (2 sockets of 6 A + MCB).', 'প্রতিটি কোম্পানির স্টল সামনে ৮ ফুট × গভীরে ১০ ফুট: অক্টানর্ম ফ্রেম, কোম্পানির নাম লেখা ফেসিয়া বোর্ড, কাপড় দেওয়া ১টি টেবিল, ৪টি চেয়ার, ১টি ডাস্টবিন, ২টি আলো, ১টি বিদ্যুতের বোর্ড (৬ A-র ২টি সকেট + MCB)।'],
      ['6 registration points outside the gate (R1–R6): a 10 × 12 ft shade canopy with a fascia flex each. Tables and chairs come from the college. First aid and help desk inside, right of the gate, 10 × 10 ft each.', 'গেটের বাইরে ৬টি রেজিস্ট্রেশনের জায়গা (R1–R6): প্রতিটিতে ১০ × ১২ ফুটের ছায়ার ক্যানোপি ও ফেসিয়া ফ্লেক্স। টেবিল-চেয়ার কলেজের। গেটের ভিতরে ডানদিকে প্রাথমিক চিকিৎসা ও সাহায্য কেন্দ্র, প্রতিটি ১০ × ১০ ফুট।'],
      ['Entry pen inside the gate, 28 × 26 ft, with 4 QR lanes and 1 wheelchair/VIP lane made with rope stanchions and the college barricades.', 'গেটের ভিতরে ২৮ × ২৬ ফুটের প্রবেশ-ঘের, দড়ির খুঁটি ও কলেজের ব্যারিকেড দিয়ে ৪টি QR লাইন আর ১টি হুইলচেয়ার/ভিআইপি লাইন।'],
      ['8 ft cloth or tin fence only where there is no wall or fence already. Only the south gate opens to guests.', 'যেখানে আগে থেকে দেওয়াল বা বেড়া নেই, শুধু সেখানে ৮ ফুটের কাপড় বা টিনের ঘেরা। অতিথিদের জন্য শুধু দক্ষিণের গেট খোলা।'],
      ['One welcome arch at the ground gate. Simple flex gates at both campus gates (East Gate on the Jessore Road side, West Gate). About 60 bamboo poles of 12 ft for our flags, only near the gates and the ground (we give the flags).', 'মাঠের গেটে একটি স্বাগত তোরণ। ক্যাম্পাসের দুই গেটে (যশোর রোডের দিকে পূর্ব গেট, পশ্চিম গেট) সাধারণ ফ্লেক্সের গেট। আমাদের পতাকার জন্য শুধু গেট ও মাঠের কাছে ১২ ফুটের প্রায় ৬০টি বাঁশের খুঁটি (পতাকা আমরা দেব)।'],
    ] },
    { h: ['Electric wiring and lights (part of this contract)', 'বিদ্যুতের ওয়্যারিং ও আলো (এই কাজের মধ্যেই)'], items: [
      ['All wiring by a Govt. licensed electrical contractor, who signs the CESC Test Form. Main power: CESC temporary supply, about 100 kW. Meter and main board in a locked box outside the south wall, east of R6.', 'সব ওয়্যারিং করবেন সরকারি লাইসেন্সপ্রাপ্ত ইলেকট্রিক্যাল কন্ট্রাক্টর, তিনিই CESC-র টেস্ট ফর্মে সই করবেন। প্রধান বিদ্যুৎ: CESC-র অস্থায়ী সংযোগ, প্রায় ১০০ কিলোওয়াট। মিটার ও মেন বোর্ড দক্ষিণের দেওয়ালের বাইরে, R6-এর পূর্বে, তালা দেওয়া বাক্সে।'],
      ['New copper cable only (7/20 main line, 3/20 other wiring), connectors at joints, earth wire at every board, boards away from cloth.', 'শুধু নতুন তামার তার (মেন লাইনে ৭/২০, বাকি ৩/২০), জোড়ে কানেক্টর, প্রতিটি বোর্ডে আর্থ, বোর্ড কাপড় থেকে দূরে।'],
      ['Boards: 6 A at 10 live counters, 3 per food row, R1–R6, help desk, first aid and QR gate; 2 × 16 A in the kitchen; 16 A in the kids zone. Stage: sound 32 A (own clean line), lights 63 A three-phase, 2 × 16 A on stage.', 'বোর্ড: ১০টি লাইভ কাউন্টারে, প্রতিটি খাবারের সারিতে ৩টি, R1–R6, সাহায্য কেন্দ্র, প্রাথমিক চিকিৎসা ও QR গেটে ৬ A; রান্নাঘরে ২টি ১৬ A; শিশুদের জায়গায় ১৬ A। মঞ্চে: সাউন্ড ৩২ A (আলাদা পরিষ্কার লাইন), আলো ৬৩ A থ্রি-ফেজ, মঞ্চে ২টি ১৬ A।'],
      ['It is a daytime event, so lights are only for the evening: about 60 warm-white LED battens under the shamiana and 20 flood lights for open areas. Fairy lights only on the ground gate and the flag dais.', 'অনুষ্ঠান দিনের বেলায়, তাই আলো শুধু সন্ধ্যার জন্য: শামিয়ানার নীচে প্রায় ৬০টি উষ্ণ-সাদা LED ব্যাটেন আর খোলা জায়গার জন্য ২০টি ফ্লাড লাইট। টুনি বাল্ব শুধু মাঠের গেট ও পতাকা-মঞ্চে।'],
      ['Backup: 125 kVA silent generator with a changeover switch at the main board and an operator all day. Test on 9 January by switching CESC off.', 'ব্যাকআপ: ১২৫ কেভিএ সাইলেন্ট জেনারেটর, মেন বোর্ডে চেঞ্জওভার সুইচ, সারাদিন অপারেটর। ৯ জানুয়ারি CESC বন্ধ করে পরীক্ষা।'],
    ] },
  ],
  parts: [
    { t: ['A. Shamiana, shade and kitchen frame', 'ক. শামিয়ানা, ছায়া ও রান্নাঘরের ফ্রেম'], lines: [
      { id: 'P01', t: ['Main hall: plain white shamiana on bamboo, shade only (no waterproof top, no colour ceiling, no jhalar)', 'প্রধান হল: বাঁশের উপর সাদা শামিয়ানা, শুধু ছায়ার জন্য (জলরোধী ছাদ, রঙিন সিলিং বা ঝালর নয়)'], s: ['about 100 × 85 ft', 'প্রায় ১০০ × ৮৫ ফুট'], u: U.sqft, q: 8500 },
      { id: 'P02', t: ['Food counters: same shamiana, only over the buffet rows and counters', 'খাবারের কাউন্টার: একই শামিয়ানা, শুধু বুফে সারি ও কাউন্টারের উপর'], s: ['about 20 × 80 ft', 'প্রায় ২০ × ৮০ ফুট'], u: U.sqft, q: 1600 },
      { id: 'P05', t: ['Plain shade cloth over the stall walkway, entry pen, first aid and help desk', 'স্টলের রাস্তা, প্রবেশ-ঘের, প্রাথমিক চিকিৎসা ও সাহায্য কেন্দ্রের উপর সাধারণ ছায়ার কাপড়'], u: U.sqft, q: 2610 },
      { id: 'P06', t: ['Roll-down cloth wall (kanat), 8 ft, west side of the hall only', 'গুটিয়ে রাখা যায় এমন কাপড়ের দেওয়াল (কানাত), ৮ ফুট, শুধু হলের পশ্চিমে'], u: U.rft, q: 120 },
      { id: 'P07', t: ['Kitchen frame 32 × 60 ft (bamboo or pipe) + gas cylinder cage outside. The caterer covers it with its own kitchen tent', 'রান্নাঘরের ফ্রেম ৩২ × ৬০ ফুট (বাঁশ বা পাইপ) + বাইরে গ্যাস সিলিন্ডারের খাঁচা। ক্যাটারার নিজের রান্নাঘরের তাঁবু দিয়ে ঢাকবেন'], u: U.lump, q: 1 },
      { id: 'P08', t: ['Fence 8 ft (cloth or tin) only where there is no wall or fence', 'যেখানে দেওয়াল বা বেড়া নেই শুধু সেখানে ৮ ফুটের ঘেরা (কাপড় বা টিন)'], u: U.rft, q: 300 },
      { id: 'P39', t: ['Garden umbrella about 7 ft with stand, for dining tables in the open', 'খোলা জায়গার খাবার টেবিলের জন্য স্ট্যান্ড সহ প্রায় ৭ ফুটের বাগানের ছাতা'], u: U.pc, q: 30 },
      { id: 'P40', t: ['Floor matting at food counters, stage front and walkways', 'খাবারের কাউন্টার, মঞ্চের সামনে ও হাঁটার রাস্তায় মেঝের ম্যাট'], u: U.sqft, q: 3000 },
    ] },
    { t: ['B. Chairs, tables and furniture', 'খ. চেয়ার, টেবিল ও আসবাব'], lines: [
      { id: 'P09', t: ['Plastic chair with arms, clean (no cover)', 'হাতলওয়ালা প্লাস্টিকের চেয়ার, পরিষ্কার (কভার ছাড়া)'], u: U.pc, q: 1000 },
      { id: 'P10', t: ['Cushioned banquet chair + white cover (VIP front tables)', 'গদিওয়ালা ব্যাংকোয়েট চেয়ার + সাদা কভার (সামনের ভিআইপি টেবিল)'], u: U.pc, q: 80 },
      { id: 'P11', t: ['Plastic round table about 4 ft with cloth (dining in the open and VIP front)', 'কাপড় সহ প্রায় ৪ ফুটের প্লাস্টিকের গোল টেবিল (খোলা জায়গায় খাওয়া ও সামনের ভিআইপি)'], u: U.pc, q: 100 },
      { id: 'P12', t: ['Long table 6 × 2.5 ft with white cloth and frill skirting', 'লম্বা টেবিল ৬ × ২.৫ ফুট, সাদা কাপড় ও ঝালর স্কার্ট'], u: U.pc, q: 20 },
      { id: 'P13', t: ['VIP sofa set for the front row (3-seater + centre table)', 'সামনের সারির ভিআইপি সোফা সেট (৩ জনের + সেন্টার টেবিল)'], u: U.set, q: 4 },
    ] },
    { t: ['C. Stalls, gate, fence and other structures', 'গ. স্টল, গেট, ঘেরা ও অন্য কাঠামো'], lines: [
      { id: 'P14', t: ['Company stall 8 × 10 ft, complete as above (octanorm, fascia, table, 4 chairs, bin, 2 lights, board)', 'কোম্পানির স্টল ৮ × ১০ ফুট, উপরের মতো সম্পূর্ণ (অক্টানর্ম, ফেসিয়া, টেবিল, ৪ চেয়ার, বিন, ২ আলো, বোর্ড)'], u: U.pc, q: 26 },
      { id: 'P15', t: ['Registration point (R1–R6): shade canopy 10 × 12 ft + fascia flex (tables and chairs from the college)', 'রেজিস্ট্রেশনের জায়গা (R1–R6): ১০ × ১২ ফুটের ছায়ার ক্যানোপি + ফেসিয়া ফ্লেক্স (টেবিল-চেয়ার কলেজের)'], u: U.pc, q: 6 },
      { id: 'P16', t: ['First aid and help desk booths 10 × 10 ft with table and chairs', 'প্রাথমিক চিকিৎসা ও সাহায্য কেন্দ্রের বুথ ১০ × ১০ ফুট, টেবিল-চেয়ার সহ'], u: U.pc, q: 2 },
      { id: 'P17', t: ['Entry pen with rope stanchions (college barricades): 4 QR lanes + 1 wheelchair/VIP lane', 'দড়ির খুঁটি দিয়ে প্রবেশ-ঘের (ব্যারিকেড কলেজের): ৪টি QR লাইন + ১টি হুইলচেয়ার/ভিআইপি লাইন'], u: U.lump, q: 1 },
      { id: 'P19', t: ['Small flag dais 12 × 12 ft, 1.5 ft high, steps and carpet, next to the college flag pole', 'কলেজের পতাকা-খুঁটির পাশে ছোট পতাকা-মঞ্চ ১২ × ১২ ফুট, ১.৫ ফুট উঁচু, সিঁড়ি ও কার্পেট সহ'], u: U.lump, q: 1 },
      { id: 'P20', t: ['Red carpet lane from the AVD building to the back of the stage, 10 ft lane, rope stanchions, path lights', 'AVD ভবন থেকে মঞ্চের পিছন পর্যন্ত লাল কার্পেট, ১০ ফুটের রাস্তা, দড়ির খুঁটি, পথের আলো'], u: U.rft, q: 160 },
      { id: 'P21', t: ['Sound and light desk platform 10 × 10 ft, 1.5 ft high, with cover', 'সাউন্ড ও আলোর ডেস্কের মঞ্চ ১০ × ১০ ফুট, ১.৫ ফুট উঁচু, ঢাকা সহ'], u: U.pc, q: 1 },
      { id: 'P22', t: ['Games pitch: 15 ft high net around 38 × 66 ft (goal posts from the college)', 'খেলার মাঠ: ৩৮ × ৬৬ ফুট ঘিরে ১৫ ফুট উঁচু জাল (গোলপোস্ট কলেজের)'], u: U.lump, q: 1 },
      { id: 'P23', t: ['Low picket fence for the kids zone (2 parts)', 'শিশুদের জায়গার নিচু বেড়া (২ ভাগ)'], u: U.rft, q: 160 },
      { id: 'P24', t: ['Welcome arch at the ground gate', 'মাঠের গেটে স্বাগত তোরণ'], u: U.pc, q: 1 },
      { id: 'P41', t: ['Simple flex gate at a campus gate (East Gate, West Gate); we give the design', 'ক্যাম্পাসের গেটে সাধারণ ফ্লেক্সের গেট (পূর্ব গেট, পশ্চিম গেট); নকশা আমাদের'], u: U.pc, q: 2 },
      { id: 'P25', t: ['12 ft bamboo flag pole near the gates and the ground (we give the flags)', 'গেট ও মাঠের কাছে ১২ ফুটের বাঁশের পতাকা-খুঁটি (পতাকা আমাদের)'], u: U.pc, q: 60 },
      { id: 'P26', t: ['Flowers: marigold at the ground gate and the flag dais (potted plants come from the college)', 'ফুল: মাঠের গেট ও পতাকা-মঞ্চে গাঁদা (টবের গাছ কলেজ থেকে)'], u: U.lump, q: 1 },
      { id: 'P42', t: ['Venue signs and direction boards: printed flex on frames (we give the design)', 'জায়গার নাম ও পথ-নির্দেশের বোর্ড: ফ্রেমে প্রিন্ট করা ফ্লেক্স (নকশা আমাদের)'], u: U.sqft, q: 1000 },
    ] },
    { t: ['D. Electric, lights and backup', 'ঘ. বিদ্যুৎ, আলো ও ব্যাকআপ'], lines: [
      { id: 'P27', t: ['Complete wiring as above, main board, earthing, licensed contractor, CESC Test Form', 'উপরের মতো সম্পূর্ণ ওয়্যারিং, মেন বোর্ড, আর্থিং, লাইসেন্সপ্রাপ্ত কন্ট্রাক্টর, CESC টেস্ট ফর্ম'], u: U.lump, q: 1 },
      { id: 'P28', t: ['Electric board 6 A (counters, food rows, R1–R6, desks, gate)', 'বিদ্যুতের বোর্ড ৬ A (কাউন্টার, খাবারের সারি, R1–R6, ডেস্ক, গেট)'], u: U.pc, q: 28 },
      { id: 'P29', t: ['Electric board 16 A (kitchen 2, kids 1, stage 2)', 'বিদ্যুতের বোর্ড ১৬ A (রান্নাঘর ২, শিশু ১, মঞ্চ ২)'], u: U.pc, q: 5 },
      { id: 'P30', t: ['Stage boards: sound 32 A (clean line) + lights 63 A three-phase', 'মঞ্চের বোর্ড: সাউন্ড ৩২ A (পরিষ্কার লাইন) + আলো ৬৩ A থ্রি-ফেজ'], u: U.set, q: 1 },
      { id: 'P31', t: ['Warm-white LED batten 20 W under the shamiana (evening only)', 'শামিয়ানার নীচে উষ্ণ-সাদা LED ব্যাটেন ২০ ওয়াট (শুধু সন্ধ্যার জন্য)'], u: U.pc, q: 60 },
      { id: 'P32', t: ['LED flood light 100 W for open areas', 'খোলা জায়গার জন্য LED ফ্লাড লাইট ১০০ ওয়াট'], u: U.pc, q: 20 },
      { id: 'P33', t: ['Fairy lights: ground gate and flag dais only', 'টুনি বাল্ব: শুধু মাঠের গেট ও পতাকা-মঞ্চ'], u: U.lump, q: 1 },
      { id: 'P34', t: ['Backup silent generator 125 kVA with changeover and operator (diesel extra, at actual)', 'ব্যাকআপ সাইলেন্ট জেনারেটর ১২৫ কেভিএ, চেঞ্জওভার ও অপারেটর সহ (ডিজেল আলাদা, যা লাগবে)'], u: U.day, q: 1 },
      { id: 'P35', t: ['Fire extinguishers: ABC 6 kg (20) + CO2 4.5 kg (4) + sand buckets (20)', 'অগ্নিনির্বাপক: ABC ৬ কেজি (২০) + CO2 ৪.৫ কেজি (৪) + বালির বালতি (২০)'], u: U.set, q: 1 },
    ] },
    { t: ['E. Bins and wash basins', 'ঙ. ডাস্টবিন ও হাত ধোয়ার বেসিন'], lines: [
      { id: 'P36', t: ['Wheelie bins 120 L, pair (green wet + blue dry)', 'চাকাওয়ালা বিন ১২০ লিটার, জোড়া (সবুজ ভেজা + নীল শুকনো)'], u: U.pair, q: 24 },
      { id: 'P37', t: ['Big bins behind the kitchen: 240 L × 2 + 1,100 L × 1', 'রান্নাঘরের পিছনে বড় বিন: ২৪০ লিটার × ২ + ১,১০০ লিটার × ১'], u: U.set, q: 1 },
      { id: 'P38', t: ['Movable wash basin with foot pedal, own water tank, soap, tissue, bucket', 'পায়ে চাপা নড়ানো যায় এমন বেসিন, নিজস্ব জলের ট্যাঙ্ক, সাবান, টিস্যু, বালতি'], u: U.pc, q: 12 },
    ] },
  ],
  ask: [['How many bamboo pillars will you use, and how high?', 'কতগুলো বাঁশের পিলার দেবেন, আর কত উঁচু?'], ['How many days do you need to build?', 'তৈরি করতে কত দিন লাগবে?'], ['Do you agree to fill and level all pits and leave the ground clean after the event, at no extra cost?', 'অনুষ্ঠানের পরে সব গর্ত ভরাট ও সমান করে মাঠ পরিষ্কার করে দিতে রাজি তো (আলাদা টাকা ছাড়া)?']],
},

/* ---------------- 02 Stage ---------------- */
{
  id: '02', no: `${MEMO}/02`, slug: 'stage', icon: 'stage', color: '#8a3f74', map: 'plan',
  t: ['Stage, truss roof, stage lights and stage décor', 'মঞ্চ, ট্রাস ছাদ, মঞ্চের আলো ও মঞ্চসজ্জা'],
  who: ['Stage builders and light vendors', 'মঞ্চ নির্মাতা ও আলোর বিক্রেতা'],
  short: ['40 × 24 ft stage, 4 ft high, open on 3 sides, with roof truss, ramp, a small light package for the evening show, flowers and dignitary furniture. Can be one bid with LED and sound.', '৪০ × ২৪ ফুট মঞ্চ, ৪ ফুট উঁচু, তিন দিক খোলা, ট্রাসের ছাদ, র‍্যাম্প, সন্ধ্যার অনুষ্ঠানের জন্য ছোট আলোর প্যাকেজ, ফুল ও অতিথিদের আসবাব। LED ও সাউন্ডের সঙ্গে একটাই কোটেশন দেওয়া যায়।'],
  blocks: [
    { h: ['Stage', 'মঞ্চ'], items: [
      ['On the east side of the ground, facing west. Deck 40 ft wide × 24 ft deep, 4 ft high, plywood on steel frames, black skirting, carpet. (The LED wall is 10 m = 33 ft wide, so 40 ft is enough.)', 'মাঠের পূর্ব দিকে, পশ্চিমমুখী। মঞ্চ ৪০ ফুট চওড়া × ২৪ ফুট গভীর, ৪ ফুট উঁচু, স্টিলের ফ্রেমে প্লাইউড, কালো স্কার্টিং, কার্পেট। (LED দেওয়াল ১০ মিটার = ৩৩ ফুট চওড়া, তাই ৪০ ফুটই যথেষ্ট।)'],
      ['Orchestra riser at the back: about 20 × 10 ft, 1 ft higher than the deck. Backstage strip 40 × 10 ft behind the LED wall, at deck height.', 'পিছনে বাজনার জন্য উঁচু মঞ্চ: প্রায় ২০ × ১০ ফুট, মঞ্চের থেকে ১ ফুট উঁচু। LED দেওয়ালের পিছনে মঞ্চের সমান উচ্চতায় ৪০ × ১০ ফুট ব্যাকস্টেজ।'],
      ['Open on three sides. Steps with railing at both front corners. Back ramp 1:8, about 32 ft long and 5 ft wide, with railing and carpet, from the red carpet.', 'তিন দিক খোলা। সামনের দুই কোণে রেলিং সহ সিঁড়ি। লাল কার্পেট থেকে পিছনের র‍্যাম্প ১:৮ ঢাল, প্রায় ৩২ ফুট লম্বা ও ৫ ফুট চওড়া, রেলিং ও কার্পেট সহ।'],
      ['Roof: ground-support box truss to suit the 40 × 24 ft stage (about 56 × 30 ft), roof sheet at about 26 ft. The front truss must carry the line-array speakers (ask the sound vendor for the weight).', 'ছাদ: ৪০ × ২৪ ফুট মঞ্চের মাপে মাটিতে দাঁড়ানো বক্স ট্রাস (প্রায় ৫৬ × ৩০ ফুট), প্রায় ২৬ ফুট উঁচুতে ছাদের শিট। সামনের ট্রাসে লাইন-অ্যারে স্পিকার ঝুলবে (ওজন সাউন্ডের বিক্রেতার কাছ থেকে জেনে নিন)।'],
      ['Main LED wall 10 × 4 m stands behind the deck (separate RFQ 03). Side flats either side of the LED and a front fascia with printed flex (we give the design).', '১০ × ৪ মিটারের প্রধান LED দেওয়াল মঞ্চের পিছনে থাকবে (আলাদা RFQ ০৩)। LED-র দুপাশে সাইড ফ্ল্যাট আর সামনে প্রিন্ট করা ফ্লেক্সের ফেসিয়া (নকশা আমরা দেব)।'],
      ['A 9 ft free strip in front of the stage for photographers, with a low barricade.', 'মঞ্চের সামনে ফটোগ্রাফারদের জন্য ৯ ফুট ফাঁকা জায়গা, নিচু ব্যারিকেড সহ।'],
    ] },
    { h: ['Stage lights', 'মঞ্চের আলো'], items: [
      ['It is a daytime event, so only a small light package for the evening music show: 12 LED PAR (RGBW), 4 moving heads, 2 blinders, 1 follow spot with operator, a low hazer, a DMX console with an operator.', 'অনুষ্ঠান দিনের বেলায়, তাই শুধু সন্ধ্যার গানের অনুষ্ঠানের জন্য ছোট আলোর প্যাকেজ: ১২টি LED PAR (RGBW), ৪টি মুভিং হেড, ২টি ব্লাইন্ডার, অপারেটর সহ ১টি ফলো স্পট, হালকা হেজার, অপারেটর সহ DMX কনসোল।'],
      ['Warm white front light on the speakers’ faces so they look good on camera and on the LED.', 'বক্তাদের মুখে উষ্ণ-সাদা সামনের আলো, যাতে ক্যামেরায় আর LED-তে ভালো দেখায়।'],
    ] },
    { h: ['Stage furniture and flowers', 'মঞ্চের আসবাব ও ফুল'], items: [
      ['12 dignitary chairs or sofas, 3 centre tables, 1 brass lamp stand (5 ft) with oil and wicks for lighting the lamp. The lectern comes from the college.', '১২টি অতিথি চেয়ার বা সোফা, ৩টি সেন্টার টেবিল, প্রদীপ জ্বালানোর জন্য তেল ও সলতে সহ ১টি পিতলের প্রদীপ-স্ট্যান্ড (৫ ফুট)। লেকটার্ন কলেজের।'],
      ['Fresh flowers on the stage front edge, lectern and lamp stand. The green room in the AVD building uses its own furniture; we need only 2 lit mirrors and 1 clothes rack.', 'মঞ্চের সামনের ধারে, লেকটার্নে ও প্রদীপে টাটকা ফুল। AVD ভবনের গ্রিন রুমে সেখানকার আসবাবই থাকবে; শুধু আলো দেওয়া ২টি আয়না ও ১টি জামা রাখার র‍্যাক লাগবে।'],
    ] },
    BUNDLE,
  ],
  parts: [
    { t: ['A. Structure', 'ক. কাঠামো'], lines: [
      { id: 'S01', t: ['Stage deck 40 × 24 ft, 4 ft high, steel frame, plywood, skirting, carpet', 'মঞ্চ ৪০ × ২৪ ফুট, ৪ ফুট উঁচু, স্টিলের ফ্রেম, প্লাইউড, স্কার্টিং, কার্পেট'], u: U.sqft, q: 960 },
      { id: 'S02', t: ['Orchestra riser about 20 × 10 ft (1 ft above the deck)', 'বাজনার উঁচু মঞ্চ প্রায় ২০ × ১০ ফুট (মঞ্চ থেকে ১ ফুট উঁচু)'], u: U.sqft, q: 200 },
      { id: 'S03', t: ['Backstage strip 40 × 10 ft at deck height', 'ব্যাকস্টেজ ৪০ × ১০ ফুট, মঞ্চের সমান উঁচু'], u: U.sqft, q: 400 },
      { id: 'S04', t: ['Front steps with railing (2) + back ramp 32 × 5 ft with railing and carpet', 'রেলিং সহ সামনের সিঁড়ি (২টি) + রেলিং ও কার্পেট সহ পিছনের র‍্যাম্প ৩২ × ৫ ফুট'], u: U.lump, q: 1 },
      { id: 'S05', t: ['Box truss roof to suit the 40 × 24 ft stage (about 56 × 30 ft), roof sheet at about 26 ft, front truss for line array', '৪০ × ২৪ ফুট মঞ্চের মাপে বক্স ট্রাসের ছাদ (প্রায় ৫৬ × ৩০ ফুট), প্রায় ২৬ ফুটে ছাদের শিট, লাইন-অ্যারের জন্য সামনের ট্রাস'], u: U.lump, q: 1 },
      { id: 'S06', t: ['Side flats + front fascia with printed flex (we give the design)', 'সাইড ফ্ল্যাট + সামনের ফেসিয়া, প্রিন্ট করা ফ্লেক্স সহ (নকশা আমাদের)'], u: U.sqft, q: 400 },
      { id: 'S07', t: ['Low barricade in front of the stage', 'মঞ্চের সামনে নিচু ব্যারিকেড'], u: U.rft, q: 60 },
    ] },
    { t: ['B. Stage lights', 'খ. মঞ্চের আলো'], lines: [
      { id: 'S08', t: ['Small light package for the evening show, as above (PARs, moving heads, blinders, hazer, front light, console)', 'সন্ধ্যার অনুষ্ঠানের জন্য উপরের মতো ছোট আলোর প্যাকেজ (PAR, মুভিং হেড, ব্লাইন্ডার, হেজার, সামনের আলো, কনসোল)'], u: U.day, q: 1 },
      { id: 'S09', t: ['Follow spot with operator', 'অপারেটর সহ ফলো স্পট'], u: U.pc, q: 1 },
      { id: 'S10', t: ['Light operator + crew, rehearsal on 9 January evening', 'আলোর অপারেটর ও কর্মী, ৯ জানুয়ারি সন্ধ্যায় মহড়া'], u: U.lump, q: 1 },
    ] },
    { t: ['C. Furniture and flowers', 'গ. আসবাব ও ফুল'], lines: [
      { id: 'S11', t: ['Dignitary chair or sofa on stage', 'মঞ্চে অতিথিদের চেয়ার বা সোফা'], u: U.pc, q: 12 },
      { id: 'S12', t: ['Centre table with cloth', 'কাপড় সহ সেন্টার টেবিল'], u: U.pc, q: 3 },
      { id: 'S13', t: ['Brass lamp stand with oil and wicks (lectern from the college)', 'তেল-সলতে সহ পিতলের প্রদীপ-স্ট্যান্ড (লেকটার্ন কলেজের)'], u: U.set, q: 1 },
      { id: 'S14', t: ['Fresh flowers: stage front, lectern, lamp, dignitary tables', 'টাটকা ফুল: মঞ্চের সামনে, লেকটার্ন, প্রদীপ, অতিথিদের টেবিল'], u: U.lump, q: 1 },
      { id: 'S15', t: ['Green room in the AVD building: 2 lit mirrors + 1 clothes rack', 'AVD ভবনের গ্রিন রুম: আলো দেওয়া ২টি আয়না + ১টি জামা রাখার র‍্যাক'], u: U.lump, q: 1 },
    ] },
  ],
  ask: [ASK_BUNDLE],
},

/* ---------------- 03 LED ---------------- */
{
  id: '03', no: `${MEMO}/03`, slug: 'led', icon: 'screen', color: '#2f5d9e', map: 'plan',
  t: ['LED screen: main wall and 2 big TVs', 'LED স্ক্রিন: প্রধান দেওয়াল ও ২টি বড় টিভি'],
  who: ['LED screen rental firms', 'LED স্ক্রিন ভাড়া দেওয়ার সংস্থা'],
  short: ['Main LED 10 × 4 m (P3.9 outdoor) behind the stage with a live camera, and two 75-inch TVs on stands for the back rows and the food area. Can be one bid with stage and sound.', 'মঞ্চের পিছনে লাইভ ক্যামেরা সহ প্রধান LED ১০ × ৪ মিটার (P3.9 আউটডোর), আর পিছনের সারি ও খাবারের জায়গার জন্য স্ট্যান্ডে ২টি ৭৫ ইঞ্চির টিভি। মঞ্চ ও সাউন্ডের সঙ্গে একটাই কোটেশন দেওয়া যায়।'],
  blocks: [
    { h: ['Main LED wall', 'প্রধান LED দেওয়াল'], items: [
      ['10 m wide × 4 m high (32.8 × 13.1 ft) = 20 × 8 cabinets of 500 × 500 mm, about 430 sq ft, behind the stage deck.', '১০ মিটার চওড়া × ৪ মিটার উঁচু (৩২.৮ × ১৩.১ ফুট) = ৫০০ × ৫০০ মিমি-র ২০ × ৮টি ক্যাবিনেট, প্রায় ৪৩০ বর্গফুট, মঞ্চের পিছনে।'],
      ['Pixel pitch P3.9 outdoor (P4.8 also accepted, say which). At least 4,500 nits so it reads in noon sun. IP65. Refresh rate at least 3,840 Hz so it does not flicker on camera.', 'পিক্সেল পিচ P3.9 আউটডোর (P4.8-ও চলবে, কোনটা দেবেন লিখুন)। অন্তত ৪,৫০০ নিট, যাতে দুপুরের রোদেও পড়া যায়। IP65। রিফ্রেশ রেট অন্তত ৩,৮৪০ Hz, যাতে ক্যামেরায় কাঁপে না।'],
      ['Bottom edge 8 ft above the ground, top edge about 21 ft. Ground-stacked or flown on your own truss.', 'নীচের ধার মাটি থেকে ৮ ফুট উপরে, উপরের ধার প্রায় ২১ ফুট। মাটিতে দাঁড় করানো বা নিজের ট্রাসে ঝোলানো।'],
    ] },
    { h: ['Two big TVs instead of extra screens', 'বাড়তি স্ক্রিনের বদলে ২টি বড় টিভি'], items: [
      ['No side screens and no repeat screens. Two 75-inch (or bigger) LED TVs on floor stands: one for the back rows of the hall, one in the food area. Both show the same live feed, by cable or wireless link.', 'পাশের স্ক্রিন বা রিপিট স্ক্রিন লাগবে না। মেঝের স্ট্যান্ডে ২টি ৭৫ ইঞ্চির (বা বড়) LED টিভি: একটি হলের পিছনের সারির জন্য, একটি খাবারের জায়গায়। দুটিতেই একই লাইভ ছবি, তার বা ওয়্যারলেস লিংকে।'],
    ] },
    { h: ['Control, camera and power', 'কন্ট্রোল, ক্যামেরা ও বিদ্যুৎ'], items: [
      ['Processor (Novastar or equal), video switcher with at least 4 inputs, spare cabinets, all cables. A laptop with an operator for our videos, slides and the sponsor loop.', 'প্রসেসর (নোভাস্টার বা সমমানের), অন্তত ৪টি ইনপুট সহ ভিডিও সুইচার, বাড়তি ক্যাবিনেট, সব তার। আমাদের ভিডিও, স্লাইড আর স্পনসরদের লুপ চালানোর জন্য অপারেটর সহ ল্যাপটপ।'],
      ['1 HD camera with an operator (we add 1 phone camera) and a vision mixer for the live feed to the LED and the TVs. Record the whole programme and give us the recording; we also stream from this feed.', 'LED ও টিভিতে লাইভ দেখানোর জন্য অপারেটর সহ ১টি HD ক্যামেরা (সঙ্গে আমাদের ১টি ফোন ক্যামেরা) ও ভিশন মিক্সার। পুরো অনুষ্ঠান রেকর্ড করে রেকর্ডিং আমাদের দিতে হবে; এই ছবি থেকেই আমরা লাইভ সম্প্রচার করব।'],
      ['ONE silent generator for the LED and the sound together, with fuel and an operator. If the sound vendor is another firm, you share it (write who brings it). Rehearsal on 9 January evening. Running time 10 January, 7 AM to 10:30 PM.', 'LED ও সাউন্ডের জন্য একসঙ্গে একটাই সাইলেন্ট জেনারেটর, জ্বালানি ও অপারেটর সহ। সাউন্ডের বিক্রেতা অন্য সংস্থা হলে ভাগ করে নেবেন (কে আনবেন লিখুন)। ৯ জানুয়ারি সন্ধ্যায় মহড়া। চলবে ১০ জানুয়ারি সকাল ৭টা থেকে রাত সাড়ে ১০টা।'],
    ] },
    BUNDLE,
  ],
  parts: [
    { t: ['A. Screen (rate per sq ft for the day) and TVs', 'ক. স্ক্রিন (সারাদিনের জন্য বর্গফুট প্রতি রেট) ও টিভি'], lines: [
      { id: 'L01', t: ['Main LED wall 10 × 4 m, P3.9 outdoor, 4,500+ nits, IP65', 'প্রধান LED দেওয়াল ১০ × ৪ মি, P3.9 আউটডোর, ৪,৫০০+ নিট, IP65'], u: U.sqft, q: 430 },
      { id: 'L03', t: ['75-inch LED TV on floor stand, with cable or wireless link (back rows, food area)', 'মেঝের স্ট্যান্ডে ৭৫ ইঞ্চির LED টিভি, তার বা ওয়্যারলেস লিংক সহ (পিছনের সারি, খাবারের জায়গা)'], u: U.pc, q: 2 },
    ] },
    { t: ['B. Structure, control, camera, power', 'খ. কাঠামো, কন্ট্রোল, ক্যামেরা, বিদ্যুৎ'], lines: [
      { id: 'L04', t: ['Truss or ground stack for the main LED wall (if not in the sq ft rate)', 'প্রধান LED দেওয়ালের ট্রাস বা মাটিতে দাঁড় করানোর কাঠামো (বর্গফুটের রেটে না থাকলে)'], u: U.lump, q: 1 },
      { id: 'L05', t: ['Processor, switcher, spare cabinets, cables, playback laptop with operator', 'প্রসেসর, সুইচার, বাড়তি ক্যাবিনেট, তার, অপারেটর সহ প্লেব্যাক ল্যাপটপ'], u: U.lump, q: 1 },
      { id: 'L06', t: ['Live camera set: 1 HD camera + operator + vision mixer, recording given to us', 'লাইভ ক্যামেরা: ১টি HD ক্যামেরা + অপারেটর + ভিশন মিক্সার, রেকর্ডিং আমাদের'], u: U.day, q: 1 },
      { id: 'L07', t: ['ONE silent generator for LED + sound together, with fuel and operator', 'LED + সাউন্ডের জন্য একসঙ্গে একটাই সাইলেন্ট জেনারেটর, জ্বালানি ও অপারেটর সহ'], u: U.day, q: 1 },
    ] },
  ],
  ask: [ASK_BUNDLE],
},

/* ---------------- 04 Sound ---------------- */
{
  id: '04', no: `${MEMO}/04`, slug: 'sound', icon: 'speaker', color: '#1f7a52', map: 'sound',
  t: ['Sound system for the stage and the whole campus', 'মঞ্চ ও পুরো ক্যাম্পাসের সাউন্ড সিস্টেম'],
  who: ['Sound system vendors', 'সাউন্ড সিস্টেমের বিক্রেতা'],
  short: ['Line array for the show, mixer, wireless and extender mics, speaker boxes across the campus (zones Z1–Z11) for songs and announcements, and the walkie-talkies for everyone. Power from the generator shared with the LED.', 'অনুষ্ঠানের জন্য লাইন অ্যারে, মিক্সার, ওয়্যারলেস ও এক্সটেন্ডার মাইক, গান ও ঘোষণার জন্য পুরো ক্যাম্পাসে স্পিকার বক্স (জোন Z1–Z11), আর সবার ওয়াকি-টকি। বিদ্যুৎ LED-র সঙ্গে ভাগের জেনারেটর থেকে।'],
  blocks: [
    { h: ['Main sound for the stage', 'মঞ্চের প্রধান সাউন্ড'], items: [
      ['Line array sized for a hall of about 8,500 sq ft: 2 hangs of 6 boxes (dual 10 or 12 inch), flown from the stage front truss, and 4–6 subwoofers (dual 18 inch) on the ground. Brands like JBL VTX, L-Acoustics, d&b, RCF, Martin or equal. Write your brand, model and box count.', 'প্রায় ৮,৫০০ বর্গফুটের হলের মাপে লাইন অ্যারে: মঞ্চের সামনের ট্রাসে দুদিকে ৬টি করে বক্স (ডুয়াল ১০ বা ১২ ইঞ্চি), মাটিতে ৪–৬টি সাবউফার (ডুয়াল ১৮ ইঞ্চি)। JBL VTX, L-Acoustics, d&b, RCF, Martin বা সমমানের। আপনার ব্র্যান্ড, মডেল ও বক্সের সংখ্যা লিখুন।'],
      ['4 front fills and 2 out-fills. 1 delay tower in the middle of the hall (D1 on the plan), 4 boxes, time-aligned, so the back rows hear clearly without making the front too loud.', '৪টি ফ্রন্ট ফিল ও ২টি আউট-ফিল। হলের মাঝখানে ১টি ডিলে টাওয়ার (নকশায় D1), ৪টি বক্স, সময় মিলিয়ে, যাতে সামনে বেশি জোর না করেই পিছনের সারি পরিষ্কার শোনে।'],
      ['Stage: 8 monitor wedges (15 inch) and 1 pair of side fills.', 'মঞ্চে: ৮টি মনিটর ওয়েজ (১৫ ইঞ্চি) ও ১ জোড়া সাইড ফিল।'],
      ['Mixer: digital console with 32 or more channels and a stage box at the sound desk (FOH, middle of the hall), plus 1 small spare mixer.', 'মিক্সার: হলের মাঝখানে সাউন্ড ডেস্কে (FOH) ৩২ বা তার বেশি চ্যানেলের ডিজিটাল কনসোল ও স্টেজ বক্স, আর ১টি ছোট বাড়তি মিক্সার।'],
    ] },
    { h: ['Mics', 'মাইক'], items: [
      ['8 wireless handheld (digital UHF, Shure or Sennheiser), 4 wireless lapel or headset, 2 gooseneck mics on the lectern, 8 wired vocal mics with stands, 1 instrument mic kit (drums, 6 instrument mics, 8 DI boxes).', '৮টি ওয়্যারলেস হ্যান্ডহেল্ড (ডিজিটাল UHF, শিওর বা সেনহাইজার), ৪টি ওয়্যারলেস ল্যাপেল বা হেডসেট, লেকটার্নে ২টি গুজনেক মাইক, স্ট্যান্ড সহ ৮টি তারওয়ালা ভোকাল মাইক, ১টি বাজনার মাইক কিট (ড্রাম, ৬টি বাজনার মাইক, ৮টি DI বক্স)।'],
      ['2 extender (roaming) wireless mics that work anywhere in the hall, for anchors and the audience, with antenna distribution.', 'হলের যে কোনো জায়গা থেকে চলবে এমন ২টি এক্সটেন্ডার (ঘোরানো) ওয়্যারলেস মাইক, সঞ্চালক ও দর্শকদের জন্য, অ্যান্টেনা ডিস্ট্রিবিউশন সহ।'],
      ['1 paging mic station at the help desk that can announce on any zone or on all zones (the sound desk can also announce from the mixer).', 'সাহায্য কেন্দ্রে ১টি পেজিং মাইক, যা দিয়ে যে কোনো জোনে বা সব জোনে একসঙ্গে ঘোষণা করা যাবে (সাউন্ড ডেস্ক থেকেও মিক্সারে ঘোষণা করা যাবে)।'],
      ['16 walkie-talkies with chargers for one common pool: stage, sound, light, organisers and security.', 'একটাই সাধারণ ভাণ্ডারের জন্য চার্জার সহ ১৬টি ওয়াকি-টকি: মঞ্চ, সাউন্ড, আলো, আয়োজক ও নিরাপত্তা।'],
    ] },
    { h: ['Speaker boxes across the campus (zones)', 'পুরো ক্যাম্পাসে স্পিকার বক্স (জোন)'], items: [
      ['Songs play softly all day, and announcements go out on top (the music dips when someone speaks). Each zone has its own volume. 100 V line or powered speakers, with a zone mixer or matrix.', 'সারাদিন আস্তে গান চলবে, আর ঘোষণা তার উপরে শোনা যাবে (কেউ কথা বললে গান নিজে থেকে কমে যাবে)। প্রতিটি জোনের আলাদা ভলিউম। ১০০ V লাইন বা পাওয়ার্ড স্পিকার, জোন মিক্সার বা ম্যাট্রিক্স সহ।'],
      ['Z1 gate, entry pen and registration points outside: 3 · Z2 stall walkway: 2 · Z3 food area and counters: 3 · Z4 kids zone (low volume): 1 · Z5 games pitch: 1 · Z6 toilets and photo wall: 1 · Z7 flag dais and lawn: 1 · Z8 kitchen and pick-up (announcements only): 1 · Z9 green room in the AVD building (stage feed): 1 · Z10 campus road to the East Gate: 3 · Z11 campus road to the West Gate: 3. Total about 20 boxes.', 'Z1 গেট, প্রবেশ-ঘের ও বাইরের রেজিস্ট্রেশনের জায়গা: ৩ · Z2 স্টলের রাস্তা: ২ · Z3 খাবারের জায়গা ও কাউন্টার: ৩ · Z4 শিশুদের জায়গা (কম ভলিউম): ১ · Z5 খেলার মাঠ: ১ · Z6 শৌচাগার ও ফটো ওয়াল: ১ · Z7 পতাকা-মঞ্চ ও লন: ১ · Z8 রান্নাঘর ও পিক-আপ (শুধু ঘোষণা): ১ · Z9 AVD ভবনের গ্রিন রুম (মঞ্চের আওয়াজ): ১ · Z10 পূর্ব গেট পর্যন্ত ক্যাম্পাসের রাস্তা: ৩ · Z11 পশ্চিম গেট পর্যন্ত রাস্তা: ৩। মোট প্রায় ২০টি বক্স।'],
      ['Flag hoisting at the dais: national anthem played clearly on Z7.', 'পতাকা-মঞ্চে পতাকা তোলার সময় Z7-এ জাতীয় সংগীত পরিষ্কার বাজবে।'],
    ] },
    { h: ['Loudness (decibel) and rules', 'আওয়াজের মাত্রা (ডেসিবেল) ও নিয়ম'], items: [
      ['Music show: about 95–100 dB(A) at the sound desk, never above 100 dB(A) averaged over 15 minutes. Speeches: 80–85 dB(A). Campus zone boxes: 70–75 dB(A) at 3 m. Kids zone: 65 dB(A) or less.', 'গানের অনুষ্ঠান: সাউন্ড ডেস্কে প্রায় ৯৫–১০০ dB(A), ১৫ মিনিটের গড়ে কখনও ১০০ dB(A)-র বেশি নয়। বক্তৃতা: ৮০–৮৫ dB(A)। ক্যাম্পাসের জোন বক্স: ৩ মিটার দূরে ৭০–৭৫ dB(A)। শিশুদের জায়গা: ৬৫ dB(A) বা কম।'],
      ['Follow the West Bengal Pollution Control Board rules: sound limiter fitted, and all sound off by 10 PM. Flats are just behind the north wall.', 'পশ্চিমবঙ্গ দূষণ নিয়ন্ত্রণ পর্ষদের নিয়ম মানতে হবে: সাউন্ড লিমিটার লাগানো থাকবে, আর রাত ১০টার মধ্যে সব আওয়াজ বন্ধ। উত্তরের দেওয়ালের ঠিক পিছনেই ফ্ল্যাট।'],
      ['Sound check 9 January, 5–9 PM, and 10 January from 7 AM. The singer’s team will use this system. Power comes from the one silent generator shared with the LED (RFQ 03, line L07).', '৯ জানুয়ারি বিকেল ৫টা থেকে রাত ৯টা আর ১০ জানুয়ারি সকাল ৭টা থেকে সাউন্ড চেক। গায়কের দলও এই সিস্টেমই ব্যবহার করবে। বিদ্যুৎ আসবে LED-র সঙ্গে ভাগের একটাই সাইলেন্ট জেনারেটর থেকে (RFQ ০৩, লাইন L07)।'],
    ] },
    BUNDLE,
  ],
  parts: [
    { t: ['A. Main sound', 'ক. প্রধান সাউন্ড'], lines: [
      { id: 'D01', t: ['Line array 2 × 6 boxes + 4–6 subwoofers, amps, processor (write brand and box count)', 'লাইন অ্যারে ২ × ৬ বক্স + ৪–৬ সাবউফার, অ্যাম্প, প্রসেসর (ব্র্যান্ড ও বক্সের সংখ্যা লিখুন)'], u: U.set, q: 1 },
      { id: 'D02', t: ['Front fills (4) + out-fills (2)', 'ফ্রন্ট ফিল (৪) + আউট-ফিল (২)'], u: U.set, q: 1 },
      { id: 'D03', t: ['Delay tower with 4 boxes, time-aligned (D1)', '৪ বক্সের ডিলে টাওয়ার, সময় মেলানো (D1)'], u: U.pc, q: 1 },
      { id: 'D04', t: ['Stage monitors: 8 wedges + 1 pair side fills', 'মঞ্চের মনিটর: ৮টি ওয়েজ + ১ জোড়া সাইড ফিল'], u: U.set, q: 1 },
      { id: 'D05', t: ['Digital mixer 32+ channels with stage box + spare small mixer', 'স্টেজ বক্স সহ ৩২+ চ্যানেলের ডিজিটাল মিক্সার + ছোট বাড়তি মিক্সার'], u: U.set, q: 1 },
    ] },
    { t: ['B. Mics', 'খ. মাইক'], lines: [
      { id: 'D06', t: ['Wireless handheld mic (digital UHF)', 'ওয়্যারলেস হ্যান্ডহেল্ড মাইক (ডিজিটাল UHF)'], u: U.pc, q: 8 },
      { id: 'D07', t: ['Wireless lapel or headset mic', 'ওয়্যারলেস ল্যাপেল বা হেডসেট মাইক'], u: U.pc, q: 4 },
      { id: 'D08', t: ['Gooseneck lectern mic', 'লেকটার্নের গুজনেক মাইক'], u: U.pc, q: 2 },
      { id: 'D09', t: ['Wired vocal mic with stand', 'স্ট্যান্ড সহ তারওয়ালা ভোকাল মাইক'], u: U.pc, q: 8 },
      { id: 'D10', t: ['Instrument mic kit (drums, 6 mics, 8 DI)', 'বাজনার মাইক কিট (ড্রাম, ৬ মাইক, ৮ DI)'], u: U.set, q: 1 },
      { id: 'D11', t: ['Extender (roaming) wireless mic with antenna distribution', 'অ্যান্টেনা ডিস্ট্রিবিউশন সহ এক্সটেন্ডার (ঘোরানো) ওয়্যারলেস মাইক'], u: U.pc, q: 2 },
      { id: 'D12', t: ['Paging mic station (help desk)', 'পেজিং মাইক (সাহায্য কেন্দ্র)'], u: U.pc, q: 1 },
    ] },
    { t: ['C. Campus zones', 'গ. ক্যাম্পাসের জোন'], lines: [
      { id: 'D13', t: ['Zone speaker box (column or horn) fixed on pole or wall, Z1–Z11', 'খুঁটি বা দেওয়ালে লাগানো জোন স্পিকার বক্স (কলাম বা হর্ন), Z1–Z11'], u: U.pc, q: 20 },
      { id: 'D14', t: ['Zone mixer/matrix, amplifiers, music player, auto music dip, cables', 'জোন মিক্সার/ম্যাট্রিক্স, অ্যাম্প, গান চালানোর যন্ত্র, গান নিজে থেকে কমার ব্যবস্থা, তার'], u: U.lump, q: 1 },
    ] },
    { t: ['D. Crew, power and extras', 'ঘ. কর্মী, বিদ্যুৎ ও অন্যান্য'], lines: [
      { id: 'D15', t: ['Sound engineer (FOH) + monitor engineer + 3 technicians, sound check 9 and 10 Jan', 'সাউন্ড ইঞ্জিনিয়ার (FOH) + মনিটর ইঞ্জিনিয়ার + ৩ জন টেকনিশিয়ান, ৯ ও ১০ জানুয়ারি সাউন্ড চেক'], u: U.lump, q: 1 },
      { id: 'D18', t: ['Walkie-talkie with charger, one pool for stage, sound, light, organisers and security', 'চার্জার সহ ওয়াকি-টকি, মঞ্চ, সাউন্ড, আলো, আয়োজক ও নিরাপত্তার জন্য একটাই ভাণ্ডার'], u: U.pc, q: 16 },
    ] },
  ],
  ask: [ASK_BUNDLE],
},

/* ---------------- 05 Food ---------------- */
{
  id: '05', no: `${MEMO}/05`, slug: 'food', icon: 'food', color: '#c27c12', map: 'plan',
  t: ['Food and catering (full catering, cook team or serving team)', 'খাবার ও ক্যাটারিং (পুরো ক্যাটারিং, রান্নার দল বা পরিবেশনের দল)'],
  who: ['Caterers, cook teams (thakur) and serving teams', 'ক্যাটারার, রান্নার দল (ঠাকুর) ও পরিবেশনের দল'],
  short: ['Breakfast, lunch, evening snacks and dinner (about 1,050 at lunch and about 500 at dinner, counted by pre-booking), water refill stations, and packets for drivers and crew. We pay only for plates served. Quote full catering, or only cooking, or only serving.', 'জলখাবার, দুপুরের খাবার, বিকেলের টিফিন ও রাতের খাবার (দুপুরে প্রায় ১,০৫০ জন, রাতে প্রায় ৫০০ জন, আগাম বুকিং থেকে গোনা), জল ভরার জায়গা, আর ড্রাইভার ও কর্মীদের প্যাকেট। যত থালা পরিবেশন হবে শুধু তারই টাকা। পুরো ক্যাটারিং, বা শুধু রান্না, বা শুধু পরিবেশনের রেট দিন।'],
  blocks: [
    { h: ['Meal times and how food is served', 'খাওয়ার সময় ও কীভাবে পরিবেশন'], items: [
      ['Welcome breakfast and tea: 8:00–10:30 AM. Lunch: 12:30–3:30 PM in two waves (12:30 and 2:00). Evening snacks and tea: 4:30–6:00 PM. Dinner: 8:00–10:00 PM, only for those with a dinner coupon (about 500).', 'স্বাগত জলখাবার ও চা: সকাল ৮টা–সাড়ে ১০টা। দুপুরের খাবার: সাড়ে ১২টা–সাড়ে ৩টা, দুই দফায় (সাড়ে ১২টা ও ২টো)। বিকেলের টিফিন ও চা: সাড়ে ৪টা–৬টা। রাতের খাবার: রাত ৮টা–১০টা, শুধু যাঁদের রাতের খাবারের কুপন আছে (প্রায় ৫০০ জন)।'],
      ['Waiters serve at the tables all day (the programme never stops for lunch). 3 buffet rows side by side: Non-veg 1 · Veg · Non-veg 2, each 28 ft long, served from behind, refilled from a staff aisle that runs into the kitchen.', 'সারাদিন ওয়েটাররা টেবিলে খাবার দেবেন (খাওয়ার জন্য অনুষ্ঠান থামবে না)। পাশাপাশি ৩টি বুফে সারি: আমিষ ১ · নিরামিষ · আমিষ ২, প্রতিটি ২৮ ফুট লম্বা, পিছন থেকে পরিবেশন, রান্নাঘরে যাওয়া কর্মীদের রাস্তা দিয়ে ভরানো।'],
      ['Live counters are optional (up to 10, 8 ft each, along the north wall): paan, ice cream, live pizza, fuchka, snacks, tea and coffee. Some brands may run their own counters, so quote per counter.', 'লাইভ কাউন্টার ঐচ্ছিক (১০টি পর্যন্ত, প্রতিটি ৮ ফুট, উত্তরের দেওয়াল বরাবর): পান, আইসক্রিম, লাইভ পিৎজা, ফুচকা, স্ন্যাকস, চা ও কফি। কিছু ব্র্যান্ড নিজেরাই কাউন্টার চালাতে পারে, তাই কাউন্টার প্রতি রেট দিন।'],
      ['Water: refill stations with 20 L jars and paper cups all over the ground (plastic-free). Bottles only for the stage and VIPs.', 'জল: সারা মাঠে ২০ লিটারের জার ও কাগজের কাপ দিয়ে জল ভরার জায়গা (প্লাস্টিক-মুক্ত)। বোতল শুধু মঞ্চ ও ভিআইপিদের জন্য।'],
      ['The pandal vendor builds a 32 × 60 ft kitchen frame and the gas cage. You bring your own kitchen tent or cover for it. Commercial gas cylinders in the cage outside. No open flame inside the pandal.', 'প্যান্ডেলের বিক্রেতা ৩২ × ৬০ ফুটের রান্নাঘরের ফ্রেম ও গ্যাসের খাঁচা বানাবেন। তার উপর আপনার নিজের রান্নাঘরের তাঁবু বা ঢাকা আনবেন। বাণিজ্যিক গ্যাস সিলিন্ডার বাইরে খাঁচায়। প্যান্ডেলের ভিতরে খোলা আগুন নয়।'],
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
      ['FSSAI licence. Clean uniform, caps and gloves for all staff. Free food tasting for the committee about one week before the order is final.', 'FSSAI লাইসেন্স। সব কর্মীর পরিষ্কার পোশাক, টুপি ও গ্লাভস। অর্ডার চূড়ান্ত হওয়ার প্রায় এক সপ্তাহ আগে কমিটির জন্য বিনা খরচে খাবার চেখে দেখার ব্যবস্থা।'],
      ['Eco-friendly plates and cups (areca or sal leaf plates, paper or clay cups, wooden spoons). No single-use plastic.', 'পরিবেশবান্ধব থালা ও কাপ (সুপারি বা শালপাতার থালা, কাগজ বা মাটির কাপ, কাঠের চামচ)। একবার-ব্যবহারের প্লাস্টিক নয়।'],
      ['The cook team and the serving team can be the same firm or two different firms. Quote any part.', 'রান্নার দল আর পরিবেশনের দল একই সংস্থা হতে পারে, আবার আলাদাও হতে পারে। যে কোনো অংশের রেট দিন।'],
      ['We count every meal. Pre-booking gives the number, and the QR meal scan counts each plate. We pay only for plates served, at the rate you quote, not for a fixed number.', 'প্রতিটি খাবার গোনা হবে। আগাম বুকিং থেকে সংখ্যা জানা যাবে, আর QR মিল-স্ক্যানে প্রতিটি থালা গোনা হবে। যত থালা পরিবেশন হবে শুধু তারই টাকা, আপনার রেটে; নির্দিষ্ট সংখ্যার নয়।'],
      ['Leave the kitchen and the food area clean: take away all food waste and garbage the same night.', 'রান্নাঘর ও খাবারের জায়গা পরিষ্কার করে দেবেন: সব খাবারের বর্জ্য ও আবর্জনা সেই রাতেই সরিয়ে নেবেন।'],
    ] },
  ],
  parts: [
    { t: ['A. Full catering: cooking + serving (rate per head per meal)', 'ক. পুরো ক্যাটারিং: রান্না + পরিবেশন (প্রতি বেলায় মাথাপিছু রেট)'], lines: [
      { id: 'F01', t: ['Welcome breakfast + tea/coffee', 'স্বাগত জলখাবার + চা/কফি'], u: U.head, q: 900 },
      { id: 'F02', t: ['Lunch, Menu A (with mutton)', 'দুপুরের খাবার, মেনু A (মাটন সহ)'], u: U.head, q: 1050 },
      { id: 'F03', t: ['Lunch, Menu B (with chicken instead of mutton)', 'দুপুরের খাবার, মেনু B (মাটনের বদলে চিকেন)'], u: U.head, q: 1050 },
      { id: 'F04', t: ['Veg lunch (paneer, chhanar dalna)', 'নিরামিষ দুপুরের খাবার (পনির, ছানার ডালনা)'], u: U.head, q: 150 },
      { id: 'F05', t: ['Evening snacks + tea/coffee', 'বিকেলের টিফিন + চা/কফি'], u: U.head, q: 1000 },
      { id: 'F06', t: ['Dinner (by coupon)', 'রাতের খাবার (কুপনে)'], u: U.head, q: 500 },
      { id: 'F07', t: ['Optional: live counter, staffed all day (say what you serve): paan, ice cream, pizza, fuchka ×2, snacks ×2, water & soft drinks, tea & coffee ×2', 'ঐচ্ছিক: লাইভ কাউন্টার, সারাদিন লোক সহ (কী দেবেন লিখুন): পান, আইসক্রিম, পিৎজা, ফুচকা ×২, স্ন্যাকস ×২, জল ও ঠান্ডা পানীয়, চা ও কফি ×২'], u: U.cnt, q: 10 },
      { id: 'F08', t: ['Packaged drinking water 500 ml (stage and VIPs only)', 'প্যাকেট করা খাবার জল ৫০০ মিলি (শুধু মঞ্চ ও ভিআইপি)'], u: U.btl, q: 300 },
      { id: 'F09', t: ['Drinking water jar 20 L with dispenser, for refill stations', 'জল ভরার জায়গার জন্য ডিসপেন্সার সহ খাবার জলের জার ২০ লিটার'], u: U.jar, q: 120 },
      { id: 'F21', t: ['Paper cup for water (refill stations)', 'জলের কাগজের কাপ (জল ভরার জায়গা)'], u: U.pc, q: 6000 },
    ] },
    { t: ['B. Packets for drivers and crew', 'খ. ড্রাইভার ও কর্মীদের প্যাকেট'], lines: [
      { id: 'F10', t: ['Breakfast packet', 'জলখাবারের প্যাকেট'], u: U.pkt, q: 270 },
      { id: 'F11', t: ['Lunch packet (rice, dal, sabji, egg or chicken curry)', 'দুপুরের প্যাকেট (ভাত, ডাল, সবজি, ডিম বা চিকেন কারি)'], u: U.pkt, q: 270 },
      { id: 'F12', t: ['Dinner packet', 'রাতের প্যাকেট'], u: U.pkt, q: 200 },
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
      { id: 'F20', t: ['Eco-friendly plate + bowl + glass + spoon set', 'পরিবেশবান্ধব থালা + বাটি + গ্লাস + চামচের সেট'], u: U.set, q: 3600 },
    ] },
  ],
},

/* ---------------- 06 Security ---------------- */
{
  id: '06', no: `${MEMO}/06`, slug: 'security', icon: 'shield', color: '#2a251f', map: 'security',
  t: ['Security service and bouncers', 'নিরাপত্তা পরিষেবা ও বাউন্সার'],
  who: ['Licensed security agencies (PSARA)', 'লাইসেন্সপ্রাপ্ত নিরাপত্তা সংস্থা (PSARA)'],
  short: ['4 bouncers, 8 guards and 4 lady guards on the day at fixed posts (NCC/NSS student volunteers help), a supervisor, night guards for the pandal and metal detectors.', 'অনুষ্ঠানের দিন নির্দিষ্ট জায়গায় ৪ জন বাউন্সার, ৮ জন রক্ষী ও ৪ জন মহিলা রক্ষী (সাহায্য করবেন NCC/NSS ছাত্র স্বেচ্ছাসেবক), একজন সুপারভাইজার, প্যান্ডেলের রাতের পাহারা ও মেটাল ডিটেক্টর।'],
  blocks: [
    { h: ['Posts on the day (see the plan)', 'অনুষ্ঠানের দিনের পোস্ট (নকশা দেখুন)'], items: [
      ['G1 entry pen, QR check: 2 bouncers + 1 guard + 1 lady guard (for ladies), with student volunteers. G2 road outside the gate and registration points: 1 guard. G3 stage front: 1 bouncer. G4 backstage, red carpet and green room: 1 guard.', 'G1 প্রবেশ-ঘের, QR পরীক্ষা: ২ বাউন্সার + ১ রক্ষী + ১ মহিলা রক্ষী (মহিলাদের জন্য), সঙ্গে ছাত্র স্বেচ্ছাসেবক। G2 গেটের বাইরের রাস্তা ও রেজিস্ট্রেশনের জায়গা: ১ রক্ষী। G3 মঞ্চের সামনে: ১ বাউন্সার। G4 ব্যাকস্টেজ, লাল কার্পেট ও গ্রিন রুম: ১ রক্ষী।'],
      ['G5 kitchen and staff door: 1 guard. G6 stall walkway: student volunteers. G7 kids zone: 1 lady guard. G8 ladies toilets: 1 lady guard. G9 East campus gate: 2 guards. G10 West campus gate: 2 guards. G11 floating (VIPs, help desk, cash desk): 1 bouncer + the supervisor + 1 lady guard.', 'G5 রান্নাঘর ও কর্মীদের দরজা: ১ রক্ষী। G6 স্টলের রাস্তা: ছাত্র স্বেচ্ছাসেবক। G7 শিশুদের জায়গা: ১ মহিলা রক্ষী। G8 মহিলাদের শৌচাগার: ১ মহিলা রক্ষী। G9 ক্যাম্পাসের পূর্ব গেট: ২ রক্ষী। G10 ক্যাম্পাসের পশ্চিম গেট: ২ রক্ষী। G11 ঘুরে ঘুরে (ভিআইপি, সাহায্য কেন্দ্র, টাকার ডেস্ক): ১ বাউন্সার + সুপারভাইজার + ১ মহিলা রক্ষী।'],
      ['Duty on 10 January: 7 AM to 11 PM. Night guards for the pandal and goods: 4 guards each night from 7 January to 10 January (8 PM to 8 AM).', '১০ জানুয়ারি ডিউটি: সকাল ৭টা থেকে রাত ১১টা। প্যান্ডেল ও জিনিসপত্র পাহারার জন্য ৭ থেকে ১০ জানুয়ারি প্রতি রাতে ৪ জন রক্ষী (রাত ৮টা থেকে সকাল ৮টা)।'],
    ] },
    { h: ['Must have', 'অবশ্যই চাই'], items: [
      ['PSARA licence, police-verified staff, uniform and photo ID, no alcohol on duty, polite to elders and guests.', 'PSARA লাইসেন্স, পুলিশ-যাচাই করা কর্মী, পোশাক ও ছবি দেওয়া পরিচয়পত্র, ডিউটিতে মদ নয়, প্রবীণ ও অতিথিদের সঙ্গে ভদ্র ব্যবহার।'],
      ['They let in only people with a valid QR ID card (our volunteers scan it). They work under our security in-charge.', 'শুধু বৈধ QR আইডি কার্ড থাকলেই ঢুকতে দেবেন (আমাদের স্বেচ্ছাসেবকরা স্ক্যান করবেন)। আমাদের নিরাপত্তা-প্রধানের নির্দেশে কাজ করবেন।'],
      ['Walkie-talkies for your team come from our common pool (sound vendor, RFQ 04).', 'আপনার দলের ওয়াকি-টকি আসবে আমাদের সাধারণ ভাণ্ডার থেকে (সাউন্ডের বিক্রেতা, RFQ ০৪)।'],
    ] },
  ],
  parts: [
    { t: ['A. On 10 January (7 AM–11 PM)', 'ক. ১০ জানুয়ারি (সকাল ৭টা–রাত ১১টা)'], lines: [
      { id: 'X01', t: ['Bouncer (black uniform)', 'বাউন্সার (কালো পোশাক)'], u: U.man, q: 4 },
      { id: 'X02', t: ['Security guard (male, uniform)', 'নিরাপত্তারক্ষী (পুরুষ, পোশাক সহ)'], u: U.man, q: 8 },
      { id: 'X03', t: ['Lady security guard', 'মহিলা নিরাপত্তারক্ষী'], u: U.man, q: 4 },
      { id: 'X04', t: ['Supervisor', 'সুপারভাইজার'], u: U.man, q: 1 },
    ] },
    { t: ['B. Nights and metal detectors', 'খ. রাতের পাহারা ও মেটাল ডিটেক্টর'], lines: [
      { id: 'X05', t: ['Night guard for pandal and goods, 7–10 January (8 PM–8 AM)', 'প্যান্ডেল ও জিনিস পাহারার রাতের রক্ষী, ৭–১০ জানুয়ারি (রাত ৮টা–সকাল ৮টা)'], u: U.night, q: 16 },
      { id: 'X06', t: ['Handheld metal detector', 'হাতে ধরা মেটাল ডিটেক্টর'], u: U.pc, q: 4 },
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
  short: ['About 8 units for ladies and 7 for gents at the south-west corner, hand-wash stations and cleaners every 30 minutes. The college toilets are also open, with cleaners. Per-unit rates.', 'দক্ষিণ-পশ্চিম কোণে মহিলাদের প্রায় ৮টি আর পুরুষদের ৭টি ইউনিট, হাত ধোয়ার ব্যবস্থা, আর প্রতি ৩০ মিনিটে পরিষ্কার। কলেজের শৌচাগারও খোলা থাকবে, সাফাইকর্মী সহ। ইউনিট প্রতি রেট।'],
  blocks: [
    { h: ['What we need', 'কী চাই'], items: [
      ['Ladies: 5 Indian-style + 3 western-style bio-toilets (1 of them wheelchair-friendly), screened, with a female attendant. Gents: 5 urinals + 2 bio-toilet latrines along the west fence, screened.', 'মহিলা: ৫টি ভারতীয় ধাঁচের + ৩টি পশ্চিমী ধাঁচের বায়ো-টয়লেট (তার ১টি হুইলচেয়ারে যাওয়া যায় এমন), আড়াল দেওয়া, একজন মহিলা সহকারী সহ। পুরুষ: পশ্চিমের বেড়া বরাবর ৫টি ইউরিনাল + ২টি বায়ো-টয়লেট, আড়াল দেওয়া।'],
      ['Each unit: light inside, lock, water tank, mug, hand-wash nearby. 3 hand-wash stations with water tanks and soap.', 'প্রতিটি ইউনিটে: ভিতরে আলো, তালা, জলের ট্যাঙ্ক, মগ, কাছেই হাত ধোয়ার জায়গা। জলের ট্যাঙ্ক ও সাবান সহ ৩টি হাত ধোয়ার জায়গা।'],
      ['We also open the campus building toilets, so we take fewer units. Please give a rate per unit. Also quote for 4 cleaners for the campus toilets.', 'ক্যাম্পাসের ভবনের শৌচাগারও খোলা থাকবে, তাই কম ইউনিট নিচ্ছি। ইউনিট প্রতি রেট দিন। ক্যাম্পাসের শৌচাগারের জন্য ৪ জন সাফাইকর্মীর রেটও দিন।'],
      ['Cleaners clean every 30 minutes, 7 AM to 11 PM, with phenyl, soap, tissue and air freshener. Delivery by 9 January, 4 PM; removal on 11 January. Emptying (suction) on 10 January if needed.', 'সাফাইকর্মীরা সকাল ৭টা থেকে রাত ১১টা প্রতি ৩০ মিনিটে পরিষ্কার করবেন, ফিনাইল, সাবান, টিস্যু ও এয়ার ফ্রেশনার সহ। ৯ জানুয়ারি বিকেল ৪টার মধ্যে পৌঁছে দেওয়া; ১১ জানুয়ারি তুলে নেওয়া। দরকার হলে ১০ জানুয়ারি খালি করা (সাকশন)।'],
    ] },
  ],
  parts: [
    { t: ['A. Units (rate per unit for the event)', 'ক. ইউনিট (অনুষ্ঠানের জন্য ইউনিট প্রতি রেট)'], lines: [
      { id: 'T01', t: ['Ladies bio-toilet, Indian style', 'মহিলাদের বায়ো-টয়লেট, ভারতীয় ধাঁচ'], u: U.unit, q: 5 },
      { id: 'T02', t: ['Ladies bio-toilet, western style (1 wheelchair-friendly)', 'মহিলাদের বায়ো-টয়লেট, পশ্চিমী ধাঁচ (১টি হুইলচেয়ার-উপযোগী)'], u: U.unit, q: 3 },
      { id: 'T03', t: ['Gents urinal (per user place)', 'পুরুষদের ইউরিনাল (প্রতি জনের জায়গা)'], u: U.unit, q: 5 },
      { id: 'T04', t: ['Gents bio-toilet latrine', 'পুরুষদের বায়ো-টয়লেট'], u: U.unit, q: 2 },
      { id: 'T05', t: ['Hand-wash station with water tank and soap', 'জলের ট্যাঙ্ক ও সাবান সহ হাত ধোয়ার জায়গা'], u: U.unit, q: 3 },
      { id: 'T06', t: ['Privacy screens, signs and lights', 'আড়াল, সাইনবোর্ড ও আলো'], u: U.lump, q: 1 },
      { id: 'T07', t: ['Water refill and suction emptying on the day', 'অনুষ্ঠানের দিন জল ভরা ও সাকশনে খালি করা'], u: U.lump, q: 1 },
    ] },
    { t: ['B. Cleaners (7 AM–11 PM, every 30 minutes)', 'খ. সাফাইকর্মী (সকাল ৭টা–রাত ১১টা, প্রতি ৩০ মিনিটে)'], lines: [
      { id: 'T08', t: ['Cleaner for the bio-toilets (male for gents, female for ladies) with materials', 'বায়ো-টয়লেটের সাফাইকর্মী (পুরুষদের জন্য পুরুষ, মহিলাদের জন্য মহিলা), জিনিস সহ'], u: U.man, q: 4 },
      { id: 'T09', t: ['Cleaner for the campus building toilets, with materials', 'ক্যাম্পাসের ভবনের শৌচাগারের সাফাইকর্মী, জিনিস সহ'], u: U.man, q: 4 },
    ] },
  ],
},

/* ---------------- 09 Photography ---------------- */
{
  id: '09', no: `${MEMO}/09`, slug: 'photo', icon: 'camera', color: '#6d4bb3', map: 'plan',
  t: ['Photography, video and the selfie zone', 'ফটোগ্রাফি, ভিডিও ও সেলফি জোন'],
  who: ['Photographers and video teams', 'ফটোগ্রাফার ও ভিডিওর দল'],
  short: ['Candid and stage photos, a 4K video team for a highlight film, and a selfie zone run by our student volunteers. A 4-ring flip number behind each photo shows the delegate’s ID, so every photo reaches the right person.', 'ক্যান্ডিড ও মঞ্চের ছবি, হাইলাইট ফিল্মের জন্য 4K ভিডিওর দল, আর আমাদের ছাত্র স্বেচ্ছাসেবকদের চালানো সেলফি জোন। প্রতিটি ছবির পিছনে ৪টি রিংয়ের উল্টানো নম্বরে ডেলিগেটের আইডি থাকবে, যাতে প্রতিটি ছবি ঠিক মানুষের কাছে পৌঁছয়।'],
  blocks: [
    { h: ['Photos and video of the day', 'দিনের ছবি ও ভিডিও'], items: [
      ['1 professional still photographer, 8 AM to 10 PM (college photo-club students also shoot). Mostly candid photos: friends meeting, laughing, families, seniors. Also the stage, flag hoisting, honouring of seniors and the cultural show.', '১ জন পেশাদার স্টিল ফটোগ্রাফার, সকাল ৮টা থেকে রাত ১০টা (কলেজের ফটো-ক্লাবের ছাত্ররাও ছবি তুলবে)। বেশিরভাগ ক্যান্ডিড ছবি: বন্ধুদের দেখা হওয়া, হাসি, পরিবার, প্রবীণরা। আর মঞ্চ, পতাকা তোলা, প্রবীণদের সম্মান ও সাংস্কৃতিক অনুষ্ঠান।'],
      ['1 video team (4K camera + assistant). A highlight film of 3–5 minutes only. No drone. The full programme is recorded by the LED camera.', '১টি ভিডিওর দল (4K ক্যামেরা + সহকারী)। শুধু ৩–৫ মিনিটের হাইলাইট ফিল্ম। ড্রোন নয়। পুরো অনুষ্ঠান LED-র ক্যামেরায় রেকর্ড হবে।'],
    ] },
    { h: ['Selfie zone with the flip-number stand', 'উল্টানো নম্বরের স্ট্যান্ড সহ সেলফি জোন'], items: [
      ['Our student volunteers run the selfie zone (photo wall near the west side), 10 AM to 8 PM. You give the photo wall and the flip-number stands.', 'সেলফি জোন চালাবে আমাদের ছাত্র স্বেচ্ছাসেবকরা (পশ্চিম দিকের ফটো ওয়ালের কাছে), সকাল ১০টা থেকে রাত ৮টা। ফটো ওয়াল ও উল্টানো নম্বরের স্ট্যান্ড আপনি দেবেন।'],
      ['Behind the person, a bar hangs with 4 rings of number cards, like a desk calendar. Each ring has cards 0 to 9 (A5 size, big black digits on white). The volunteer flips the cards to the 4-digit number on the delegate’s ID card, then takes the photo. Make 2 sets (1 spare).', 'মানুষটির পিছনে একটা দণ্ডে টেবিল-ক্যালেন্ডারের মতো ৪টি রিংয়ে নম্বরের কার্ড ঝুলবে। প্রতিটি রিংয়ে ০ থেকে ৯ (A5 মাপ, সাদার উপর বড় কালো অঙ্ক)। স্বেচ্ছাসেবক ডেলিগেটের আইডি কার্ডের ৪ অঙ্কের নম্বর মিলিয়ে কার্ড উল্টে দেবেন, তারপর ছবি তুলবেন। ২ সেট বানাতে হবে (১টি বাড়তি)।'],
      ['Later we sort the selfie-zone photos into folders by the ID number, so we can send each person their own photos.', 'পরে আমরা সেলফি জোনের ছবিগুলো আইডি নম্বর অনুযায়ী ফোল্ডারে রাখব, যাতে প্রত্যেককে তাঁর নিজের ছবি পাঠানো যায়।'],
    ] },
    { h: ['Delivery and rights', 'ফাইল দেওয়া ও স্বত্ব'], items: [
      ['All raw photos within 3 days. Edited photos within 10 days. Highlight film within 15 days. On Google Drive and a pen drive.', 'সব কাঁচা ছবি ৩ দিনের মধ্যে। এডিট করা ছবি ১০ দিনের মধ্যে। হাইলাইট ফিল্ম ১৫ দিনের মধ্যে। গুগল ড্রাইভে ও পেন ড্রাইভে।'],
      ['All photos and films belong to the Organizing Committee. Not to be used elsewhere without our written permission.', 'সব ছবি ও ফিল্মের স্বত্ব সাংগঠনিক কমিটির। আমাদের লিখিত অনুমতি ছাড়া অন্য কোথাও ব্যবহার করা যাবে না।'],
    ] },
  ],
  parts: [
    { t: ['A. Photo and video team', 'ক. ছবি ও ভিডিওর দল'], lines: [
      { id: 'H01', t: ['Professional still photographer, 8 AM–10 PM', 'পেশাদার স্টিল ফটোগ্রাফার, সকাল ৮টা–রাত ১০টা'], u: U.man, q: 1 },
      { id: 'H02', t: ['Video team: 4K camera + assistant', 'ভিডিওর দল: 4K ক্যামেরা + সহকারী'], u: U.team, q: 1 },
      { id: 'H03', t: ['Highlight film 3–5 min', 'হাইলাইট ফিল্ম ৩–৫ মিনিট'], u: U.lump, q: 1 },
      { id: 'H04', t: ['Editing of all photos, delivery on Drive and pen drive', 'সব ছবি এডিট, ড্রাইভ ও পেন ড্রাইভে দেওয়া'], u: U.lump, q: 1 },
    ] },
    { t: ['B. Selfie zone', 'খ. সেলফি জোন'], lines: [
      { id: 'H06', t: ['Flip-number stand: 4 rings of cards 0–9, A5, on a hanging bar', 'উল্টানো নম্বরের স্ট্যান্ড: ০–৯ কার্ডের ৪টি রিং, A5, ঝোলানো দণ্ডে'], u: U.set, q: 2 },
      { id: 'H08', t: ['Photo-wall frame 12 × 8 ft with printed flex (we give the design)', 'প্রিন্ট করা ফ্লেক্স সহ ফটো-ওয়াল ফ্রেম ১২ × ৮ ফুট (নকশা আমাদের)'], u: U.pc, q: 1 },
    ] },
    { t: ['C. Optional (paid by guests)', 'গ. ঐচ্ছিক (অতিথিরা দেবেন)'], lines: [
      { id: 'H09', t: ['Instant 4 × 6 inch print at the selfie zone. Guests pay you per print; write your rate per print', 'সেলফি জোনে সঙ্গে সঙ্গে ৪ × ৬ ইঞ্চি প্রিন্ট। অতিথিরা প্রিন্ট প্রতি আপনাকে টাকা দেবেন; প্রিন্ট প্রতি রেট লিখুন'], u: U.pr, q: 500 },
    ] },
  ],
},
];

export const bySlug = (s: string) => RFQS.find((r) => r.slug === s);
