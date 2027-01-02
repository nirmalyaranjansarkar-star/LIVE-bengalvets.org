/* bengalvets.org/reception — Reception & Registration Sub-committee. Hand-kept facts. */

export interface Person { ren: string; rbn: string; nen: string; nbn: string; ph?: string }

/* GB meeting 24.11.2026 + OC meeting 01.12.2026 (list posted in the EC group, 03.12.2026). */
export const CHAIRMAN: Person = { ren: 'Chairman', rbn: 'চেয়ারম্যান', nen: 'Dr. Goutam Prasad Sarkhel', nbn: 'ডাঃ গৌতম প্রসাদ সরখেল', ph: '9433381169' };
export const CONVENOR: Person = { ren: 'Convenor', rbn: 'আহ্বায়ক', nen: 'Dr. Sukanta Roy', nbn: 'ডাঃ সুকান্ত রায়', ph: '7439430837' };
/* Organizing Committee list of 31.12.2026 ("Organizing Committee - 54 Reunion.pdf"). It replaces the 03.12 and 13-14.12 lists. */
export const COCHAIRS: [string, string][] = [
  ['Dr. Uday Bhanu Ganguly', 'ডাঃ উদয় ভানু গাঙ্গুলী'],
  ['Dr. Uday Shankar Das', 'ডাঃ উদয় শঙ্কর দাস'],
  ['Dr. Rupam Barua', 'ডাঃ রূপম বড়ুয়া'],
  ['Dr. Pushpendu Paja', 'ডাঃ পুষ্পেন্দু পাজা'],
];
export const MEMBERS: [string, string][] = [
  ['Dr. Prabhakar Biswas', 'ডাঃ প্রভাকর বিশ্বাস'],
  ['Dr. Kunal Batabyal', 'ডাঃ কুণাল বটব্যাল'],
  ['Dr. Gopal Patra', 'ডাঃ গোপাল পাত্র'],
  ['Dr. Sumon Barui', 'ডাঃ সুমন বারুই'],
  ['Dr. Dhanyesh Mondal', 'ডাঃ ধন্যেশ মণ্ডল'],
  ['Dr. Pallab Mondal', 'ডাঃ পল্লব মণ্ডল'],
  ['Dr. Chinmoy Mistry', 'ডাঃ চিন্ময় মিস্ত্রী'],
  ['Dr. Prantik Roy', 'ডাঃ প্রান্তিক রায়'],
  ['Dr. Sabuj Roy', 'ডাঃ সবুজ রায়'],
  ['Dr. Subhendu Saha', 'ডাঃ শুভেন্দু সাহা'],
  ['Dr. Neha Biswas', 'ডাঃ নেহা বিশ্বাস'],
  ['Dr. Prosen Biswas', 'ডাঃ প্রসেন বিশ্বাস'],
  ['Dr. Tamal Bar', 'ডাঃ তমাল বর'],
  ['Dr. Jotirmoy Mondal', 'ডাঃ জ্যোতির্ময় মণ্ডল'],
  ['Dr. Papiya Shingha Barman', 'ডাঃ পাপিয়া সিংহ বর্মন'],
  ['Dr. Aparna Banerjee', 'ডাঃ অপর্ণা ব্যানার্জী'],
  ['Dr. Madhurima Sarkar', 'ডাঃ মধুরিমা সরকার'],
];
export const STUDENTS: [string, string][] = [
  ['Tridib Ranjan Roy', 'ত্রিদিব রঞ্জন রায়'],
  ['Swajita Bhunia', 'স্বজিতা ভুঁইয়া'],
  ['Sukanta Mondal', 'সুকান্ত মণ্ডল'],
  ['Nayan Mondal', 'নয়ন মণ্ডল'],
  ['Amitangshu Bhanja', 'অমিতাংশু ভঞ্জ'],
  ['Ayush Gupta', 'আয়ুষ গুপ্ত'],
  ['Soumyaranjan Mishra', 'সৌম্যরঞ্জন মিশ্র'],
  ['Rupam Dutta', 'রূপম দত্ত'],
  ['Arunima Mondal', 'অরুণিমা মণ্ডল'],
  ['Atmaja Sarkar', 'আত্মজা সরকার'],
  ['Kushal Sarkar', 'কুশল সরকার'],
  ['Joydeep Raha', 'জয়দীপ রাহা'],
  ['Akash Ghorai', 'আকাশ ঘোড়ুই'],
  ['Akash Dey', 'আকাশ দে'],
  ['Akash Majumdar', 'আকাশ মজুমদার'],
  ['Akash Sau', 'আকাশ সাউ'],
  ['Subha Biswas', 'শুভ বিশ্বাস'],
  ['Parthib Biswas', 'পার্থিব বিশ্বাস'],
  ['Puskar Mandal', 'পুষ্কর মণ্ডল'],
  ['Arit Chowdhury', 'অরিত চৌধুরী'],
  ['Sourav Barik', 'সৌরভ বারিক'],
  ['Joy Biswas', 'জয় বিশ্বাস'],
  ['Argha Roy', 'অর্ঘ্য রায়'],
  ['Ujjal Goshal', 'উজ্জ্বল ঘোষাল'],
  ['Sougata Patra', 'সৌগত পাত্র'],
];
/* Works hand in hand with the IT Sub-committee (online registration, ID cards, this website). */
export const IT: Person[] = [
  { ren: 'Chairman, IT Sub-committee', rbn: 'চেয়ারম্যান, আইটি উপ-সমিতি', nen: 'Dr. Debiprasad Nandi', nbn: 'ডাঃ দেবীপ্রসাদ নন্দী' },
  { ren: 'Convenor, IT Sub-committee', rbn: 'আহ্বায়ক, আইটি উপ-সমিতি', nen: 'Dr. Nirmalya Ranjan Sarkar', nbn: 'ডাঃ নির্মাল্য রঞ্জন সরকার' },
];

/* Live tracker. Read from the registration sheet and the ID-card sheet (Enrolments tab); updated by the IT team. */
export const COUNT = {
  asOf: '2027-01-02',
  registered: 1061,   // delegate forms received
  verified: 989,     // payment seen in the bank account
  guests: 134,        // family / guests 10 years and above
  children: 38,     // below 10 years
  drivers: 10,
  sponsorReps: 9,   // people sent by sponsor companies (max 4 a company)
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
