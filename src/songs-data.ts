/* Songs of the 54th Reunion. To add a song: put the MP3 in public/audio/ and add one entry to SONGS. */

export type Line = { t: string; who?: string; spoken?: boolean; chant?: boolean };
export type Stanza = { label: string; bn: string; lines: Line[]; meaning?: string };
export type Song = {
  id: string;
  title: string;      // Bengali title
  roman: string;      // title in English letters
  tagline: string;
  taglineBn: string;
  src: string;
  bytes: number;
  seconds: number;
  art: string;
  langs: string;
  langsBn: string;
  stanzas: Stanza[];
};

const chorus: Line[] = [
  { t: 'দশই জানুয়ারি — ফিরে আয়,' },
  { t: 'বেলগাছিয়া তোকে চায়!' },
  { t: 'Coming home, coming home,' },
  { t: 'यारो चलो, बेलगाछिया!' },
  { t: 'ফিরে আয়, ফিরে আয় —' },
  { t: 'একশো চৌত্রিশ বছর পরে, সেই একই দিনে — আয়!' },
];
const chorusMeaning =
  'Tenth of January — come back, Belgachia wants you! Coming home, friends, let us go to Belgachia! Come back, come back — 134 years later, on the very same day — come!';

const chant: Line[] = [
  { t: 'এক কলেজ, এক পরিবার!', chant: true },
  { t: 'One college, one family!', chant: true },
  { t: 'एक कॉलेज, एक परिवार!', chant: true },
  { t: 'বেলগাছিয়া! Hey!', chant: true },
];
const chantMeaning = 'One college, one family — in Bengali, English and Hindi. Clap twice after each line.';

export const SONGS: Song[] = [
  {
    id: 'fire-aay-belgachia',
    title: 'ফিরে আয় বেলগাছিয়া',
    roman: 'Fire Aay Belgachia',
    tagline: 'Theme Song · 54th Reunion',
    taglineBn: 'থিম সং · ৫৪তম পুনর্মিলন',
    src: '/audio/fire-aay-belgachia-54th-reunion-theme.mp3',
    bytes: 3975909,
    seconds: 248,
    art: '/img/r53-bvc-lit-sm.webp',
    langs: 'Bengali · English · Hindi',
    langsBn: 'বাংলা · ইংরেজি · হিন্দি',
    stanzas: [
      {
        label: 'Intro', bn: 'শুরু',
        lines: [
          { t: 'এ.ডি. আঠারোশো তিরানব্বই…', spoken: true },
          { t: '…to twenty twenty-seven!', spoken: true },
          { t: 'ও হো হো — বেলগাছিয়া!', who: 'All' },
        ],
        meaning: 'A.D. 1893 (the year Bengal Veterinary College began)… to 2027!',
      },
      {
        label: 'Verse 1', bn: 'প্রথম অন্তরা',
        lines: [
          { t: 'ট্রামের ঘণ্টি, টালার ট্যাঙ্ক, শ্যামবাজারের মোড়,' },
          { t: 'হাতে লেখা নোটের খাতা, পরীক্ষার আগে ভোর।' },
          { t: 'ফর্মালিনের গন্ধ মাখা ডিসেকশনের ঘর,' },
          { t: 'ভাইভার আগে কাঁপত গলা — বন্ধু বলত, "ধর!"' },
        ],
        meaning: 'The tram bell, the Tallah tank, the Shyambazar crossing. Hand-written notes, and dawn before the exam. The dissection hall that smelled of formalin. Our voice shook before the viva, and a friend said, "Hold on!"',
      },
      {
        label: 'Pre-chorus', bn: 'প্রাক্-ধুয়া',
        lines: [
          { t: 'তারপর কে যে কোথায় গেল —' },
          { t: 'পুরুলিয়া, কোচবিহার, সুন্দরবনের চর,' },
          { t: 'পাহাড়ের বাঁকে, হুগলীর ধারে —' },
          { t: '"কেমন আছিস?" — উত্তর আসে বছর পর।' },
        ],
        meaning: 'Then we all went our own ways: Purulia, Cooch Behar, the islands of the Sundarbans, the hill roads, the banks of the Hooghly. "How are you?" The answer comes years later.',
      },
      { label: 'Chorus', bn: 'ধুয়া', lines: chorus, meaning: chorusMeaning },
      { label: 'Chant', bn: 'স্লোগান', lines: chant, meaning: chantMeaning },
      {
        label: 'Verse 2', bn: 'দ্বিতীয় অন্তরা',
        lines: [
          { t: 'গামবুটে কাদা, হাতে দস্তানা, ফার্মে শীতের ভোর,' },
          { t: 'প্রথম বাছুর দাঁড়াল যেদিন — চোখে জল, রাতভোর।' },
          { t: 'মোহনপুরের সবুজ মাঠে সাইকেলে ক্লাসে যাওয়া,' },
          { t: 'শিয়ালদা থেকে কল্যাণী লোকাল, জানলা দিয়ে হাওয়া।' },
          { t: 'হোস্টেলের ছাদে গিটার, সরস্বতী পুজোর রাত,' },
          { t: 'মেসের ডালে জল বেশি — তবু সবাই একসাথ!' },
        ],
        meaning: 'Mud on the gumboots, gloves on the hands, a winter dawn at the farm. The day the first calf stood up — tears in our eyes, all night. Cycling to class across the green fields of Mohanpur. The Sealdah–Kalyani local, wind through the window. A guitar on the hostel roof, the night of Saraswati Puja. Too much water in the mess dal — but all of us together!',
      },
      {
        label: 'Verse 3', bn: 'তৃতীয় অন্তরা',
        lines: [
          { t: 'पहाड़ों से आए, दूर शहरों से आए,' },
          { t: 'कैंटीन में बांग्ला सीखी — "दादा, एक चा!" चिल्लाए।' },
          { t: 'From the hills and far-off towns, we came here young and new,' },
          { t: 'Belgachia made us doctors, and made us family too.' },
        ],
        meaning: 'We came from the hills and from far-off towns. We learnt Bangla in the canteen, shouting "Dada, ek cha!" (Brother, one tea!)',
      },
      { label: 'Chorus', bn: 'ধুয়া', lines: chorus, meaning: chorusMeaning },
      { label: 'Chant', bn: 'স্লোগান', lines: chant, meaning: chantMeaning },
      {
        label: 'Bridge', bn: 'সেতু',
        lines: [
          { t: 'লোকে বলে "গরুর ডাক্তার" — আমরা মুচকি হাসি,' },
          { t: 'রাত দুটোয় ডাক এলে কাদা পেরিয়ে আসি।' },
          { t: 'মুখে যাদের ভাষা নেই, তাদের কথা বলি —' },
          { t: 'We are the voice of the voiceless!', who: 'All' },
          { t: 'बेज़ुबानों की ज़ुबान — हम!', who: 'All' },
          { t: 'অবলার মুখের ভাষা — আমরা!', who: 'All' },
        ],
        meaning: 'People call us "cow doctors" — we just smile. When the call comes at 2 at night, we cross the mud and come. We speak for those who have no words. We are the voice of the voiceless!',
      },
      {
        label: 'Interlude', bn: 'মাঝের কথা',
        lines: [
          { t: 'আমাদের সময় হাতে লেখা নোট ছিল…', spoken: true },
          { t: 'আমাদের সময় পিডিএফ আর গ্রুপ চ্যাট!', spoken: true },
          { t: 'কিন্তু ক্যান্টিনের চা-টা একই ছিল!', spoken: true },
        ],
        meaning: '"In our time we had hand-written notes…" "In our time it was PDFs and group chats!" "But the canteen tea was the same!"',
      },
      { label: 'Final chorus', bn: 'শেষ ধুয়া', lines: chorus, meaning: chorusMeaning },
      { label: 'Chant', bn: 'স্লোগান', lines: chant, meaning: chantMeaning },
      {
        label: 'Outro', bn: 'শেষ',
        lines: [
          { t: 'ফিরে আয়… বেলগাছিয়া…' },
          { t: "দশই জানুয়ারি, দু'হাজার সাতাশ। বেলগাছিয়া। দেখা হচ্ছে।", spoken: true },
          { t: 'See you there!', spoken: true },
          { t: 'मिलते हैं!', spoken: true },
        ],
        meaning: 'Come back… Belgachia… 10 January 2027. Belgachia. See you there!',
      },
    ],
  },
];
