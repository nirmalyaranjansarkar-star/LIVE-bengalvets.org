/* bengalvets.org/reception — Reception & Registration Sub-committee. Hand-kept facts. */

export interface Person { ren: string; rbn: string; nen: string; nbn: string }

/* GB meeting 24.11.2026 + OC meeting 01.12.2026 (list posted in the EC group, 03.12.2026). */
export const CHAIRMAN: Person = { ren: 'Chairman', rbn: 'চেয়ারম্যান', nen: 'Dr. Goutam Prasad Sarkhel', nbn: 'ডাঃ গৌতম প্রসাদ সরখেল' };
export const CONVENOR: Person = { ren: 'Convenor', rbn: 'আহ্বায়ক', nen: 'Dr. Sukanta Roy', nbn: 'ডাঃ সুকান্ত রায়' };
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

/* Head count. Read from the registration sheet; updated by hand / by the IT team. */
export const COUNT = {
  asOf: '2026-12-05',
  registered: 17,   // forms received (delegates)
  verified: 0,      // payment seen in the bank account
  guests: 0,        // family / guests 10 years and above
  children: 0,      // below 10 years
  drivers: 0,
  invited: 893,     // vets on the e-mail invitation list
};
