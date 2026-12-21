import type { Member } from './accommodation-types';

/* bengalvets.org/accommodation — hand-kept facts. Hotels are in accommodation-hotels.ts (auto-made). */

export const CHECKED = '2026-12-04';
export const VENUE = { lat: 22.608609, lng: 88.387997 };

/* Accommodation & Transportation Sub-committee (OC meeting, 01.12.2026). Phones from the department officer list. */
export const COMMITTEE: Member[] = [
  { ren: 'Chairman', rbn: 'চেয়ারম্যান', nen: 'Dr. Kaushik Saha', nbn: 'ডাঃ কৌশিক সাহা', ph: '8777534188' },
  { ren: 'Co-Chairman', rbn: 'কো-চেয়ারম্যান', nen: 'Dr. Jayanta Biswas', nbn: 'ডাঃ জয়ন্ত বিশ্বাস', ph: '9433184759' },
  { ren: 'Co-Chairman', rbn: 'কো-চেয়ারম্যান', nen: 'Dr. Anirban Dutta', nbn: 'ডাঃ অনির্বাণ দত্ত', ph: '8145413554' },
  { ren: 'Convener', rbn: 'আহ্বায়ক', nen: 'Dr. Pulak Banerjee', nbn: 'ডাঃ পুলক ব্যানার্জী', ph: '7797554561' },
];

/* WBLDC "Subhokhon" guest house: contacts from booking.wbldc.in (05.12.2026); rates from Organizing Secretary 16.12.2026 */
export const WBLDC = {
  lat: 22.6091576, lng: 88.389325,
  map: 'https://www.google.com/maps/search/?api=1&query=22.6091576%2C88.389325',
  book: 'https://booking.wbldc.in/',
  list: 'https://booking.wbldc.in/uploads/accomodation_list.pdf',
  phones: [
    { en: 'Office', bn: 'অফিস', ph: '033 2985 0100', tel: '+913329850100' },
    { en: 'Mobile', bn: 'মোবাইল', ph: '98756 33154', tel: '+919875633154' },
    { en: 'Mobile', bn: 'মোবাইল', ph: '97750 09927', tel: '+919775009927' },
    { en: 'WBLDC toll-free', bn: 'WBLDC টোল-ফ্রি', ph: '1800 120 8243', tel: '18001208243' },
  ],
  mail: 'csbel@wbldc.in',
  google: [4.3, 803] as [number, number],
};

/* Farmers' Hostel, WBUAFS Belgachia campus (Google Maps). Beds and rates will come from the sub-committee. */
export const FARMERS = {
  lat: 22.6074345, lng: 88.388165,
  map: 'https://www.google.com/maps/search/?api=1&query=22.6074345%2C88.388165',
  google: [4.2, 45] as [number, number],
};

/* ICAR-IVRI Eastern Regional Station guest house, Belgachia: booking e-mail from the Accommodation SC (Dr. Anirban Dutta, 19.12.2026) */
export const IVRI = {
  mail: 'bag658@gmail.com',
  map: 'https://www.google.com/maps/search/?api=1&query=ICAR-IVRI+Eastern+Regional+Station+Belgachia+Kolkata',
};
