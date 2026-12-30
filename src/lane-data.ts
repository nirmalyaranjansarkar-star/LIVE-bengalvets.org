// Memory Lane on /memories: reunion photos from the oldest to the newest, one chapter per era.
//
// ADD A PHOTO: save <slug>-640.webp and <slug>-1200.webp in public/img/lane/ (1200 px wide, or the
// original width if smaller), then add a line to the right chapter. w/h = size of the 1200 copy.
// Chapters run left to right in the order written here, so keep them oldest first.
// Full-size originals for the final video: Mac, Projects/WBUAFS/Reunion 54 Video/Old Photos - Veterinary Reunion group.

export type LanePhoto = { slug: string; w: number; h: number; en: string; bn: string; creditEn?: string; creditBn?: string };
export type Chapter = { id: string; mark: string; markBn: string; en: string; bn: string; photos: LanePhoto[] };

export const laneSrc = (p: LanePhoto, size: 640 | 1200) => `/img/lane/${p.slug}-${size}.webp`;

export const chapters: Chapter[] = [
  {
    id: '1972', mark: '1972', markBn: '১৯৭২', en: 'On the field', bn: 'মাঠের সেই দিনগুলো',
    photos: [
      { slug: '1972-football', w: 1040, h: 780, en: '1972 batch, our football team', bn: '১৯৭২ ব্যাচ, আমাদের ফুটবল টিম' },
      { slug: '1972-cricket', w: 1040, h: 780, en: '1972 batch, our cricket team', bn: '১৯৭২ ব্যাচ, আমাদের ক্রিকেট টিম' },
    ],
  },
  {
    id: '1973', mark: '1973', markBn: '১৯৭৩', en: 'The 1973 reunion', bn: '১৯৭৩-এর পুনর্মিলন',
    photos: [
      { slug: '1973-reunion-bose', w: 1080, h: 953, en: 'Satyendranath Bose with the Principal, professors and directors on the horse-ward ground, Belgachia · January 1973', bn: 'বেলগাছিয়ায় হর্স ওয়ার্ডের মাঠে অধ্যক্ষ, অধ্যাপক ও ডিরেক্টরদের মধ্যে বিজ্ঞানী সত্যেন্দ্রনাথ বসু · জানুয়ারি ১৯৭৩' },
    ],
  },
  {
    id: '1978', mark: '1978', markBn: '১৯৭৮', en: 'Mohanpur, the first batch', bn: 'মোহনপুরের প্রথম ব্যাচ',
    photos: [
      { slug: 'mohanpur-first-batch', w: 1200, h: 1068, en: 'First B.V.Sc. & A.H. batch of the Mohanpur campus (1978-83), in front of S. N. Bose Hall', bn: 'মোহনপুর ক্যাম্পাসের প্রথম B.V.Sc. & A.H. ব্যাচ (১৯৭৮-৮৩), এস. এন. বোস হলের সামনে', creditEn: 'Photo: Dr. Uttam Kumar Pal', creditBn: 'ছবি: ডক্টর উত্তম কুমার পাল' },
    ],
  },
  {
    id: 'canteen', mark: 'Canteen', markBn: 'ক্যান্টিন', en: 'Tea at Gupi-da’s', bn: 'গুপিদার ক্যান্টিনে চা',
    photos: [
      { slug: 'gupida-canteen', w: 1200, h: 918, en: 'Gupi-da’s canteen, Belgachia: tea and adda with Prof. Dr. Khagendra Nath Banerjee', bn: 'গুপিদার ক্যান্টিন, বেলগাছিয়া। চায়ের আড্ডায় অধ্যাপক ডক্টর খগেন্দ্রনাথ ব্যানার্জীর সঙ্গে', creditEn: 'Photo: Dr. Dipankar Chattopadhyay (far left), next to him Dr. Jagadish Ghosh', creditBn: 'ছবি: ডক্টর দীপঙ্কর চট্টোপাধ্যায় (সবার বাঁ দিকে), পাশে ডক্টর জগদীশ ঘোষ' },
    ],
  },
  {
    id: '2006', mark: '2006', markBn: '২০০৬', en: 'A batch of our own time', bn: 'কাছের সময়ের ব্যাচ',
    photos: [
      { slug: '2006-batch', w: 1200, h: 706, en: '2006 batch on the campus lawn', bn: '২০০৬ ব্যাচ, ক্যাম্পাসের লনে', creditEn: 'Photo: Dr. Rakesh Mandal', creditBn: 'ছবি: ডক্টর রাকেশ মণ্ডল' },
    ],
  },
  {
    id: '2023', mark: '2023', markBn: '২০২৩', en: 'Golden Jubilee Reunion', bn: 'সুবর্ণজয়ন্তী পুনর্মিলন',
    photos: [
      { slug: 'gj2023-banner', w: 1200, h: 900, en: 'The Golden Jubilee Reunion banner · 10-11 January 2023', bn: 'সুবর্ণজয়ন্তী পুনর্মিলনের তোরণ · ১০-১১ জানুয়ারি ২০২৩' },
      { slug: 'gj2023-stage', w: 1200, h: 900, en: 'The main stage under the pandal', bn: 'প্যান্ডেলের মূল মঞ্চ' },
      { slug: 'gj2023-group', w: 1200, h: 540, en: 'Organisers together on stage', bn: 'মঞ্চে আয়োজকেরা একসঙ্গে' },
      { slug: 'gj2023-front-row', w: 1200, h: 540, en: 'Seniors in the front row', bn: 'সামনের সারিতে প্রবীণেরা' },
      { slug: 'gj2023-friends', w: 1200, h: 900, en: 'Old friends meet again', bn: 'পুরনো বন্ধুদের আবার দেখা' },
    ],
  },
  {
    id: '52', mark: '52nd', markBn: '৫২তম', en: 'The 52nd Reunion', bn: '৫২তম পুনর্মিলন',
    photos: [
      { slug: 'r52-dais', w: 1200, h: 900, en: 'On the dais', bn: 'মঞ্চে অতিথিরা' },
      { slug: 'r52-swami', w: 1200, h: 900, en: 'Address from the stage', bn: 'মঞ্চ থেকে ভাষণ' },
      { slug: 'r52-hall', w: 1200, h: 900, en: 'A full hall', bn: 'ভরা সভাঘর' },
      { slug: 'r52-sofa', w: 1200, h: 900, en: 'Four friends, one sofa', bn: 'চার বন্ধু, এক সোফা' },
      { slug: 'r52-song', w: 1200, h: 900, en: 'Present students sing', bn: 'বর্তমান ছাত্রছাত্রীদের গান' },
      { slug: 'r52-outside', w: 1200, h: 900, en: 'Outside the hall', bn: 'সভাঘরের বাইরে' },
      { slug: 'r52-field', w: 1200, h: 900, en: 'On the campus ground', bn: 'ক্যাম্পাসের মাঠে' },
    ],
  },
  {
    id: '53', mark: '2026', markBn: '২০২৬', en: 'The 53rd Reunion', bn: '৫৩তম পুনর্মিলন',
    photos: [
      { slug: 'r53-walk', w: 1066, h: 1600, en: 'Delegates walk through the campus', bn: 'ক্যাম্পাসের পথে প্রতিনিধিরা' },
      { slug: 'r53-band', w: 1200, h: 800, en: 'The band leads the way', bn: 'আগে আগে ব্যান্ড' },
      { slug: 'r53-stage', w: 1200, h: 800, en: 'In front of the 53rd Reunion backdrop', bn: '৫৩তম পুনর্মিলনের মঞ্চসজ্জার সামনে' },
      { slug: 'r53-lamp', w: 1200, h: 800, en: 'Lighting the lamp', bn: 'প্রদীপ প্রজ্বলন' },
      { slug: 'r53-hall', w: 1200, h: 540, en: 'Not a seat empty', bn: 'একটিও আসন খালি নেই' },
      { slug: 'r53-ladies', w: 1200, h: 540, en: 'Together at the reunion', bn: 'পুনর্মিলনে একসঙ্গে' },
      { slug: 'r53-shirts', w: 1200, h: 540, en: 'Sports day in the reunion T-shirt', bn: 'রিইউনিয়নের টি-শার্টে খেলার দিন' },
      { slug: 'r53-teams', w: 1200, h: 540, en: 'Cricket teams before the match', bn: 'ম্যাচের আগে দুই ক্রিকেট দল' },
      { slug: 'r53-tug', w: 1200, h: 540, en: 'Tug of war', bn: 'দড়ি টানাটানি' },
      { slug: 'r53-volley', w: 1200, h: 540, en: 'The volleyball side', bn: 'ভলিবল দল' },
    ],
  },
  {
    id: 'more', mark: 'Adda', markBn: 'আড্ডা', en: 'More reunion days', bn: 'আরও পুনর্মিলনের দিন',
    photos: [
      { slug: 'more-night', w: 1080, h: 788, en: 'An earlier reunion, at night', bn: 'আগের এক পুনর্মিলন, রাতের মঞ্চ' },
      { slug: 'more-adda', w: 1200, h: 540, en: 'Adda around the table', bn: 'টেবিল ঘিরে আড্ডা' },
      { slug: 'more-lunch', w: 1200, h: 540, en: 'Lunch under the umbrellas', bn: 'ছাতার নিচে দুপুরের খাওয়া' },
      { slug: 'more-medals', w: 1008, h: 1288, en: 'Three medals and a big smile', bn: 'তিনটি মেডেল, এক মুখ হাসি' },
    ],
  },
  {
    id: 'friends', mark: 'Friends', markBn: 'বন্ধু', en: 'Still together', bn: 'আজও একসঙ্গে',
    photos: [
      { slug: 'friends-1980-building', w: 956, h: 717, en: '1980 batch with family, on the Belgachia campus', bn: '১৯৮০ ব্যাচ, সপরিবারে, বেলগাছিয়া ক্যাম্পাসে' },
      { slug: 'friends-1980-council', w: 1200, h: 900, en: '1980 batch with family at the West Bengal Veterinary Council · 9 February 2025', bn: '১৯৮০ ব্যাচ, সপরিবারে, পশ্চিমবঙ্গ ভেটেরিনারি কাউন্সিলের সামনে · ৯ ফেব্রুয়ারি ২০২৫' },
      { slug: 'friends-seniors', w: 1200, h: 540, en: 'Missing old days: senior alumni together', bn: 'পুরনো দিনের বন্ধুরা, আবার একসঙ্গে', creditEn: 'Photo: Dr. Sujit Banerjee', creditBn: 'ছবি: ডক্টর সুজিত ব্যানার্জি' },
      { slug: 'friends-batch-tees', w: 1200, h: 554, en: '1994-99 batch at Vet-together 99, in matching T-shirts', bn: '১৯৯৪-৯৯ ব্যাচ, Vet-together 99-এ, একই রকম টি-শার্টে' },
      { slug: 'friends-batch-garden', w: 1200, h: 900, en: '1994-99 batch at Vet-together 99, all in navy', bn: '১৯৯৪-৯৯ ব্যাচ, Vet-together 99-এ, সবাই নীল জামায়' },
      { slug: 'friends-batch-hills', w: 960, h: 1280, en: '1994-99 batch at Vet-together 99, in the hills, bat in hand', bn: '১৯৯৪-৯৯ ব্যাচ, Vet-together 99-এ, পাহাড়ে, হাতে ক্রিকেট ব্যাট' },
    ],
  },
  {
    id: '2027', mark: '2027', markBn: '২০২৭', en: 'The 54th Reunion is getting ready', bn: '৫৪তম পুনর্মিলনের প্রস্তুতি',
    photos: [
      { slug: 'r54-gate', w: 1200, h: 1600, en: 'The 54th Reunion banner on the college gate, 29 December 2026', bn: 'কলেজের গেটে ৫৪তম পুনর্মিলনের ব্যানার, ২৯ ডিসেম্বর ২০২৬' },
      { slug: 'r54-college', w: 1200, h: 1600, en: 'The old college building waits for us, 29 December 2026', bn: 'পুরনো কলেজ বাড়ি আমাদের অপেক্ষায়, ২৯ ডিসেম্বর ২০২৬' },
    ],
  },
];
