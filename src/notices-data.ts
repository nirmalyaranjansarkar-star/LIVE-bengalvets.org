/* Notices of the Organizing Committee: used by /notices and by the notice board on the home page.
   New notice: add one entry at the top. It turns to "closed" by itself after `closes`. */
export type Notice = {
  no: string;
  ref: string; // from the memo register
  date: string; // day it was put up, ISO
  closes: string; // last date and time, ISO with +05:30
  title: { en: string; bn: string };
  need: { en: string; bn: string };
  file: string; // PDF; the Word copy sits beside it with the same name and .docx
  pages: number;
};

export const QUOTE_WA = { show: '+91 94343 06504', link: 'https://wa.me/919434306504' };

const date = '2027-01-01';
const closes = '2027-01-01T20:00:00+05:30';
const dir = '/notice-papers/';

export const PURCHASE_CALLS: Notice[] = [
  { no: '01', ref: '54th Vet. Vets Reunion/932', date, closes, pages: 10, file: `${dir}54VR-01-pandal-decorator.pdf`,
    title: { en: 'Pandal, stage and decoration', bn: 'প্যান্ডেল, মঞ্চ ও সাজসজ্জা' },
    need: { en: 'One tent of 98 x 197 ft on a steel or aluminium frame with no pole inside, stage, stalls, gates, tables, chairs and toilets. Ground free from the evening of 3 January.', bn: '৯৮ x ১৯৭ ফুটের একটা লোহা বা অ্যালুমিনিয়ামের কাঠামোর টেন্ট, ভিতরে খুঁটি নেই; মঞ্চ, স্টল, গেট, টেবিল, চেয়ার ও টয়লেট। মাঠ পাবেন ৩ জানুয়ারি সন্ধ্যা থেকে।' } },
  { no: '02', ref: '54th Vet. Vets Reunion/935', date, closes, pages: 10, file: `${dir}54VR-02-lights-led-power.pdf`,
    title: { en: 'Lights, LED screens and power', bn: 'আলো, LED স্ক্রিন ও বিদ্যুৎ' },
    need: { en: 'Lights for the tent, stage, stalls, gates and road, 5 LED screens, wiring and 3 generators.', bn: 'টেন্ট, মঞ্চ, স্টল, গেট ও রাস্তার আলো, ৫টি LED স্ক্রিন, ওয়্যারিং ও ৩টি জেনারেটর।' } },
  { no: '03', ref: '54th Vet. Vets Reunion/938', date, closes, pages: 9, file: `${dir}54VR-03-sound.pdf`,
    title: { en: 'Sound', bn: 'সাউন্ড' },
    need: { en: 'Sound for the stage and the whole ground, mics, walkie-talkies and instruments for the music group.', bn: 'মঞ্চ ও পুরো মাঠের সাউন্ড, মাইক, ওয়াকি-টকি আর গানের দলের বাজনা।' } },
  { no: '04', ref: '54th Vet. Vets Reunion/941', date, closes, pages: 7, file: `${dir}54VR-04-event-people-children.pdf`,
    title: { en: 'Event staff, children’s zone and cleaning', bn: 'অনুষ্ঠানের কর্মী, বাচ্চাদের জোন ও সাফাই' },
    need: { en: 'Hostesses, bouncers, baggage counter, cleaners, air slide, ball pool, trampoline, magician and children’s anchor.', bn: 'হোস্টেস, বাউন্সার, ব্যাগ কাউন্টার, সাফাইকর্মী, এয়ার স্লাইড, বল পুল, ট্রাম্পোলিন, ম্যাজিশিয়ান ও বাচ্চাদের অ্যাঙ্কর।' } },
  { no: '05', ref: '54th Vet. Vets Reunion/944', date, closes, pages: 4, file: `${dir}54VR-05-mocktail-counter.pdf`,
    title: { en: 'Mocktail counter', bn: 'মকটেল কাউন্টার' },
    need: { en: 'Four cold drinks without alcohol, 8 AM to 8 PM. Paid by token, at least 1,000 glasses.', bn: 'অ্যালকোহল ছাড়া ৪ রকম ঠান্ডা পানীয়, সকাল ৮টা থেকে রাত ৮টা। টোকেন গুনে টাকা, অন্তত ১,০০০ গ্লাস।' } },
  { no: '06', ref: '54th Vet. Vets Reunion/947', date, closes, pages: 4, file: `${dir}54VR-06-instant-photo-booth.pdf`,
    title: { en: 'Instant photo booth', bn: 'হাতে হাতে ছবির বুথ' },
    need: { en: 'A4 photo printed, framed and handed over in 5 minutes.', bn: 'A4 ছবি তুলে, ছেপে, ফ্রেমে ভরে ৫ মিনিটে হাতে দেওয়া।' } },
  { no: '07', ref: '54th Vet. Vets Reunion/950', date, closes, pages: 5, file: `${dir}54VR-07-photographer-video.pdf`,
    title: { en: 'Photographer and video', bn: 'ফটোগ্রাফার ও ভিডিও' },
    need: { en: 'Photo and video of the full day. All original files given the same night.', bn: 'সারাদিনের ছবি ও ভিডিও। সব আসল ফাইল সেই রাতেই দিতে হবে।' } },
  { no: '08', ref: '54th Vet. Vets Reunion/953', date, closes, pages: 6, file: `${dir}54VR-08-food.pdf`,
    title: { en: 'Food for the full day', bn: 'সারাদিনের খাবার' },
    need: { en: 'Cooking and serving for about 1,500 people on the ground.', bn: 'মাঠে প্রায় ১,৫০০ জনের রান্না ও পরিবেশন।' } },
];

export const isOpen = (n: Notice, now = Date.now()) => now < new Date(n.closes).getTime();
