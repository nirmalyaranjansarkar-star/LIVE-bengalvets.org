/* bengalvets.org/reception — Reception & Registration Sub-committee. Hand-kept facts. */

export interface Person { ren: string; rbn: string; nen: string; nbn: string; ph?: string }

/* GB meeting 24.11.2026 + OC meeting 01.12.2026 (list posted in the EC group, 03.12.2026). */
export const CHAIRMAN: Person = { ren: 'Chairman', rbn: 'চেয়ারম্যান', nen: 'Dr. Goutam Prasad Sarkhel', nbn: 'ডাঃ গৌতম প্রসাদ সরখেল', ph: '9433381169' };
export const CONVENOR: Person = { ren: 'Convenor', rbn: 'আহ্বায়ক', nen: 'Dr. Sukanta Roy', nbn: 'ডাঃ সুকান্ত রায়', ph: '7439430837' };
export const COCHAIRS: [string, string][] = [
  ['Dr. Uday Bhanu Ganguly', 'ডাঃ উদয় ভানু গাঙ্গুলী'],
  ['Dr. Uday Sankar Das', 'ডাঃ উদয় শঙ্কর দাস'],
  ['Dr. Rupam Barua', 'ডাঃ রূপম বড়ুয়া'],
  ['Dr. Pushpendu Paja', 'ডাঃ পুষ্পেন্দু পাজা'],
  ['Dr. Manik Pakhira', 'ডাঃ মানিক পাখিরা'],
  ['Dr. Gopal Patra', 'ডাঃ গোপাল পাত্র'],
];
/* Student members. 13.12.2026 NRS added 11 (in his order); Koyel Paul and Ankita Sarkar stay from the 03.12 list. */
export const STUDENTS: [string, string][] = [
  ['Dibyendu Biswas', 'দিব্যেন্দু বিশ্বাস'],
  ['Debjit Mondal', 'দেবজিৎ মণ্ডল'],
  ['Soumyaranjan', 'সৌম্যরঞ্জন'],
  ['Amritangshu Bhanja', 'অমৃতাংশু ভঞ্জ'],
  ['Koushik Patra', 'কৌশিক পাত্র'],
  ['Rupam Dutta', 'রূপম দত্ত'],
  ['Mou Saha', 'মৌ সাহা'],
  ['Swajita Bhunia', 'স্বজিতা ভুঁইয়া'],
  ['Arunima Mondal', 'অরুণিমা মণ্ডল'],
  ['Rupsa Mondal', 'রূপসা মণ্ডল'],
  ['Pracheta Sarkar', 'প্রচেতা সরকার'],
  ['Koyel Paul', 'কোয়েল পাল'],
  ['Ankita Sarkar', 'অঙ্কিতা সরকার'],
  /* 14.12.2026: 6 more from Dr. Sukanta Roy (via NRS). */
  ['Animesh Mahata', 'অনিমেষ মাহাতো'],
  ['Sourav Sarkar', 'সৌরভ সরকার'],
  ['Basudev Debnath', 'বাসুদেব দেবনাথ'],
  ['Arpan Chatterjee', 'অর্পণ চট্টোপাধ্যায়'],
  ['Devkumar Roy', 'দেবকুমার রায়'],
  ['Rahul Mondal', 'রাহুল মণ্ডল'],
  /* 14.12.2026 3:22 PM: "New working members" list (via NRS). Repeats (Ankita, Koyel, Mou, Rupsa, Rupam, Rahul) not added again. */
  ['Atmaja Sarkar', 'আত্মজা সরকার'],
  ['Kushal Sarkar', 'কুশল সরকার'],
  ['Ayush Gupta', 'আয়ুষ গুপ্ত'],
  ['Joydeep Raha', 'জয়দীপ রাহা'],
  ['Akash Ghorai', 'আকাশ ঘোড়ুই'],
  ['Ayan Rana', 'অয়ন রাণা'],
  ['Subha Biswas', 'শুভ বিশ্বাস'],
  ['Akash Majumdar', 'আকাশ মজুমদার'],
  ['Parthib Biswas', 'পার্থিব বিশ্বাস'],
  ['Akash Sau', 'আকাশ সাউ'],
  ['Puskar Mandal', 'পুষ্কর মণ্ডল'],
  ['Arit Chowdhury', 'অরিত চৌধুরী'],
  ['Sourav Barik', 'সৌরভ বারিক'],
  ['Joy Biswas', 'জয় বিশ্বাস'],
  ['Argha Roy', 'অর্ঘ্য রায়'],
  ['Ujjal Goshal', 'উজ্জ্বল ঘোষাল'],
  ['Sougata Patra', 'সৌগত পাত্র'],
  ['Akash Dey', 'আকাশ দে'],
];
/* Works hand in hand with the IT Sub-committee (online registration, ID cards, this website). */
export const IT: Person[] = [
  { ren: 'Chairman, IT Sub-committee', rbn: 'চেয়ারম্যান, আইটি উপ-সমিতি', nen: 'Dr. Debiprasad Nandi', nbn: 'ডাঃ দেবীপ্রসাদ নন্দী' },
  { ren: 'Convenor, IT Sub-committee', rbn: 'আহ্বায়ক, আইটি উপ-সমিতি', nen: 'Dr. Nirmalya Ranjan Sarkar', nbn: 'ডাঃ নির্মাল্য রঞ্জন সরকার' },
];

/* Live tracker. Read from the registration sheet and the ID-card sheet (Enrolments tab); updated by the IT team. */
export const COUNT = {
  asOf: '2026-12-14',
  registered: 329,   // delegate forms received
  verified: 164,     // payment seen in the bank account
  guests: 42,        // family / guests 10 years and above
  children: 15,     // below 10 years
  drivers: 4,
  sponsorReps: 0,   // people sent by sponsor companies (max 4 a company)
  invited: 893,     // vets on the e-mail invitation list
};

/* Crew = everyone who works on the day. Same team names as the /crew enrolment form. */
export const CREW: { en: string; bn: string; n: number }[] = [
  { en: 'Security team', bn: 'নিরাপত্তা দল', n: 0 },
  { en: 'Registration team', bn: 'রেজিস্ট্রেশন দল', n: 0 },
  { en: 'Children’s arena', bn: 'শিশুদের খেলার জায়গা', n: 0 },
  { en: 'Stall management', bn: 'স্টল ব্যবস্থাপনা', n: 0 },
  { en: 'Cleaning staff', bn: 'পরিষ্কারের কর্মী', n: 0 },
  { en: 'Cooking staff', bn: 'রান্নার কর্মী', n: 0 },
  { en: 'Serving staff', bn: 'খাবার পরিবেশন', n: 0 },
  { en: 'Decoration staff', bn: 'সাজসজ্জার কর্মী', n: 0 },
  { en: 'Light', bn: 'লাইট', n: 0 },
  { en: 'Sound', bn: 'সাউন্ড', n: 0 },
  { en: 'Stage management', bn: 'মঞ্চ ব্যবস্থাপনা', n: 0 },
  { en: 'Medical / first aid', bn: 'চিকিৎসা / প্রাথমিক চিকিৎসা', n: 0 },
  { en: 'Volunteers', bn: 'স্বেচ্ছাসেবক', n: 0 },
  { en: 'Others', bn: 'অন্যান্য', n: 0 },
];
