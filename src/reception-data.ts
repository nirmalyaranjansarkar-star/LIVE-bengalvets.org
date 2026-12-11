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
export const STUDENTS: [string, string][] = [
  ['Mou Saha', 'মৌ সাহা'],
  ['Rupsa Mandal', 'রূপসা মণ্ডল'],
  ['Pracheta Sarkar', 'প্রচেতা সরকার'],
  ['Koyel Paul', 'কোয়েল পাল'],
  ['Ankita Sarkar', 'অঙ্কিতা সরকার'],
  ['Swajita Bhunia', 'স্বজিতা ভুঁইয়া'],
];
/* Works hand in hand with the IT Sub-committee (online registration, ID cards, this website). */
export const IT: Person[] = [
  { ren: 'Chairman, IT Sub-committee', rbn: 'চেয়ারম্যান, আইটি উপ-সমিতি', nen: 'Dr. Debiprasad Nandi', nbn: 'ডাঃ দেবীপ্রসাদ নন্দী' },
  { ren: 'Convenor, IT Sub-committee', rbn: 'আহ্বায়ক, আইটি উপ-সমিতি', nen: 'Dr. Nirmalya Ranjan Sarkar', nbn: 'ডাঃ নির্মাল্য রঞ্জন সরকার' },
];

/* Live tracker. Read from the registration sheet and the ID-card sheet (Enrolments tab); updated by the IT team. */
export const COUNT = {
  asOf: '2026-12-11',
  registered: 160,   // delegate forms received
  verified: 101,     // payment seen in the bank account
  guests: 20,        // family / guests 10 years and above
  children: 5,      // below 10 years
  drivers: 3,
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
