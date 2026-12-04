import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'en' | 'bn';

// All interface text in both languages. Names of people stay as written.
export const t = {
  en: {
    registerYourself: 'Register Yourself',
    register: 'Register',
    nav: { about: 'About', venue: 'Venue', programme: 'Programme', fees: 'Fees', sponsor: 'Sponsor', committee: 'Committee', gallery: 'Gallery', songs: 'Songs', videos: 'Videos', reach: 'How to reach', contact: 'Contact' },
    barText: '54th Reunion · Sunday, 10th January 2027 · Belgachia',
    heroKicker: 'Homecoming · Since 1893',
    heroTitle1: 'The 54th Reunion of',
    heroTitle2: 'Past & Present Students',
    dateLabel: 'Sunday · 10th January 2027',
    venueShort: 'WBUAFS Main Campus, Belgachia, Kolkata',
    countdown: ['Days', 'Hours', 'Minutes', 'Seconds'],
    today: 'The Reunion is on today!',
    after: 'Thank you for coming',
    addCalendar: 'Add to Calendar',
    aboutKicker: 'Our story',
    aboutTitle: 'Coming home to Belgachia',
    aboutP1: 'Since 1893, the old red-brick campus at Belgachia has trained generations of veterinarians who now serve every corner of Bengal and beyond. The century-old Bengal Veterinary College lives on in the Faculty of Veterinary & Animal Sciences of WBUAFS (1995) and BCKV (1974).',
    aboutP2: 'Every January, past and present students come home — to meet old friends, honour our teachers and welcome the young ones. The 54th Reunion is a one-day celebration on Sunday, 10th January 2027.',
    venueKicker: 'Where it happens',
    venueTitle: 'Venue',
    venueName: 'WBUAFS Main Campus, Belgachia',
    venueLine: 'The historic Bengal Veterinary College campus (est. 1893)',
    directions: 'Get directions',
    oneDay: 'one-day programme',
    progKicker: 'One-day programme',
    progTitle: 'Programme',
    progSoon: 'The detailed programme schedule will be announced soon. Please keep visiting this page.',
    lastYear: 'Last year',
    feesKicker: 'Registration',
    feesTitle: 'Delegate Fees',
    perDelegate: 'per delegate · INR',
    feesNote: 'Online registration and secure payment will open shortly. Every delegate will get an e-mail receipt.',
    refundLink: 'Refund & Cancellation Policy',
    addOnTitle: 'Family members, guests & drivers',
    addOnNote: 'Delegates (ex-vets) may bring family members or add-on guests.',
    perHead: 'per head',
    free: 'Free',
    commKicker: '54th Reunion · 2026–27',
    commTitle: 'Organizing Committee',
    subComm: 'Sub-Committees',
    chairman: 'Chairman',
    convenor: 'Convenor',
    songKicker: 'Theme song & jingle',
    songTitle: 'The sound of the Reunion',
    themeSong: 'Theme Song',
    jingle: 'Jingle',
    releasing: 'Releasing soon',
    songPage: 'Lyrics, sing-along and MP3 download',
    galKicker: 'Memories & campus',
    galTitle: 'Gallery',
    showAll: (n: number) => `Show all ${n} photos`,
    showFewer: 'Show fewer photos',
    vidKicker: 'Watch',
    vidTitle: 'Videos',
    featured: 'Featured',
    opensYT: 'opens YouTube',
    opensFB: 'opens Facebook',
    vidNote: 'YouTube videos play in privacy-enhanced mode, only after you press play.',
    spKicker: 'Sponsors & advertisement',
    spTitle: 'Partner with the Reunion',
    spText: 'Pharmaceutical companies, feed companies, poultry and livestock businesses can reach veterinarians from all over West Bengal. Advertisement slots are available on this website and in the digital souvenir.',
    enquire: 'Enquire',
    becomeSponsor: 'Become a Sponsor',
    spForm: 'Sponsorship form & rates',
    reachKicker: 'Getting here',
    reachTitle: 'How to reach the venue',
    reachIntro: 'Nearest metro: Belgachia (Blue Line). Use Gate 3, marked “Main Gate – West Bengal University of Animal & Fishery Sciences”.',
    byMetro: 'By Metro',
    byCab: 'By cab / road',
    cabTell: 'Tell the driver:',
    openMaps: 'Open in Google Maps',
    contactKicker: 'Get in touch',
    contactTitle: 'Contact',
    whatsapp: 'WhatsApp',
    messageUs: 'Message us',
    email: 'E-mail',
    organisedBy: 'Organised by',
    policies: 'Policies',
    secureLine: 'Secure site (HTTPS) · No tracking cookies · Card / UPI details are never stored by us',
    regTitle: 'Online Registration',
    regSoon: 'Registration form is coming soon',
    regSoonText: 'Secure online registration and payment are being set up with our bank. This page will open for registration shortly. The form will look like this.',
    regPreview: 'Form preview',
    regFields: { name: 'Full name', email: 'E-mail', mobile: 'Mobile number', whatsapp: 'WhatsApp number', category: 'Delegate category', institution: 'Institution', batch: 'Year of admission / batch', address: 'Postal address (for memento)', pay: 'Pay registration fee' },
    regNeedHelp: 'Need help? Write to',
    readFirst: 'Please read our Terms and Refund Policy before you pay.',
    back: 'Back to home',
    langNote: 'Policy pages are in English.',
  },
  bn: {
    registerYourself: 'নাম নথিভুক্ত করুন',
    register: 'রেজিস্ট্রেশন',
    nav: { about: 'পরিচিতি', venue: 'স্থান', programme: 'অনুষ্ঠান', fees: 'ফি', sponsor: 'স্পনসর', committee: 'কমিটি', gallery: 'গ্যালারি', songs: 'গান', videos: 'ভিডিও', reach: 'কীভাবে পৌঁছাবেন', contact: 'যোগাযোগ' },
    barText: '৫৪তম পুনর্মিলন · রবিবার, ১০ জানুয়ারি ২০২৭ · বেলগাছিয়া',
    heroKicker: 'ঘরে ফেরা · ১৮৯৩ থেকে',
    heroTitle1: 'প্রাক্তন ও বর্তমান ছাত্রছাত্রীদের',
    heroTitle2: '৫৪তম পুনর্মিলন উৎসব',
    dateLabel: 'রবিবার · ১০ জানুয়ারি ২০২৭',
    venueShort: 'WBUAFS মূল ক্যাম্পাস, বেলগাছিয়া, কলকাতা',
    countdown: ['দিন', 'ঘণ্টা', 'মিনিট', 'সেকেন্ড'],
    today: 'আজ পুনর্মিলন উৎসব!',
    after: 'আসার জন্য ধন্যবাদ',
    addCalendar: 'ক্যালেন্ডারে যোগ করুন',
    aboutKicker: 'আমাদের কথা',
    aboutTitle: 'বেলগাছিয়ায় ঘরে ফেরা',
    aboutP1: '১৮৯৩ সাল থেকে বেলগাছিয়ার লাল ইটের এই ক্যাম্পাস প্রজন্মের পর প্রজন্ম পশুচিকিৎসক তৈরি করেছে, যাঁরা আজ বাংলার প্রতিটি কোণে ও তার বাইরে কাজ করছেন। শতাব্দীপ্রাচীন বেঙ্গল ভেটেরিনারি কলেজের ঐতিহ্য বহন করে চলেছে WBUAFS (১৯৯৫) ও BCKV (১৯৭৪)-এর ফ্যাকাল্টি অফ ভেটেরিনারি অ্যান্ড অ্যানিমাল সায়েন্সেস।',
    aboutP2: 'প্রতি জানুয়ারিতে প্রাক্তন ও বর্তমান ছাত্রছাত্রীরা ঘরে ফেরেন — পুরোনো বন্ধুদের সঙ্গে দেখা করতে, শিক্ষকদের শ্রদ্ধা জানাতে আর নবীনদের স্বাগত জানাতে। ৫৪তম পুনর্মিলন একদিনের উৎসব — রবিবার, ১০ জানুয়ারি ২০২৭।',
    venueKicker: 'কোথায় হচ্ছে',
    venueTitle: 'অনুষ্ঠান স্থল',
    venueName: 'WBUAFS মূল ক্যাম্পাস, বেলগাছিয়া',
    venueLine: 'ঐতিহাসিক বেঙ্গল ভেটেরিনারি কলেজ ক্যাম্পাস (স্থাপিত ১৮৯৩)',
    directions: 'পথনির্দেশ দেখুন',
    oneDay: 'একদিনের অনুষ্ঠান',
    progKicker: 'একদিনের অনুষ্ঠান',
    progTitle: 'অনুষ্ঠান সূচি',
    progSoon: 'বিস্তারিত অনুষ্ঠান সূচি শীঘ্রই জানানো হবে। এই পাতাটি দেখতে থাকুন।',
    lastYear: 'গত বছর',
    feesKicker: 'রেজিস্ট্রেশন',
    feesTitle: 'প্রতিনিধি ফি',
    perDelegate: 'প্রতি প্রতিনিধি · টাকা',
    feesNote: 'অনলাইন রেজিস্ট্রেশন ও নিরাপদ পেমেন্ট শীঘ্রই চালু হবে। প্রত্যেক প্রতিনিধি ই-মেলে রসিদ পাবেন।',
    refundLink: 'রিফান্ড ও বাতিল নীতি',
    addOnTitle: 'পরিবারের সদস্য, অতিথি ও ড্রাইভার',
    addOnNote: 'ডেলিগেটরা (প্রাক্তনীরা) পরিবারের সদস্য বা অ্যাড-অন অতিথি আনতে পারবেন।',
    perHead: 'মাথাপিছু',
    free: 'বিনামূল্যে',
    commKicker: '৫৪তম পুনর্মিলন · ২০২৬–২৭',
    commTitle: 'আয়োজক কমিটি',
    subComm: 'উপ-কমিটি',
    chairman: 'চেয়ারম্যান',
    convenor: 'আহ্বায়ক',
    songKicker: 'থিম সং ও জিঙ্গল',
    songTitle: 'পুনর্মিলনের সুর',
    themeSong: 'থিম সং',
    jingle: 'জিঙ্গল',
    releasing: 'শীঘ্রই আসছে',
    songPage: 'গানের কথা, সঙ্গে গাওয়া আর MP3 ডাউনলোড',
    galKicker: 'স্মৃতি ও ক্যাম্পাস',
    galTitle: 'গ্যালারি',
    showAll: (n: number) => `সব ${n}টি ছবি দেখুন`,
    showFewer: 'কম ছবি দেখান',
    vidKicker: 'দেখুন',
    vidTitle: 'ভিডিও',
    featured: 'বিশেষ',
    opensYT: 'ইউটিউবে খুলবে',
    opensFB: 'ফেসবুকে খুলবে',
    vidNote: 'ইউটিউব ভিডিও প্লে টিপলে তবেই চলে, প্রাইভেসি-সুরক্ষিত মোডে।',
    spKicker: 'স্পনসর ও বিজ্ঞাপন',
    spTitle: 'পুনর্মিলনের সহযোগী হোন',
    spText: 'ওষুধ সংস্থা, পশুখাদ্য সংস্থা, পোলট্রি ও প্রাণী পালন সংক্রান্ত ব্যবসা সারা পশ্চিমবঙ্গের পশুচিকিৎসকদের কাছে পৌঁছাতে পারেন। এই ওয়েবসাইটে ও ডিজিটাল স্মরণিকায় বিজ্ঞাপনের সুযোগ আছে।',
    enquire: 'যোগাযোগ করুন',
    becomeSponsor: 'স্পনসর হোন',
    spForm: 'স্পনসরশিপ ফর্ম ও রেট',
    reachKicker: 'পৌঁছানোর পথ',
    reachTitle: 'কীভাবে পৌঁছাবেন',
    reachIntro: 'নিকটতম মেট্রো: বেলগাছিয়া (ব্লু লাইন)। ৩ নম্বর গেট ব্যবহার করুন — “Main Gate – West Bengal University of Animal & Fishery Sciences” লেখা।',
    byMetro: 'মেট্রোয়',
    byCab: 'ক্যাব / সড়কপথে',
    cabTell: 'চালককে বলুন:',
    openMaps: 'গুগল ম্যাপে খুলুন',
    contactKicker: 'যোগাযোগ',
    contactTitle: 'যোগাযোগ',
    whatsapp: 'হোয়াটসঅ্যাপ',
    messageUs: 'মেসেজ করুন',
    email: 'ই-মেল',
    organisedBy: 'আয়োজক',
    policies: 'নীতিমালা',
    secureLine: 'সুরক্ষিত সাইট (HTTPS) · কোনো ট্র্যাকিং কুকি নেই · কার্ড / UPI তথ্য আমরা কখনও রাখি না',
    regTitle: 'অনলাইন রেজিস্ট্রেশন',
    regSoon: 'রেজিস্ট্রেশন ফর্ম শীঘ্রই আসছে',
    regSoonText: 'ব্যাংকের সঙ্গে নিরাপদ অনলাইন রেজিস্ট্রেশন ও পেমেন্টের ব্যবস্থা চলছে। শীঘ্রই এই পাতায় রেজিস্ট্রেশন খুলবে। ফর্মটি দেখতে এরকম হবে।',
    regPreview: 'ফর্মের নমুনা',
    regFields: { name: 'পুরো নাম', email: 'ই-মেল', mobile: 'মোবাইল নম্বর', whatsapp: 'হোয়াটসঅ্যাপ নম্বর', category: 'প্রতিনিধির শ্রেণি', institution: 'প্রতিষ্ঠান', batch: 'ভর্তির বছর / ব্যাচ', address: 'ডাক ঠিকানা (স্মারকের জন্য)', pay: 'রেজিস্ট্রেশন ফি দিন' },
    regNeedHelp: 'সাহায্য দরকার? লিখুন',
    readFirst: 'পেমেন্টের আগে আমাদের শর্তাবলি ও রিফান্ড নীতি পড়ে নিন।',
    back: 'হোম পাতায় ফিরুন',
    langNote: 'নীতিমালার পাতাগুলি ইংরেজিতে।',
  },
};


// "How to reach" — facts checked against Kolkata Metro / Wikipedia (Nov 2026). Keep names of stations in English too.
export const reach = {
  en: [
    { key: 'airport', from: 'From the Airport',
      metro: ['Take the Yellow Line from Jai Hind (Bimanbandar) metro station at the airport to Noapara.', 'At Noapara, change to the Blue Line towards Kavi Subhash (New Garia).', 'Get off at Belgachia — two stops after Noapara (after Dum Dum).'],
      cab: ['Book an app cab or a prepaid taxi at the airport.', 'Cabs come down Jessore Road to Belgachia.'] },
    { key: 'howrah', from: 'From Howrah Station',
      metro: ['Enter Howrah metro station (Green Line) at the railway station.', 'Ride to Esplanade and change to the Blue Line towards Dakshineswar.', 'Get off at Belgachia.'],
      cab: ['Take a prepaid taxi or app cab from the station taxi stand.', 'The road crosses Howrah Bridge and goes north via Shyambazar to Belgachia.'] },
    { key: 'sealdah', from: 'From Sealdah Station',
      metro: ['Enter Sealdah metro station (Green Line).', 'Ride to Esplanade and change to the Blue Line towards Dakshineswar.', 'Get off at Belgachia.'],
      cab: ['Take a prepaid taxi or app cab from the Sealdah taxi stand.'] },
  ],
  bn: [
    { key: 'airport', from: 'বিমানবন্দর থেকে',
      metro: ['বিমানবন্দরের জয় হিন্দ (বিমানবন্দর) মেট্রো স্টেশন থেকে ইয়েলো লাইনে নোয়াপাড়া যান।', 'নোয়াপাড়ায় ব্লু লাইনে কবি সুভাষ (নিউ গড়িয়া)-গামী মেট্রো ধরুন।', 'বেলগাছিয়ায় নামুন — নোয়াপাড়ার পর দুটি স্টেশন (দমদমের পরে)।'],
      cab: ['বিমানবন্দরে অ্যাপ ক্যাব বা প্রিপেড ট্যাক্সি নিন।', 'ক্যাব যশোর রোড ধরে বেলগাছিয়ায় আসে।'] },
    { key: 'howrah', from: 'হাওড়া স্টেশন থেকে',
      metro: ['রেল স্টেশনেই হাওড়া মেট্রো স্টেশন (গ্রিন লাইন)।', 'এসপ্ল্যানেড পর্যন্ত যান, সেখানে ব্লু লাইনে দক্ষিণেশ্বর-গামী মেট্রো ধরুন।', 'বেলগাছিয়ায় নামুন।'],
      cab: ['স্টেশনের ট্যাক্সি স্ট্যান্ড থেকে প্রিপেড ট্যাক্সি বা অ্যাপ ক্যাব নিন।', 'হাওড়া ব্রিজ পেরিয়ে শ্যামবাজার হয়ে উত্তরে বেলগাছিয়া।'] },
    { key: 'sealdah', from: 'শিয়ালদহ স্টেশন থেকে',
      metro: ['শিয়ালদহ মেট্রো স্টেশনে (গ্রিন লাইন) উঠুন।', 'এসপ্ল্যানেড পর্যন্ত যান, সেখানে ব্লু লাইনে দক্ষিণেশ্বর-গামী মেট্রো ধরুন।', 'বেলগাছিয়ায় নামুন।'],
      cab: ['শিয়ালদহের ট্যাক্সি স্ট্যান্ড থেকে প্রিপেড ট্যাক্সি বা অ্যাপ ক্যাব নিন।'] },
  ],
};

export const reachExtra = {
  en: { cabAddress: 'WBUAFS, 37 Kshudiram Bose Sarani, Belgachia, Kolkata 700037', local: 'Local buses ply on Belgachia Road (e.g. 3B, 30C, 91, 219, AC40). Autos run on the Belgachia–Lake Town and Belgachia–Bangur Avenue routes.', check: 'It is a Sunday — please check Sunday metro timings before you travel.', mapNote: 'Map pin: Belgachia Metro station. The campus main gate is at Gate 3.' },
  bn: { cabAddress: 'WBUAFS, 37 Kshudiram Bose Sarani, Belgachia, Kolkata 700037', local: 'বেলগাছিয়া রোডে অনেক বাস চলে (যেমন 3B, 30C, 91, 219, AC40)। বেলগাছিয়া–লেক টাউন ও বেলগাছিয়া–বাঙুর অ্যাভিনিউ রুটে অটো চলে।', check: 'দিনটি রবিবার — যাওয়ার আগে রবিবারের মেট্রোর সময়সূচি দেখে নিন।', mapNote: 'ম্যাপের পিন: বেলগাছিয়া মেট্রো স্টেশন। ক্যাম্পাসের মূল গেট ৩ নম্বর গেটে।' },
};

export type Dict = (typeof t)['en'];

const LangCtx = createContext<{ lang: Lang; s: Dict; setLang: (l: Lang) => void }>({ lang: 'en', s: t.en, setLang: () => {} });
export const useLang = () => useContext(LangCtx);

function readLang(key: string, fallback: Lang): Lang {
  try { const v = localStorage.getItem(key); return v === 'bn' ? 'bn' : v === 'en' ? 'en' : fallback; } catch { return fallback; }
}

/* storageKey/fallback let one page (finance) keep its own default (Bengali).
   A 'site-lang' window event keeps the header switch and the page switch in step. */
export function LangProvider({ children, storageKey = 'lang', fallback = 'en' }: { children: ReactNode; storageKey?: string; fallback?: Lang }) {
  const [lang, setLangState] = useState<Lang>(() => readLang(storageKey, fallback));
  useEffect(() => { document.documentElement.lang = lang === 'bn' ? 'bn' : 'en'; }, [lang]);
  useEffect(() => {
    const on = (e: Event) => { const l = (e as CustomEvent<Lang>).detail; if (l === 'bn' || l === 'en') setLangState(l); };
    window.addEventListener('site-lang', on);
    return () => window.removeEventListener('site-lang', on);
  }, []);
  const setLang = (l: Lang) => {
    setLangState(l);
    try { localStorage.setItem(storageKey, l); } catch { /* ignore */ }
    window.dispatchEvent(new CustomEvent('site-lang', { detail: l }));
  };
  return <LangCtx.Provider value={{ lang, s: t[lang] as Dict, setLang }}>{children}</LangCtx.Provider>;
}

export const bnDigits = (v: string | number, lang: Lang) =>
  lang === 'bn' ? String(v).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]) : String(v);
