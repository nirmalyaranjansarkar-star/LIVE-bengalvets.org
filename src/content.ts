import { campusMore } from './campus-data';
import { batchPhotos, batchSrc } from './memories-data';
import { logoFiles } from './logo-files';
// ─────────────────────────────────────────────────────────────
// ALL website text lives here. Change a value, commit on GitHub,
// Cloudflare re-publishes the site in about one minute.
// ─────────────────────────────────────────────────────────────

export const site = {
  url: 'https://bengalvets.org',
  edition: '54th',
  title: 'The 54th Reunion of Past & Present Students',
  institutions:
    'Bengal Veterinary College (C.U.) & Faculty of Veterinary & Animal Sciences (BCKV & WBUAFS)',
  tagline: 'দশই জানুয়ারি — ফিরে আয়, বেলগাছিয়া তোকে চায়।',
  dateLabel: 'Sunday · 10th January, 2027',
  dateLong: 'Sunday, 10th January 2027',
  dateShort: '10.01.2027',
  eventStartISO: '2027-01-10T09:00:00+05:30',
  eventEndISO: '2027-01-10T23:59:59+05:30',

  // Venue
  venueName: 'WBUAFS Main Campus, Belgachia',
  venueLine: 'The historic Bengal Veterinary College campus (est. 1893)',
  address: '37 & 68, Kshudiram Bose Sarani, Belgachia, Kolkata – 700 037, West Bengal, India',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=West+Bengal+University+of+Animal+and+Fishery+Sciences+Belgachia+Kolkata',

  // Legal owner — exactly as on the reunion bank account
  legalName: 'M/S Veterinary Re Union',
  legalAddress: '37, Kshudiram Bose Sarani, Belgachia Road, Kolkata – 700 037, West Bengal, India',

  email: 'contact@bengalvets.org',
  grievanceEmail: 'grievances@bengalvets.org',
  registrationEmail: 'registration@bengalvets.org',
  sponsorshipEmail: 'sponsorship@bengalvets.org',
  contactName: 'Dr. Sourav Chandra',
  contactRole: 'Office Secretary',
  contactPhone: '9433330888',
  grievanceName: 'Dr. Pradip Pati',
  grievanceRole: 'Organizing Secretary',

  policiesUpdated: '27 November 2026',

  // Paste the Google Form / Easebuzz link here when ready. Empty = "opens shortly" pop-up.
  registrationUrl: '',
  // Paste audio links (mp3) here when the songs are ready. Empty = "Releasing soon".
  themeSongUrl: '/audio/fire-aay-belgachia-54th-reunion-theme.mp3',
};

export const logos = [
  { src: logoFiles.wbuafs.lg, sm: logoFiles.wbuafs.sm, srcSet: logoFiles.wbuafs.srcSet, alt: 'West Bengal University of Animal & Fishery Sciences logo', name: 'Faculty of Veterinary & Animal Sciences, W.B.U.A.F.S.', year: '1995' },
  { src: logoFiles.bvc.lg, sm: logoFiles.bvc.sm, srcSet: logoFiles.bvc.srcSet, alt: 'Bengal Veterinary College logo', name: 'Bengal Veterinary College, C.U.', year: '1893' },
  { src: logoFiles.bckv.lg, sm: logoFiles.bckv.sm, srcSet: logoFiles.bckv.srcSet, alt: 'Bidhan Chandra Krishi Viswavidyalaya logo', name: 'Faculty of Veterinary & Animal Sciences, B.C.K.V.', year: '1974' },
];

export const fees = [
  { label: 'Undergraduate Student', bn: 'স্নাতক ছাত্রছাত্রী', amount: 200 },
  { label: 'Postgraduate Student', bn: 'স্নাতকোত্তর ছাত্রছাত্রী', amount: 500 },
  { label: 'Retired', bn: 'অবসরপ্রাপ্ত', amount: 1000 },
  { label: 'In-service', bn: 'কর্মরত', amount: 1500 },
];

// Decided at the Organizing Committee meeting of 01.12.2026.
// amount 0 = free.
export const addOnFees = [
  { label: 'Family member / guest (10 years and above)', bn: 'পরিবারের সদস্য / অতিথি (১০ বছর ও তার বেশি)', amount: 500 },
  { label: 'Child below 10 years', bn: '১০ বছরের কম বয়সী শিশু', amount: 0 },
  { label: 'Driver', bn: 'ড্রাইভার', amount: 300 },
];

// Organizing Committee as in the list of 31.12.2026 ("Organizing Committee - 54 Reunion.pdf").
// span: lead = big dark card, wide = half row, small = quarter row, list = half row with names in two columns.
export const officeBearers: { role: string; bn: string; names: string[]; span: 'lead' | 'wide' | 'small' | 'list'; note?: string }[] = [
  { role: 'President', bn: 'সভাপতি', span: 'lead', names: ['Dr. Manoranjan Roy'] },
  { role: 'Organizing Secretary', bn: 'সাংগঠনিক সম্পাদক', span: 'wide', names: ['Dr. Pradip Pati'] },
  { role: 'Treasurer', bn: 'কোষাধ্যক্ষ', span: 'small', names: ['Dr. Tapas Gupta'] },
  { role: 'Office Secretary', bn: 'দপ্তর সম্পাদক', span: 'small', names: ['Dr. Sourav Chandra'], note: '9433330888' },
  { role: 'Vice-Presidents', bn: 'সহ-সভাপতি', span: 'list', names: ['Dr. Kalyan Chakraborty', 'Dr. Dipankar Chatterjee', 'Dr. Tarun Saha Roy', 'Dr. Jyotirmoy Chanda', 'Dr. Shantidev Bishayi'] },
  { role: 'Joint Secretaries', bn: 'যুগ্ম সম্পাদক', span: 'list', names: ['Dr. Santanu Chowdhury', 'Dr. Angshuman Rakshit', 'Dr. Nilratan Koley', 'Dr. Partha Sarathi Nag', 'Dr. Satyajit Roy'] },
];

// convenorLabel 'joint' = Joint Convenors. Members in the order of the list.
export const subCommittees: { name: string; bn: string; chairman: string[]; cochairs: string[]; convenor: string[]; convenorLabel?: 'joint'; members: string[] }[] = [
  {
    name: 'Reception', bn: 'অভ্যর্থনা',
    chairman: ['Dr. Goutam Prasad Sarkhel'],
    cochairs: ['Dr. Uday Bhanu Ganguly', 'Dr. Uday Shankar Das', 'Dr. Rupam Barua', 'Dr. Pushpendu Paja'],
    convenor: ['Dr. Sukanta Roy'],
    members: ['Dr. Prabhakar Biswas', 'Dr. Kunal Batabyal', 'Dr. Gopal Patra', 'Dr. Sumon Barui', 'Dr. Dhanyesh Mondal', 'Dr. Pallab Mondal', 'Dr. Chinmoy Mistry', 'Dr. Prantik Roy', 'Dr. Sabuj Roy', 'Dr. Subhendu Saha', 'Dr. Neha Biswas', 'Dr. Prosen Biswas', 'Dr. Tamal Bar', 'Dr. Jotirmoy Mondal', 'Dr. Papiya Shingha Barman', 'Dr. Aparna Banerjee', 'Dr. Madhurima Sarkar', 'Tridib Ranjan Roy', 'Swajita Bhunia', 'Sukanta Mondal', 'Nayan Mondal', 'Amitangshu Bhanja', 'Ayush Gupta', 'Soumyaranjan Mishra', 'Rupam Dutta', 'Arunima Mondal', 'Atmaja Sarkar', 'Kushal Sarkar', 'Joydeep Raha', 'Akash Ghorai', 'Akash Dey', 'Akash Majumdar', 'Akash Sau', 'Subha Biswas', 'Parthib Biswas', 'Puskar Mandal', 'Arit Chowdhury', 'Sourav Barik', 'Joy Biswas', 'Argha Roy', 'Ujjal Goshal', 'Sougata Patra'],
  },
  {
    name: 'Management', bn: 'ব্যবস্থাপনা',
    chairman: ['Dr. Prasant Bhagat'],
    cochairs: ['Dr. Arnab Das'],
    convenor: ['Dr. Raj Kumar Banerjee'],
    members: ['Dr. Partha Biswas', 'Dr. Dipak Kumar Mondal', 'Dr. Surajit Das', 'Dr. Aparna Banerjee', 'Dr. Parameswari Mondal', 'Dr. Ritesh Biswas', 'Dr. Subhamoy Ghosh', 'Parimal Biswas', 'Subhamay Mahata', 'Rupam Bala', 'Dibyendu Biswas', 'Abhinaba Singh'],
  },
  {
    name: 'Pandal & Decoration', bn: 'প্যান্ডেল ও সজ্জা',
    chairman: ['Dr. Sandip Chowdhury'],
    cochairs: ['Dr. Santanu Bera'],
    convenor: ['Dr. Sankar Dutta'],
    members: ['Dr. Nabadwip Kr. Sarkar', 'Dr. Jyotirmoy Adhikari', 'Dr. Mousam Das', 'Dr. Shantanu Dutta', 'Dr. Parimal Biswas', 'Dr. Piu Paul', 'Dr. Susmita Paul', 'Dr. Chandana Sarkar', 'Dr. Prasanjit Yadav', 'Dr. Suvendu Saha', 'Sudip Bera', 'Rahul Mondal'],
  },
  {
    name: 'Refreshment', bn: 'জলযোগ',
    chairman: ['Dr. Kartick Chandra Roy'],
    cochairs: ['Dr. Liton Biswas', 'Dr. Surya Sankar Jana'],
    convenor: ['Dr. Sribas Biswas'],
    members: ['Dr. Debharga Mandal', 'Dr. Santanu Dutta', 'Dr. Abadhut Dey', 'Dr. Nitish Modak', 'Dr. Satinath Mandal', 'Dr. Mrinmoy Saha', 'Dr. Shivam Biswas', 'Dr. Soumyadip Mallik', 'Dr. Swapnendu Mondal', 'Dr. Krishnendu Mondal', 'Dr. Topobrata Saha', 'Dr. Bireshwar Purkait', 'Dr. Kaushik Saha', 'Dr. Alokesh Sarkar', 'Debjit Mondal', 'Dibyendu Biswas', 'Koushik Patra', 'Sourav Sarkar'],
  },
  {
    name: 'Accommodation & Transportation', bn: 'থাকা ও যাতায়াত',
    chairman: ['Dr. Kaushik Saha'],
    cochairs: ['Dr. Anirban Dutta', 'Dr. Jayanta Biswas'],
    convenor: ['Dr. Pulak Banerjee'],
    members: ['Dr. Debharga Mandal', 'Dr. Santanu Dutta', 'Dr. Abadhut Dey', 'Dr. Nitish Modak', 'Dr. Satinath Mandal', 'Dr. Mrinmoy Saha'],
  },
  {
    name: 'Scientific', bn: 'বিজ্ঞান',
    chairman: ['Dr. Tapan Kr. Mondal'],
    cochairs: ['Dr. Samit Kr. Nandy', 'Dr. Siddhartha Narayan Joardar'],
    convenor: ['Dr. Srinibas Das'],
    members: ['Dr. Shivaji Bhattacharya', 'Dr. Promode Ranjan Nandy', 'Dr. Indrajit Kar', 'Dr. Ayan Mukherjee', 'Dr. Sumit Chowdhury', 'Dr. Dipak Dey', 'Dr. Saradindu Sil', 'Dr. Debraj Nandy', 'Dr. Tapas Sarkar', 'Dr. Abhra Kanti Roy', 'Dr. Mrityunjoy Mondal', 'Dr. Proloy Mondal', 'Dr. Souvik Mondal', 'Tuhin Subhra Das', 'Sumon Pal', 'Tamal Bar', 'Raktim Satpathi', 'Subhajit Halder', 'Aishashree Giri'],
  },
  {
    name: 'Souvenir', bn: 'স্মরণিকা',
    chairman: ['Dr. Guru Prasad Mondal'],
    cochairs: ['Dr. Sukanta Biswas', 'Dr. Mrityunjoy Mondal'],
    convenor: ['Dr. Sumit Kr. Jana'],
    members: ['Dr. Sudipta Das', 'Dr. Atanu Saha', 'Dr. Prabir Karmakar', 'Dr. Atin Biswas', 'Dr. Amar Kumar Pal', 'Dr. Soumya Samanta', 'Dr. Boora Karthikeya', 'Dr. Mujtaba Purkait', 'Dr. Sayan Modak', 'Dr. Debjit Bera', 'Anindya Biswas', 'Basudeb Debnath'],
  },
  {
    name: 'Finance', bn: 'অর্থ',
    chairman: ['Dr. Prabir Chandra Pradhan'],
    cochairs: ['Dr. Banibrata Maity', 'Dr. Uddhab Sarkar', 'Dr. Avijit Dutta', 'Dr. Bapon Arosh'],
    convenor: ['Dr. Chandi Charan Samanta', 'Dr. Amit Sarkar'], convenorLabel: 'joint',
    members: ['Dr. Manik Pakhira', 'Dr. Mihir Bhadra', 'Dr. Manas Kundu', 'Dr. Mrinal Kanti Dey', 'Dr. Debasish Saha', 'Dr. Sanjoy Goswami', 'Dr. Arnab Paul', 'Dr. Sourav Mondal', 'Dr. Priyanka Biswas', 'Dr. Chandan Saha', 'Soumyajit Chatterjee'],
  },
  {
    name: 'Cultural', bn: 'সাংস্কৃতিক',
    chairman: ['Dr. (Mrs.) Swapna Rooj'],
    cochairs: ['Dr. Suvendu Biswas', 'Dr. Sanjoy Dutta'],
    convenor: ['Dr. Molina Sarkar'],
    members: ['Dr. Monoroma Saha', 'Dr. Sudip Sahoo', 'Dr. Chowdhury Sahanawaz Alam', 'Dr. Rahuldeb Mukherjee', 'Dr. Sanjoy Shil', 'Akriti Sharma', 'Tamal Bar', 'Dipankar Mondal', 'Subhajit Saha', 'Arpan Chatterjee', 'Deblina Sarkar', 'Bratideepa Sarkar', 'Ayan Rana', 'Pracheta Sarkar'],
  },
  {
    name: 'Publicity', bn: 'প্রচার',
    chairman: ['Dr. Sritanu Maity'],
    cochairs: [],
    convenor: ['Dr. Nilratan Mondal'],
    members: ['Sagar Das', 'Debkumar Roy', 'Sagnik Mondal'],
  },
  {
    name: 'Sports', bn: 'ক্রীড়া',
    chairman: ['Dr. Amal Chattaraj'],
    cochairs: ['Dr. Sitangsu Karan', 'Dr. Subrata Bhattacharya', 'Dr. Subir Bhattacherjee', 'Dr. Sanjay Saha', 'Dr. Haradhan Bardhan', 'Dr. Shyamal Manna', 'Dr. Tuhin Adhikary', 'Dr. Annapurna Singha', 'Dr. Utpal Das'],
    convenor: ['Dr. Soumitra Pandit'],
    members: ['Dr. Biswa Saha', 'Dr. Rabin Karmakar', 'Dr. Rudradeb Mukherjee', 'Dr. Suvankar Mondal', 'Dr. Pradip Sarker', 'Dr. Bikash Putatunda', 'Dr. Bijon Mondal', 'Dr. Ashis Jana', 'Dr. Madan Mohan Mohari', 'Dr. Chanchal De', 'Souvik Sarkar', 'Animesh Mahato', 'Asema Khatun', 'Nongkit Lepcha'],
  },
  {
    name: "Past & Present Students' Meet", bn: 'প্রাক্তন ও বর্তমান ছাত্রছাত্রী মিলন',
    chairman: ['Dr. Gouri Shankar Hatui'],
    cochairs: [],
    convenor: ['Dr. Indranil Bera'],
    members: ['Dr. Subhasis Neogy', 'Dr. Samir Patra', 'Dr. Chayan Bhattacharya', 'Dr. Malay Mitra', 'Dr. Keshab Chattopadhyay', 'Dr. Utpal Singha', 'Dr. Manoj Sarkar', 'Sanjay Shil', 'Sudip Bera', 'Ayan Dutta'],
  },
  {
    name: 'Lady Vet Welfare', bn: 'মহিলা পশুচিকিৎসক কল্যাণ',
    chairman: ['Dr. Chandana Bhattacharya'],
    cochairs: ['Dr. Aparna Ganguly', 'Dr. Ratna Das', 'Dr. Reba Gupta'],
    convenor: ['Dr. Soma Das Saha'],
    members: ['Dr. Aditi Patra', 'Dr. Mohuya Dey', 'Dr. Moumita Biswas', 'Dr. Jomawati Jaiswal', 'Dr. Mandira Choudhury', 'Dr. Munmun Mandal', 'Dr. Nabanita Dutta Datta', 'Dr. Tista Mondal Mondal', 'Debosmita Biswas', 'Pritha Maitra', 'Soumyanrtra Basak', 'Mou Saha', 'Rupsa Mondal', 'Koyel Paul', 'Ankita Sarkar'],
  },
  {
    name: 'Information Technology', bn: 'তথ্যপ্রযুক্তি',
    chairman: ['Dr. Debiprasad Nandi'],
    cochairs: [],
    convenor: ['Dr. Nirmalya Ranjan Sarkar'],
    members: [],
  },
];

// Leave empty until the schedule is fixed. Each item: { time: '08:00 AM', title: 'Registration of delegates' }
export const programme: { time: string; title: string }[] = [];

export const lastReunion = {
  title: 'The 53rd Reunion',
  date: '10th & 11th January, 2026',
  symposium: 'National Symposium on “Reinforcing Biosecurity: Paving the way for a safer One Health Environment”',
  highlightsBn: ['প্রতিনিধি নথিভুক্তি', 'পুনর্মিলন পতাকা উত্তোলন', 'স্মরণিকা প্রকাশ', 'জাতীয় আলোচনাসভা', 'খেলাধুলা ও প্রতিযোগিতা', 'বর্তমান ও প্রাক্তন ছাত্রছাত্রীদের মিলন', 'সাংস্কৃতিক অনুষ্ঠান'],
  highlights: [
    'Registration of delegates', 'Hoisting of the Reunion Flag', 'Release of the Souvenir', 'National Symposium',
    'Sports & competitions', 'Meeting of Past & Present Students', 'Cultural programmes',
  ],
};

// Photo gallery (files in public/img). First 12 show at once; the rest after "Show all". Add more: { src, sm, alt, caption }
export const gallery = [
  // Batch photos sent by alumni (see src/memories-data.ts). Newest first, so they lead the gallery.
  ...batchPhotos.map((p) => ({ src: batchSrc(p, 1200), sm: batchSrc(p, 480), alt: p.en, caption: p.creditEn ? `${p.en} · ${p.creditEn}` : p.en })),
  // Belgachia lit up for the 54th Reunion, photos by Dr. Sourav Chandra (02.01.2027)
  { src: '/img/r54g-gate-54th-banner.webp', sm: '/img/r54g-gate-54th-banner-sm.webp', alt: 'Belgachia gate with the 54th Reunion banner', caption: 'The gate with the 54th Reunion banner · photo: Dr. Sourav Chandra' },
  { src: '/img/r54g-campus-lights-corner-1.webp', sm: '/img/r54g-campus-lights-corner-1-sm.webp', alt: 'Bengal Veterinary College building lit up for the 54th Reunion', caption: 'The old building lit up for the 54th Reunion · photo: Dr. Sourav Chandra' },
  { src: '/img/r54g-campus-lights-front.webp', sm: '/img/r54g-campus-lights-front-sm.webp', alt: 'Front of the college building with lights', caption: 'Lights on the college front · photo: Dr. Sourav Chandra' },
  { src: '/img/r54g-main-gate-night.webp', sm: '/img/r54g-main-gate-night-sm.webp', alt: 'Main gate at night with the 54th Reunion banner', caption: 'Main gate at night, January 2027 · photo: Dr. Sourav Chandra' },
  { src: '/img/reunion53-gate.webp', sm: '/img/reunion53-gate-sm.webp', alt: 'Welcome gate of the 53rd Reunion', caption: 'Welcome gate · 53rd Reunion, January 2026' },
  { src: '/img/r53-bvc-lit.webp', sm: '/img/r53-bvc-lit-sm.webp', alt: 'Bengal Veterinary College heritage building lit up at night', caption: 'The heritage building lit up · 53rd Reunion' },
  { src: '/img/r53-lamp.webp', sm: '/img/r53-lamp-sm.webp', alt: 'Lighting of the inaugural lamp at the 53rd Reunion', caption: 'Lighting of the inaugural lamp' },
  { src: '/img/r53-flag-hoisting.webp', sm: '/img/r53-flag-hoisting-sm.webp', alt: 'Hoisting of the Reunion Flag', caption: 'Hoisting of the Reunion Flag' },
  { src: '/img/r53-students.webp', sm: '/img/r53-students-sm.webp', alt: 'Present students at the 53rd Reunion', caption: 'Present students at the Reunion' },
  { src: '/img/r53-procession.webp', sm: '/img/r53-procession-sm.webp', alt: 'Delegates walking through the campus', caption: 'Delegates walk through the campus' },
  { src: '/img/r53-stage-speech.webp', sm: '/img/r53-stage-speech-sm.webp', alt: 'Address on the main stage', caption: 'On the main stage' },
  { src: '/img/r53-cultural.webp', sm: '/img/r53-cultural-sm.webp', alt: 'Cultural programme on stage', caption: 'Cultural programme' },
  { src: '/img/r53-felicitation.webp', sm: '/img/r53-felicitation-sm.webp', alt: 'Felicitation on stage', caption: 'Felicitation' },
  { src: '/img/r53-group-bvc.webp', sm: '/img/r53-group-bvc-sm.webp', alt: 'Delegates in front of the heritage building', caption: 'Old friends, old building' },
  { src: '/img/r53-flag-group.webp', sm: '/img/r53-flag-group-sm.webp', alt: 'Delegates at the flag hoisting', caption: 'At the flag hoisting' },
  { src: '/img/r53-sports.webp', sm: '/img/r53-sports-sm.webp', alt: 'Sports events on the campus ground', caption: 'Sports on the campus ground' },
  { src: '/img/r53-games.webp', sm: '/img/r53-games-sm.webp', alt: 'Fun games for delegates and families', caption: 'Games for delegates and families' },
  { src: '/img/r53-stalls-5.webp', sm: '/img/r53-stalls-5-sm.webp', alt: 'Stalls of partners and sponsors', caption: 'Partner and sponsor stalls' },
  { src: '/img/reunion53-stalls.webp', sm: '/img/reunion53-stalls-sm.webp', alt: 'Delegates visiting stalls', caption: 'Delegates at the stalls' },
  { src: '/img/r53-stalls-2.webp', sm: '/img/r53-stalls-2-sm.webp', alt: 'Partner stalls on the ground', caption: 'Partner stalls' },
  { src: '/img/r53-stalls-3.webp', sm: '/img/r53-stalls-3-sm.webp', alt: 'Row of partner stalls', caption: 'Partner stalls' },
  { src: '/img/r53-stalls-4.webp', sm: '/img/r53-stalls-4-sm.webp', alt: 'Stall area with food counter', caption: 'Stalls and food counter' },
  { src: '/img/r53-welcome.webp', sm: '/img/r53-welcome-sm.webp', alt: 'Welcome path for delegates', caption: 'Welcome to all delegates' },
  { src: '/img/r53-pathway.webp', sm: '/img/r53-pathway-sm.webp', alt: 'Lit pathway inside the campus in the evening', caption: 'Campus pathway in the evening' },
  { src: '/img/r53-banner-night.webp', sm: '/img/r53-banner-night-sm.webp', alt: 'Reunion banner at the gate at night', caption: 'The gate at night' },
  { src: '/img/r53-gate-night.webp', sm: '/img/r53-gate-night-sm.webp', alt: 'Campus gate at night during the Reunion', caption: 'Evening at the gate' },
  { src: '/img/r53-souvenir.webp', sm: '/img/r53-souvenir-sm.webp', alt: 'Cover of the 53rd Reunion souvenir', caption: 'Souvenir of the 53rd Reunion' },
  { src: '/img/bvc-heritage-1893.webp', sm: '/img/bvc-heritage-1893-sm.webp', alt: 'Heritage building of Bengal Veterinary College, A.D. 1893', caption: 'Bengal Veterinary College · A.D. 1893' },
  { src: '/img/campus-1.webp', sm: '/img/campus-1-sm.webp', alt: 'WBUAFS campus building', caption: 'WBUAFS campus' },
  { src: '/img/campus-3.webp', sm: '/img/campus-3-sm.webp', alt: 'WBUAFS campus building front', caption: 'WBUAFS campus' },
  // Campus photos sent by NRS on 09.12.2026 (see src/campus-data.ts). They load only after "Show all".
  ...campusMore.map((p) => ({ src: `/img/campus/${p.slug}-${p.ws[p.ws.length - 1]}.webp`, sm: `/img/campus/${p.slug}-480.webp`, alt: p.en, caption: p.en })),
];

// Hero background slideshow. Slides 2-5: Belgachia gate and college lit up for the 54th Reunion, photos by Dr. Sourav Chandra (02.01.2027).
// sm = small copy for phones. Max 6 slides (the CSS timing is set for 6).
export const heroSlides = [
  { src: '/img/hero-1.webp', sm: '/img/hero-1-sm.webp', pos: 'object-center' },
  { src: '/img/r54-gate-banner.webp', sm: '/img/r54-gate-banner-sm.webp', pos: 'object-center' },
  { src: '/img/r54-bvc-lit-corner.webp', sm: '/img/r54-bvc-lit-corner-sm.webp', pos: 'object-center' },
  { src: '/img/r54-gate-night.webp', sm: '/img/r54-gate-night-sm.webp', pos: 'object-center' },
  { src: '/img/r54-bvc-lit-front.webp', sm: '/img/r54-bvc-lit-front-sm.webp', pos: 'object-center' },
  { src: '/img/hero-4.webp', sm: '/img/hero-4-sm.webp', pos: 'object-center' },
];

// Video right below the hero. id = the part after watch?v= on YouTube. Poster: public/img/theme-video-*.
export const themeVideo = { id: 'DzjMjgzAJZI', title: 'ফিরে আয় বেলগাছিয়া · 54th Reunion theme song video', length: '6:37' };

// YouTube videos. Add more: { id: 'VIDEO_ID', title: '...', thumb: '' }  (id = the part after /live/ or watch?v=)
// If thumb is empty, a plain play card is shown (thumbnail images must be saved in public/img for privacy).
export const videos: { id: string; title: string; thumb: string; embed: boolean; href?: string }[] = [
  // FEATURED (shown first, large)
  { id: 'dIcpn0VdZSQ', title: 'Golden Jubilee Veterinary Reunion 2023', thumb: '/img/video-dIcpn0VdZSQ.webp', embed: true },
  { id: '5gCPnP0XGUs', title: '53rd Reunion of Bengal Veterinary College | CU | BCKV & WBUAFS | LIVE', thumb: '/img/video-5gCPnP0XGUs.webp', embed: true },
  { id: 'HGW7mbUplaw', title: 'A Frame-Worthy Reunion', thumb: '/img/video-HGW7mbUplaw.webp', embed: true },
  { id: 'PhukV8OgW-0', title: 'Golden Jubilee Celebration at Bengal Veterinary College, Belgachia · 130th Foundation Day 2023', thumb: '/img/video-PhukV8OgW-0.webp', embed: true },
  // embed: false = the owner has switched off embedding, so the card opens YouTube in a new tab
  { id: 'tPwMuZ3BPlk', title: 'Reunion of Past & Present Students — Live', thumb: '/img/video-tPwMuZ3BPlk.webp', embed: false },
  { id: 'J4WINlAUFNk', title: 'Golden Jubilee Reunion | Glorious Journey — Live', thumb: '/img/video-J4WINlAUFNk.webp', embed: false },
  // href = any other link (e.g. Facebook). The card opens it in a new tab.
  { id: 'fb-reel-1', title: 'Reunion reel on Facebook', thumb: '/img/r53-bvc-lit-sm.webp', embed: false, href: 'https://www.facebook.com/share/r/1ACpzomjnx/' },
];

export const sponsorTiers = [
  { name: 'Souvenir advertisement', bn: 'স্মরণিকায় বিজ্ঞাপন', text: 'Quarter page ₹2,000 · Half page ₹5,000 · Full page ₹10,000 · Special page ₹15,000. Covers negotiable.', textBn: 'কোয়ার্টার পেজ ₹২,০০০ · হাফ পেজ ₹৫,০০০ · ফুল পেজ ₹১০,০০০ · স্পেশাল পেজ ₹১৫,০০০। কভার আলোচনাসাপেক্ষ।' },
  { name: 'Exhibition stall', bn: 'প্রদর্শনী স্টল', text: '₹50,000 for an 8 × 10 ft stall at the venue. Meet delegates face to face, all day.', textBn: 'অনুষ্ঠানস্থলে ৮ × ১০ ফুট স্টল ₹৫০,০০০। সারাদিন প্রতিনিধিদের সঙ্গে সরাসরি দেখা।' },
  { name: 'Banner, meals, gifts & online', bn: 'ব্যানার, খাবার, উপহার ও অনলাইন', text: 'Banner (7 × 3 ft) ₹3,000. Breakfast, lunch, high tea, gifts, website logo and digital souvenir: negotiable.', textBn: 'ব্যানার (৭ × ৩ ফুট) ₹৩,০০০। প্রাতরাশ, মধ্যাহ্নভোজ, হাই টি, উপহার, ওয়েবসাইটে লোগো ও ডিজিটাল স্মরণিকা: আলোচনাসাপেক্ষ।' },
];

// Add partner logos here later: { name: 'Company', logo: '/sponsors/company.webp' }
export const sponsors: { name: string; logo: string }[] = [];

export const legalPages = [
  { slug: 'about-us', title: 'About Us' },
  { slug: 'contact-us', title: 'Contact Us' },
  { slug: 'terms-and-conditions', title: 'Terms & Conditions' },
  { slug: 'privacy-policy', title: 'Privacy Policy' },
  { slug: 'refund-and-cancellation-policy', title: 'Refund & Cancellation Policy' },
  { slug: 'shipping-and-delivery-policy', title: 'Shipping & Delivery Policy' },
  { slug: 'disclaimer', title: 'Disclaimer' },
] as const;

// Map + "How to reach". Coordinates = Belgachia Metro station (Wikipedia). Gate 3 of the station is marked
// "Main Gate – West Bengal University of Animal & Fishery Sciences".
export const mapEmbed = 'https://www.openstreetmap.org/export/embed.html?bbox=88.3780%2C22.6000%2C88.3950%2C22.6120&layer=mapnik&marker=22.60599%2C88.38637';
