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
      { slug: '1972-77-football', w: 1080, h: 883, en: '1972-77 batch, inter-class football champions, fourth year 1975-76. Sitting in the middle: young Purnendu Biswas, later our Vice-Chancellor', bn: '১৯৭২-৭৭ ব্যাচ, আন্তঃশ্রেণি ফুটবল চ্যাম্পিয়ন, চতুর্থ বর্ষ ১৯৭৫-৭৬। মাঝখানে মাটিতে বসে ছাত্রজীবনের তরুণ পূর্ণেন্দু বিশ্বাস, পরে আমাদের উপাচার্য', creditEn: 'Shared by Dr. Abadhut Dey', creditBn: 'পাঠিয়েছেন ডক্টর অবধূত দে' },
    ],
  },
  {
    id: '1973', mark: '1973', markBn: '১৯৭৩', en: 'The 1973 reunion', bn: '১৯৭৩-এর পুনর্মিলন',
    photos: [
      { slug: '1973-reunion-bose', w: 1080, h: 953, en: 'Satyendranath Bose with the Principal, professors and directors on the horse-ward ground, Belgachia · January 1973', bn: 'বেলগাছিয়ায় হর্স ওয়ার্ডের মাঠে অধ্যক্ষ, অধ্যাপক ও ডিরেক্টরদের মধ্যে বিজ্ঞানী সত্যেন্দ্রনাথ বসু · জানুয়ারি ১৯৭৩' },
    ],
  },
  {
    id: '1977', mark: '1977', markBn: '১৯৭৭', en: 'A message for the class of 1977', bn: '১৯৭৭-এর ক্লাসের জন্য এক বার্তা',
    photos: [
      { slug: 'soulsby-1977', w: 1080, h: 1345, en: 'Prof. E. J. L. Soulsby, the great parasitologist, writes to the final year students of Bengal Veterinary College: 1977', bn: 'প্রখ্যাত প্যারাসাইটোলজিস্ট অধ্যাপক ই. জে. এল. সোলসবি লিখছেন বেঙ্গল ভেটেরিনারি কলেজের ফাইনাল ইয়ারের ছাত্রদের: ১৯৭৭', creditEn: 'Shared by Dr. Dipankar Chattopadhyay (1977)', creditBn: 'পাঠিয়েছেন ডক্টর দীপঙ্কর চট্টোপাধ্যায় (১৯৭৭)' },
    ],
  },
  {
    id: '1978', mark: '1978', markBn: '১৯৭৮', en: 'Mohanpur, the first batch', bn: 'মোহনপুরের প্রথম ব্যাচ',
    photos: [
      { slug: 'mohanpur-first-batch', w: 1200, h: 1068, en: 'First B.V.Sc. & A.H. batch of the Mohanpur campus (1978-83), in front of S. N. Bose Hall', bn: 'মোহনপুর ক্যাম্পাসের প্রথম B.V.Sc. & A.H. ব্যাচ (১৯৭৮-৮৩), এস. এন. বোস হলের সামনে', creditEn: 'Photo: Dr. Uttam Kumar Pal', creditBn: 'ছবি: ডক্টর উত্তম কুমার পাল' },
      { slug: 'mohanpur-first-batch-full', w: 1200, h: 896, en: 'The same 1978 to 1983-84 BCKV batch, the whole photo', bn: '১৯৭৮ থেকে ১৯৮৩-৮৪ বিসিকেভি ব্যাচ, পুরো ছবিটা' },
    ],
  },
  {
    id: 'canteen', mark: 'Canteen', markBn: 'ক্যান্টিন', en: 'Tea at Gupi-da’s', bn: 'গুপিদার ক্যান্টিনে চা',
    photos: [
      { slug: 'gupida-canteen', w: 1200, h: 918, en: 'Gupi-da’s canteen, Belgachia: tea and adda with Prof. Dr. Khagendra Nath Banerjee', bn: 'গুপিদার ক্যান্টিন, বেলগাছিয়া। চায়ের আড্ডায় অধ্যাপক ডক্টর খগেন্দ্রনাথ ব্যানার্জীর সঙ্গে', creditEn: 'Photo: Dr. Dipankar Chattopadhyay (far left), next to him Dr. Jagadish Ghosh', creditBn: 'ছবি: ডক্টর দীপঙ্কর চট্টোপাধ্যায় (সবার বাঁ দিকে), পাশে ডক্টর জগদীশ ঘোষ' },
    ],
  },
  {
    id: 'campus', mark: 'Campus', markBn: 'ক্যাম্পাস', en: 'Student days', bn: 'ছাত্রজীবনের দিন',
    photos: [
      { slug: 'campus-old-hostel', w: 1200, h: 773, en: 'A whole batch in front of the hostel, in student days', bn: 'ছাত্রজীবনে হস্টেলের সামনে গোটা ব্যাচ' },
    ],
  },
  {
    id: '1984', mark: 'Batch ’84', markBn: 'ব্যাচ ’৮৪', en: 'Batch 1984', bn: 'ব্যাচ ১৯৮৪',
    photos: [
      { slug: 'b84-batch', w: 1200, h: 896, en: 'Batch 1984, the whole class together (the old print)', bn: 'ব্যাচ ১৯৮৪, গোটা ক্লাস একসঙ্গে (পুরনো প্রিন্ট)' },
    ],
  },
  {
    id: '1985', mark: 'Batch ’85', markBn: 'ব্যাচ ’৮৫', en: 'The 1980-85 batch', bn: '১৯৮০-৮৫ ব্যাচ',
    photos: [
      { slug: 'b85-batch', w: 1200, h: 773, en: 'The great 1980-85 batch, the whole class in front of the college building', bn: '১৯৮০-৮৫ ব্যাচ, কলেজ বিল্ডিংয়ের সামনে গোটা ক্লাস' },
    ],
  },
  {
    id: '1987', mark: 'Batch ’87', markBn: 'ব্যাচ ’৮৭', en: 'B.V.Sc. batch 1982-87', bn: 'বি.ভি.এসসি. ব্যাচ ১৯৮২-৮৭',
    photos: [
      { slug: 'b8287-batch', w: 640, h: 462, en: 'B.V.Sc. batch 1982-87, all together in student days', bn: 'বি.ভি.এসসি. ব্যাচ ১৯৮২-৮৭, ছাত্রজীবনে সবাই একসঙ্গে', creditEn: 'Shared by Dr. Sunit Mukhopadhay', creditBn: 'পাঠিয়েছেন Dr. Sunit Mukhopadhay' },
    ],
  },
  {
    id: '1993', mark: 'Batch ’93', markBn: 'ব্যাচ ’৯৩', en: 'Batch 1988-93', bn: 'ব্যাচ ১৯৮৮-৯৩',
    photos: [
      { slug: 'b8893-apc-roy', w: 1200, h: 900, en: '1988-93 batch at A.P.C. Roy Hostel', bn: '১৯৮৮-৯৩ ব্যাচ, এ.পি.সি. রায় হোস্টেলে' },
    ],
  },
  {
    id: '1995', mark: '1995', markBn: '১৯৯৫', en: 'Last exam, 1995 pass-out batch', bn: 'শেষ পরীক্ষা, ১৯৯৫ পাস-আউট ব্যাচ',
    photos: [
      { slug: 'vet96-student-days', w: 1080, h: 683, en: 'Vet-1995 batch in student days', bn: 'ভেট-১৯৯৫ ব্যাচ, ছাত্রজীবনে' },
      { slug: 'b95-anatomy', w: 1038, h: 606, en: '1995 pass-out batch in front of the Department of Anatomy', bn: '১৯৯৫ পাস-আউট ব্যাচ, অ্যানাটমি বিভাগের সামনে', creditEn: 'Shared by Dr. Siddhartha Saha', creditBn: 'পাঠিয়েছেন ডক্টর সিদ্ধার্থ সাহা' },
      { slug: 'b95-last-exam', w: 1200, h: 774, en: 'Out of the last exam (Extension), free at last', bn: 'শেষ পরীক্ষা (এক্সটেনশন) দিয়ে বেরিয়ে, অবশেষে মুক্তি', creditEn: 'Shared by Dr. Siddhartha Saha', creditBn: 'পাঠিয়েছেন ডক্টর সিদ্ধার্থ সাহা' },
      { slug: 'b95-rooftop', w: 1120, h: 872, en: 'Arms up on the rooftop', bn: 'ছাদের ওপর দু-হাত তুলে', creditEn: 'Shared by Dr. Siddhartha Saha', creditBn: 'পাঠিয়েছেন ডক্টর সিদ্ধার্থ সাহা' },
    ],
  },
  {
    id: '1997', mark: 'Batch ’97', markBn: 'ব্যাচ ’৯৭', en: 'Batch 1992-97, reunion after reunion', bn: 'ব্যাচ ১৯৯২-৯৭, বারবার দেখা',
    photos: [
      { slug: 'b9297-steps', w: 480, h: 360, en: '1992-97 batch on the college steps', bn: '১৯৯২-৯৭ ব্যাচ, কলেজের সিঁড়িতে', creditEn: 'Shared by Dr. Soumen Ganguly', creditBn: 'পাঠিয়েছেন ডক্টর সৌমেন গাঙ্গুলী' },
      { slug: 'b9297-haringhata', w: 480, h: 360, en: '1992-97 batch at the Haringhata Farm training hostel', bn: '১৯৯২-৯৭ ব্যাচ, হরিণঘাটা ফার্মের ট্রেনিং হোস্টেলে', creditEn: 'Shared by Dr. Soumen Ganguly', creditBn: 'পাঠিয়েছেন ডক্টর সৌমেন গাঙ্গুলী' },
      { slug: 'b9297-mural', w: 480, h: 270, en: '1992-97 batch by the painted wall', bn: '১৯৯২-৯৭ ব্যাচ, রং-করা দেওয়ালের পাশে', creditEn: 'Shared by Dr. Soumen Ganguly', creditBn: 'পাঠিয়েছেন ডক্টর সৌমেন গাঙ্গুলী' },
      { slug: 'b9297-garden', w: 480, h: 360, en: '1992-97 batch, five friends in the garden', bn: '১৯৯২-৯৭ ব্যাচ, বাগানে পাঁচ বন্ধু', creditEn: 'Shared by Dr. Soumen Ganguly', creditBn: 'পাঠিয়েছেন ডক্টর সৌমেন গাঙ্গুলী' },
      { slug: 'b9297-white', w: 640, h: 640, en: '1992-97 batch, hands up on the steps', bn: '১৯৯২-৯৭ ব্যাচ, সিঁড়িতে হাত তুলে সবাই', creditEn: 'Shared by Dr. Soumen Ganguly', creditBn: 'পাঠিয়েছেন ডক্টর সৌমেন গাঙ্গুলী' },
      { slug: 'b9297-boat', w: 1200, h: 740, en: '1992-97 batch on a boat ride', bn: '১৯৯২-৯৭ ব্যাচ, নৌকায়', creditEn: 'Shared by Dr. Soumen Ganguly', creditBn: 'পাঠিয়েছেন ডক্টর সৌমেন গাঙ্গুলী' },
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
      { slug: 'more-shamiana', w: 672, h: 504, en: 'An old reunion under the shamiana', bn: 'শামিয়ানার নিচে পুরনো এক পুনর্মিলন' },
      { slug: 'more-hall-front', w: 1200, h: 540, en: 'Seniors in the front rows', bn: 'সামনের সারিতে প্রবীণেরা' },
      { slug: 'more-hall-full', w: 1200, h: 540, en: 'The hall fills up', bn: 'সভাঘর ভরে উঠছে' },
      { slug: 'more-rosettes', w: 1200, h: 540, en: 'Organisers with their rosettes', bn: 'ব্যাজ পরে আয়োজকেরা' },
      { slug: 'more-felicitation', w: 1200, h: 900, en: 'A felicitation on stage', bn: 'মঞ্চে সংবর্ধনা' },
      { slug: 'more-medals', w: 1008, h: 1288, en: 'Three medals and a big smile', bn: 'তিনটি মেডেল, এক মুখ হাসি' },
    ],
  },
  {
    id: 'vet96', mark: 'Vet-96', markBn: 'ভেট-৯৬', en: 'Vet-96: 35 years of friendship', bn: 'ভেট-৯৬: বন্ধুত্বের ৩৫ বছর',
    photos: [
      { slug: 'vet96-banner', w: 1200, h: 751, en: 'Vet-96 Reunion: 35 years of friendship and memories (1991-2026)', bn: 'ভেট-৯৬ রিইউনিয়ন: বন্ধুত্ব আর স্মৃতির ৩৫ বছর (১৯৯১-২০২৬)' },
      { slug: 'vet96-kailash', w: 1200, h: 782, en: 'Back on campus in maroon and white, in front of Kailash', bn: 'মেরুন-সাদায় আবার ক্যাম্পাসে, কৈলাসের সামনে' },
      { slug: 'vet96-gate', w: 1200, h: 712, en: 'At the university gate', bn: 'বিশ্ববিদ্যালয়ের গেটে' },
      { slug: 'vet96-path', w: 1200, h: 800, en: 'Along the old campus path', bn: 'ক্যাম্পাসের চেনা পথ ধরে' },
      { slug: 'vet96-walk', w: 1200, h: 776, en: 'Walking the campus together', bn: 'একসঙ্গে ক্যাম্পাসের পথে' },
      { slug: 'vet96-apc-roy', w: 1200, h: 800, en: 'At A.P.C. Roy Hostel, Mohanpur', bn: 'মোহনপুরে এ.পি.সি. রায় হস্টেলের সামনে' },
      { slug: 'vet96-sn-bose', w: 1200, h: 800, en: 'At Sir S. N. Bose Hall, Mohanpur', bn: 'মোহনপুরে স্যার এস. এন. বোস হলের সামনে' },
      { slug: 'vet96-wide', w: 1200, h: 518, en: 'The whole Vet-96 family together', bn: 'ভেট-৯৬ পরিবার, সবাই একসঙ্গে' },
    ],
  },
  {
    id: '1998', mark: 'Batch ’98', markBn: 'ব্যাচ ’৯৮', en: 'Batch ’98, reunion after reunion', bn: 'ব্যাচ ’৯৮, বারবার রিইউনিয়ন',
    photos: [
      { slug: 'b98-hostel', w: 478, h: 568, en: '1998 batch in student days', bn: '১৯৯৮ ব্যাচ, ছাত্রজীবনের দিনগুলো', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-kvk-room', w: 960, h: 505, en: '1998 batch together at KVK Purulia', bn: '১৯৯৮ ব্যাচ, কেভিকে পুরুলিয়ায় একসঙ্গে', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-kvk-lawn', w: 1063, h: 800, en: 'A circle of chairs on the KVK Purulia lawn', bn: 'কেভিকে পুরুলিয়ার লনে গোল হয়ে আড্ডা', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-5th', w: 1200, h: 900, en: '5th Vets Reunion of Batch ’98', bn: 'ব্যাচ ’৯৮-এর পঞ্চম ভেটস রিইউনিয়ন', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-7th', w: 1200, h: 796, en: '7th Vets Reunion of Batch ’98: reunite, relive, relish', bn: 'ব্যাচ ’৯৮-এর সপ্তম ভেটস রিইউনিয়ন', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-7th-terrace', w: 1200, h: 794, en: '7th reunion, all of us at the railing', bn: 'সপ্তম রিইউনিয়ন, রেলিং ধরে সবাই', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-palms', w: 960, h: 720, en: '1998 batch under the palms', bn: '১৯৯৮ ব্যাচ, তালগাছের সারির নিচে', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-palms-chairs', w: 1200, h: 900, en: 'Chairs pulled close, stories flowing', bn: 'চেয়ার টেনে বসে গল্পের পর গল্প', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-field', w: 1200, h: 825, en: '1998 batch on an open field', bn: '১৯৯৮ ব্যাচ, খোলা মাঠে', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-porch', w: 1200, h: 794, en: 'Group photo at the porch', bn: 'বারান্দার সামনে দলবেঁধে', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-river', w: 1200, h: 794, en: 'Into the river, all together', bn: 'সবাই মিলে নদীতে', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-courtyard', w: 1200, h: 794, en: 'Sunny afternoon in the courtyard', bn: 'উঠোনে রোদ-পোহানো দুপুর', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-hut', w: 1152, h: 864, en: 'Under the thatched hut', bn: 'খড়ের ছাউনির নিচে', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-beach-2019', w: 960, h: 720, en: 'Matching T-shirts by the water · December 2019', bn: 'জলের ধারে একই রকম টি-শার্টে · ডিসেম্বর ২০১৯', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-14th', w: 1200, h: 794, en: '14th Reunion of Vets’ Batch ’98, Diamond Harbour', bn: 'ব্যাচ ’৯৮-এর চতুর্দশ রিইউনিয়ন, ডায়মন্ড হারবার', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-lawn-friends', w: 1200, h: 794, en: 'Friends on the lawn', bn: 'লনে বন্ধুরা', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-building', w: 1200, h: 794, en: 'Families join in', bn: 'পরিবার নিয়ে সবাই', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-garden', w: 1200, h: 794, en: 'Reunion in the garden', bn: 'বাগানে রিইউনিয়ন', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-tree', w: 1200, h: 794, en: 'Under the big tree', bn: 'বড় গাছটার নিচে', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-bench', w: 1152, h: 864, en: 'On the garden benches', bn: 'বাগানের বেঞ্চে', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-marigolds', w: 1200, h: 668, en: 'Among the marigolds', bn: 'গাঁদা ফুলের মাঝে', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-mango-grove', w: 1200, h: 497, en: 'In the mango grove', bn: 'আমবাগানে', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-steps', w: 1200, h: 675, en: 'On the steps, catching up', bn: 'সিঁড়িতে বসে খোঁজখবর', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-kurta-resort', w: 1200, h: 836, en: 'All in white kurtas', bn: 'সবাই সাদা পাঞ্জাবিতে', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
      { slug: 'b98-kurta-row', w: 1160, h: 522, en: '1998 batch, standing tall', bn: '১৯৯৮ ব্যাচ, পাশাপাশি দাঁড়িয়ে', creditEn: 'Shared by Dr. Debi Prasad Nandi', creditBn: 'পাঠিয়েছেন ডক্টর দেবীপ্রসাদ নন্দী' },
    ],
  },
  {
    id: '2001', mark: 'Batch ’01', markBn: 'ব্যাচ ’০১', en: 'Batch 1996-2001', bn: 'ব্যাচ ১৯৯৬-২০০১',
    photos: [
      { slug: 'b2001-students', w: 678, h: 450, en: '1996-2001 batch in student days', bn: '১৯৯৬-২০০১ ব্যাচ, ছাত্রজীবনে', creditEn: 'Shared by Dr. Sanjib Kumar Das', creditBn: 'পাঠিয়েছেন ডক্টর সঞ্জীব কুমার দাস' },
      { slug: 'b2001-trip', w: 720, h: 499, en: '1996-2001 batch on a trip, all in matching shirts', bn: '১৯৯৬-২০০১ ব্যাচ, একই রকম জামায় বেড়াতে', creditEn: 'Shared by Dr. Sanjib Kumar Das', creditBn: 'পাঠিয়েছেন ডক্টর সঞ্জীব কুমার দাস' },
      { slug: 'b2001-friends', w: 1200, h: 538, en: '1996-2001 batch, friends together again', bn: '১৯৯৬-২০০১ ব্যাচ, বন্ধুরা আবার একসঙ্গে', creditEn: 'Shared by Dr. Sanjib Kumar Das', creditBn: 'পাঠিয়েছেন ডক্টর সঞ্জীব কুমার দাস' },
      { slug: 'b2001-office', w: 960, h: 720, en: '1996-2001 batch, friends meet again years later', bn: '১৯৯৬-২০০১ ব্যাচ, বহু বছর পরে আবার বন্ধুরা একসঙ্গে', creditEn: 'Shared by Dr. Sanjib Kumar Das', creditBn: 'পাঠিয়েছেন ডক্টর সঞ্জীব কুমার দাস' },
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
      { slug: 'friends-batch-misty', w: 1200, h: 540, en: '1994-99 batch at Vet-together 99, on a misty hill road', bn: '১৯৯৪-৯৯ ব্যাচ, Vet-together 99-এ, কুয়াশা-ঢাকা পাহাড়ি পথে' },
      { slug: 'friends-batch-stop', w: 1200, h: 540, en: '1994-99 batch at Vet-together 99, a stop on the way', bn: '১৯৯৪-৯৯ ব্যাচ, Vet-together 99-এ, পথে এক বিরতি' },
      { slug: 'friends-batch-steps', w: 1080, h: 504, en: '1994-99 batch at Vet-together 99, on the steps', bn: '১৯৯৪-৯৯ ব্যাচ, Vet-together 99-এ, সিঁড়িতে' },
      { slug: 'friends-batch-forest', w: 1080, h: 504, en: '1994-99 batch at Vet-together 99, among the tall trees', bn: '১৯৯৪-৯৯ ব্যাচ, Vet-together 99-এ, উঁচু গাছের বনে' },
      { slug: 'friends-seniors-amitabha', w: 978, h: 911, en: 'With Dr. Amitabha Banerjee, senior to us all', bn: 'আমাদের সকলের সিনিয়র ডক্টর অমিতাভ ব্যানার্জীর সঙ্গে' },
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
