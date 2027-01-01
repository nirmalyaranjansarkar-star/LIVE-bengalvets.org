/* bengalvets.org/abstracts — Scientific Sub-committee, Call for Abstracts.
   Text below is the sub-committee's own write-up (only spacing fixed). Change it here only. */

/* Google Apps Script web app URL (Sheet + Drive + e-mail to Dr. Sridas).
   Empty = preview mode: the form checks everything but sends nothing. */
export const ENDPOINT = 'https://script.google.com/macros/s/AKfycbyUxYGQ_s7SO_-a514Otqr2JQ8f5Dv-ur_9O0-pqCwI03gY7pMg4HUCC0P4OPvQ4yg4/exec';

export const DEADLINE_ISO = '2026-12-31T23:59:59+05:30';
export const DEADLINE = '31st December, 2026';
export const SUBMIT_EMAIL = 'drsridas@gmail.com';
export const SUBJECT = 'Abstract Submission – 54th Reunion Souvenir';
export const HELP_PHONE = '9547070570';
export const MAX_MB = 10;

export const FLYER_PDF = '/abstracts/54th-Reunion_Call-for-Abstracts.pdf';
export const FLYER_JPG = '/abstracts/54th-Reunion_Call-for-Abstracts.jpg';

export const CHAIR = { name: 'Prof. T.K. Mandal', role: 'Chairman, Scientific Sub-committee', org: '54th Reunion of Bengal Vets' };

export const THEME_LEAD = 'In alignment with our Scientific Session, submissions are invited around the central theme:';
export const THEME = 'Veterinarian as a One Health Professional: Bridging Animal, Human and Environmental Health';

export const LETTER = [
  'As part of the gala celebrations of the 54th Reunion of Bengal Vets scheduled on 10th January 2027, the Scientific Sub-committee is pleased to invite original scientific abstracts, case insights, and policy perspectives from academicians, researchers, field veterinarians, and students for publication in the Official Reunion Souvenir.',
];
export const WELCOME = 'We welcome contributions addressing zoonotic disease surveillance and control, antimicrobial resistance (AMR), food safety and nutritional security, wildlife and ecosystem conservation, climate change impacts on animal health, and collaborative intersectoral models under the One Health umbrella.';

/* topic list for the form (taken from the paragraph above) */
export const TOPICS = [
  'Zoonotic disease surveillance and control',
  'Antimicrobial resistance (AMR)',
  'Food safety and nutritional security',
  'Wildlife and ecosystem conservation',
  'Climate change impacts on animal health',
  'Collaborative intersectoral models (One Health)',
  'Other / more than one',
];

export const CATEGORIES = ['Academician', 'Researcher', 'Field veterinarian', 'Student', 'Other'];

export const SEQUENCE_NOTE = 'Authors are requested to prepare their manuscripts strictly in the following sequence:';
export const SEQUENCE: [string, string][] = [
  ['Title', 'Brief, specific, and reflective of the content (in Bold, Title Case).'],
  ['Authors', 'Full names of all authors (indicate the corresponding author with an asterisk *).'],
  ['Affiliation', 'Complete departmental and institutional affiliation(s) of all authors.'],
  ['Main Text', 'A concise, coherent summary not exceeding 500 words (encompassing background, objectives, methodology/clinical observations, key outcomes, and One Health significance).'],
  ['Keywords', '4 to 6 relevant keywords arranged alphabetically and separated by commas.'],
  ['Corresponding Author Email', 'Valid email ID of the corresponding author for editorial correspondence.'],
];

export const APPEAL = 'We earnestly appeal to all members of the fraternity to share their valuable work and contribute to making the 54th Reunion Souvenir an enriching scientific compendium.';

/* Speakers of the Scientific Session (Word file from the Scientific Sub-committee, 01.01.2027).
   To add or change one, follow this pattern:
   { name: 'Dr. …', role: 'Designation, Institution', topic: 'Talk title' } */
export const SESSION = 'Scientific Session · Sunday, 10 January 2027 · 11:30 AM to 12:30 PM';
export const SPEAKERS: { name: string; role: string; topic?: string }[] = [
  {
    name: 'Dr. Subarna Roy, PhD',
    role: 'Director, National Institute of One Health (NIOH), Nagpur · Mission Director, National One Health Mission (NOHM)',
    topic: 'Strategic Role of Veterinarians as One Health Professionals: Bridging Animal, Human and Environmental Health',
  },
  {
    name: 'Dr. Avijit Hazra',
    role: 'Professor of Pharmacology and Dean of Student Affairs, Institute of Post Graduate Medical Education & Research (IPGME&R), Kolkata',
    topic: "Veterinarian as a One Health Professional: Bridging Animal, Human and Environmental Health. A Clinical Pharmacologist's Perspective",
  },
  {
    name: 'Dr. Ramanuj Banerjee',
    role: 'Science Attaché / Science Counsellor, Embassy of India, Berlin',
    topic: "Veterinarian as a One Health Professional: Bridging Animal, Human and Environmental Health (with special reference to Global Strategy, the German Model, India's Vision and Bengal Action)",
  },
];
