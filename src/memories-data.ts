// Batch photos and invite teasers shown on /memories (and the photos also at the top of the home Gallery).
//
// ADD A BATCH PHOTO: save two copies in public/img/batch/ as <slug>-480.webp and <slug>-1200.webp
// (1200 px wide, or the original width if smaller), then add one line at the TOP of batchPhotos.
// w/h = size of the big copy. Newest first.
//
// ADD A TEASER: put a 540 px wide copy in public/teasers/<id>.mp4 (H.264, CRF 30, AAC 64k, +faststart,
// under 1.5 MB) and a 360 px wide poster frame as <id>.webp, then add one line at the TOP of teasers.
// Videos load only when someone taps them, so the page stays light.

export type BatchPhoto = { slug: string; w: number; h: number; batch: string; en: string; bn: string; creditEn?: string; creditBn?: string };

export const batchPhotos: BatchPhoto[] = [
  { slug: 'soulsby-1977-message', w: 1080, h: 1345, batch: '1977', en: 'A rare page from 1977: Prof. E. J. L. Soulsby\'s message to the final year students of Bengal Veterinary College, Calcutta', bn: '১৯৭৭-এর দুর্লভ পাতা: বেঙ্গল ভেটেরিনারি কলেজের ফাইনাল ইয়ারের ছাত্রদের উদ্দেশে অধ্যাপক ই. জে. এল. সোলসবির বার্তা', creditEn: 'Shared by Dr. Dipankar Chattopadhyay (1977)', creditBn: 'পাঠিয়েছেন ডক্টর দীপঙ্কর চট্টোপাধ্যায় (১৯৭৭)' },
  { slug: '1973-reunion-satyendranath', w: 1020, h: 842, batch: '', en: 'A rare old photo: Satyendranath Bose speaks at the science session of the Bengal Veterinary College reunion · January 1973', bn: 'দুর্লভ পুরনো ছবি: বেঙ্গল ভেটেরিনারি কলেজের পুনর্মিলন উৎসবের বিজ্ঞানপর্বে বক্তৃতা করছেন সত্যেন্দ্রনাথ বসু · জানুয়ারি ১৯৭৩' },
  { slug: '1980-family-main-building', w: 956, h: 717, batch: '1980', en: '1980 batch with family, on the Belgachia campus', bn: '১৯৮০ ব্যাচ, সপরিবারে, বেলগাছিয়া ক্যাম্পাসে' },
  { slug: '1980-family-vet-council', w: 1200, h: 900, batch: '1980', en: '1980 batch with family at the West Bengal Veterinary Council, Belgachia · 9 February 2025', bn: '১৯৮০ ব্যাচ, সপরিবারে, পশ্চিমবঙ্গ ভেটেরিনারি কাউন্সিলের সামনে · ৯ ফেব্রুয়ারি ২০২৫' },
  { slug: 'missing-old-days-seniors', w: 1200, h: 540, batch: '', en: 'Missing old days: senior alumni together', bn: 'পুরনো দিনের বন্ধুরা, আবার একসঙ্গে', creditEn: 'Photo from Dr. Sujit Banerjee', creditBn: 'ছবি: ডক্টর সুজিত ব্যানার্জি' },
];

export const batchSrc = (p: BatchPhoto, size: 480 | 1200) => `/img/batch/${p.slug}-${size}.webp`;

// tall = 9:16 video; false = 4:5. title = the line said in the teaser (or its caption).
export type Teaser = { id: string; sec: number; tall: boolean; title: string; note?: string };

export const teasers: Teaser[] = [
  { id: 't52', sec: 40, tall: true, title: '১৯৬৬ থেকে রিইউনিয়ন দেখে আসছেন ডক্টর চিত্তরঞ্জন বাপুলি, ১৯৭০ ব্যাচ। এবারও তিনি আসছেন। আপনি?' },
  { id: 't55', sec: 21, tall: true, title: '১৯৭৭-এর ফাইনাল ইয়ারকে লেখা প্রফেসর ই. জে. এল. সোলসবির বার্তা। যাঁর বই পড়ে আমরা প্যারাসাইটোলজি শিখেছি।', note: 'ডক্টর দীপঙ্কর চট্টোপাধ্যায়ের (১৯৭৭) স্মৃতির আলমারি থেকে' },
  { id: 't48', sec: 20, tall: true, title: "গত দু'বারের দেখা। মাঠের খেলা, গান আর আড্ডা। ছবিতে নিজেকে খুঁজে পেলেন?" },
  { id: 't47', sec: 16, tall: true, title: 'হোস্টেলের ছাদে গিটার, মেসের ডালে জল বেশি। আপনি কোন হোস্টেলে ছিলেন?' },
  { id: 't45-v2', sec: 19, tall: true, title: 'ভেট-৯৬ ব্যাচ, ১৯৯১ থেকে ১৯৯৬। ছাত্রজীবনের সেই ছবি, আর ৩৫ বছর পরে আবার মোহনপুরে।' },
  { id: 't46', sec: 18, tall: true, title: '১৯৯২-৯৭ ব্যাচ। নানা সময়ের ব্যাচ রিইউনিয়নের ছবি। এবার দেখা হোক সবার সঙ্গে।', note: 'ছবি: ডক্টর সৌমেন গাঙ্গুলী' },
  { id: 't44', sec: 16, tall: true, title: '১৯৯৫ ব্যাচ। ছাদের আড্ডা আর শেষ পরীক্ষার দিন।', note: 'ছবি: ডক্টর সিদ্ধার্থ সাহা' },
  { id: 't43', sec: 16, tall: true, title: 'আমি বেলগাছিয়াতে আসছি, আপনারা আসছেন তো?' },
  { id: 't42', sec: 17, tall: true, title: 'আমরা সবাই আসছি, আপনারা আসছেন তো?' },
  { id: 't41', sec: 23, tall: true, title: 'আপনাদের সকলকে স্বাগত, অধীর আগ্রহে অপেক্ষা করছি।' },
  { id: 'batch-1998', sec: 21, tall: false, title: '1998 ব্যাচ। 15th আর 16th ব্যাচ রিইউনিয়নের ছবি।' },
  { id: 't40', sec: 18, tall: true, title: 'আমরা সবাই আসছি, আপনাদেরও আসা চাই।' },
  { id: 'mohanpur', sec: 21, tall: false, title: 'মোহনপুর ক্যাম্পাস থেকে পাশ করা প্রথম B.V.Sc. & A.H. ব্যাচ, 1978-83।', note: 'ছবি: ডক্টর উত্তম কুমার পাল' },
  { id: 'canteen', sec: 19, tall: false, title: 'গুপিদার ক্যান্টিন, বেলগাছিয়া। চায়ের আড্ডায় অধ্যাপক ডক্টর খগেন্দ্রনাথ ব্যানার্জীর সঙ্গে।', note: 'ছবি: ডক্টর দীপঙ্কর চট্টোপাধ্যায়' },
  { id: 'batch-2006', sec: 25, tall: false, title: '2006 ব্যাচ। সেদিনের আমরা, আজকের আমাদের ডাকছি।' },
  { id: 'batch-1972', sec: 25, tall: false, title: '1972 ব্যাচ, মাঠের সেই দিনগুলো। আমাদের ফুটবল টিম, আমাদের ক্রিকেট টিম।' },
  { id: 'batch-1980', sec: 20, tall: false, title: '1980 ব্যাচ, পরিবারের সবাইকে নিয়ে। এক কলেজ, এক পরিবার!' },
  { id: 'missing-old-days', sec: 18, tall: false, title: 'Missing Old Days', note: 'ডক্টর সুজিত ব্যানার্জির পক্ষ থেকে' },
  { id: 't39', sec: 15, tall: true, title: 'দশই জানুয়ারি বেলগাছিয়ার পুনর্মিলন উৎসবে আমি আসছি। তোরা আসছিস তো?' },
  { id: 't38', sec: 19, tall: true, title: 'আমার ভাইয়েরা, দাদা দিদিরা, বোনেরা সকলে আসুক, এটাই আমি চাই।' },
  { id: 't37', sec: 17, tall: true, title: 'সমস্ত ক্লাসমেটদের নিয়ে দশই জানুয়ারি রিইউনিয়ন প্রাঙ্গণে আসছি। তোমরা সবাই আসছ তো? এসো, ভীষণ আনন্দ করা যাবে।' },
  { id: 't36', sec: 17, tall: true, title: 'বহুদিনের প্রত্যাশিত রিইউনিয়নে আমি কিন্তু দশই জানুয়ারি বেলগাছিয়া যাচ্ছি। আপনারা সবাই আসছেন তো? দেখা কিন্তু হতেই হবে।' },
  { id: 't35', sec: 17, tall: true, title: 'সবাইকে আমি আমন্ত্রণ করছি।' },
  { id: 't34', sec: 16, tall: true, title: 'পুরুলিয়া জেলার সকল সদস্যদের নিয়ে আমি আসছি। আপনারা সবাই রিইউনিয়নে আসুন।' },
  { id: 't33', sec: 13, tall: true, title: 'আগামী ১০ জানুয়ারি রিইউনিয়নে আসছি, তোরা আসিস।' },
  { id: 't32', sec: 14, tall: true, title: '১০ জানুয়ারি, বেলগাছিয়া ডাকছে। আমি যাচ্ছি, তোমরা সবাই এসো।' },
  { id: 't31', sec: 15, tall: true, title: 'আমি আসছি রিইউনিয়নে। তোমরা আসছ তো? এসো কিন্তু!' },
  { id: 't30', sec: 17, tall: true, title: 'সব পাখি আয়, থাকি এক বাসায় একটা দিন।' },
  { id: 't29', sec: 18, tall: true, title: 'আমাদের এই ভালোবাসার ইনস্টিটিউট আপনাদের ডাক দিয়েছে।' },
  { id: 't28', sec: 17, tall: true, title: 'এই সেই লাইব্রেরি।' },
  { id: 't27', sec: 14, tall: true, title: 'তিন জন, এক ডাক: বেলগাছিয়া ক্যাম্পাসে দেখা হবে, আমরা থাকছি।' },
  { id: 't26', sec: 17, tall: true, title: 'ফিরে দেখার জন্য আসতেই হবে।' },
  { id: 't25', sec: 18, tall: true, title: 'রিইউনিয়ন আমাদের গর্বের। সপরিবারে আসছি, আপনারাও সপরিবারে আসুন।' },
  { id: 't24', sec: 17, tall: true, title: 'এবারে একটু অন্য রকমের রিইউনিয়ন হতে চলেছে।' },
  { id: 't23', sec: 17, tall: true, title: 'আমি আসছি, তোমরা সবাই এসো।' },
  { id: 't22', sec: 17, tall: true, title: 'আমার রিইউনিয়ন, আমার অন্তর, আমার জীবন।' },
  { id: 't21', sec: 13, tall: true, title: 'আমি আসছি, আপনারা সবাই আসছেন তো?' },
  { id: 't20', sec: 15, tall: true, title: '১০ জানুয়ারি ২০২৭। তিনি আসছেন। আপনার জায়গাটা ফাঁকা রাখবেন না।' },
  { id: 't19', sec: 15, tall: true, title: 'বহু প্রত্যাশিত রিইউনিয়ন। আপনারাও আসুন, খুব মজা হবে।' },
  { id: 't18', sec: 13, tall: true, title: 'রিইউনিয়নে আমি বেলগাছিয়া যাচ্ছি, আপনারাও আসুন।' },
  { id: 't17', sec: 12, tall: true, title: 'আমি আসছি, আপনি আসছেন তো?' },
  { id: 't16', sec: 15, tall: true, title: 'আমি যাচ্ছি। আপনারা সবাই আসছেন তো?' },
  { id: 't15', sec: 12, tall: true, title: 'কলেজের দিনগুলো একদিনের জন্য ফেরত চাই? দশই জানুয়ারি আসুন।' },
  { id: 't14', sec: 14, tall: true, title: 'বেলগাছিয়া ডাকছে, আমি যাচ্ছি, তোমরা সবাই এসো।' },
  { id: 't13', sec: 14, tall: true, title: 'আমি আসছি, আপনারা আসছেন তো? দেখা হচ্ছে দশই জানুয়ারি।' },
  { id: 't12', sec: 15, tall: true, title: 'আর একজন নাম লিখিয়ে ফেলেছেন মনে মনে। আপনি?' },
  { id: 't11', sec: 11, tall: true, title: 'আমি যাচ্ছি। আপনারা আসবেন?' },
  { id: 't10', sec: 15, tall: true, title: '১০ জানুয়ারি তারিখটা দাগিয়ে রাখুন। ডাক পড়েছে।' },
  { id: 't09', sec: 14, tall: true, title: 'আমি আসছি রিইউনিয়নে। আপনারা আসছেন তো?' },
  { id: 't08', sec: 16, tall: true, title: 'তোমরা সবাই এসো, সিনিয়র, জুনিয়র। দেখা হচ্ছে ১০ জানুয়ারি।' },
  { id: 't07', sec: 11, tall: true, title: 'ফ্যামিলি নিয়ে আসছি। সবাই আসুন, দিনটা এনজয় করব।' },
  { id: 't06', sec: 12, tall: true, title: 'আমি আসছি, আপনারা আসবেন তো?' },
  { id: 't05', sec: 16, tall: true, title: 'সবার আসা চাই।' },
  { id: 't04', sec: 14, tall: true, title: 'তোরা সবাই আয়। আমি তো আসছি, ফ্যামিলি নিয়ে আসছি।' },
  { id: 't03', sec: 15, tall: true, title: 'বন্ধু, জুনিয়র, সিনিয়র, প্রত্যেককে ডাক: সপরিবারে আসুন, পারলে সবান্ধবে।' },
  { id: 't02', sec: 16, tall: true, title: 'সবাইকে আসতেই হবে, নইলে কিন্তু…' },
  { id: 't01', sec: 13, tall: true, title: 'আমি আসছি, তোমাদিগকেও আসতে অনুরোধ করছি।' },
];
