// AUTO-MADE from the photos NRS sent on 09.12.2026 (3 zip files). Files: public/img/campus/<slug>-<width>.avif|webp
// ws = widths that exist. w/h = original size (for aspect ratio). Bento = shown on the home page; the rest go to the Gallery.
export type CampusPhoto = { slug: string; ws: number[]; w: number; h: number; en: string; bn: string };
const P = (slug: string, ws: number[], w: number, h: number, en: string, bn: string): CampusPhoto => ({ slug, ws, w, h, en, bn });
export const campusBento: CampusPhoto[] = [
  P('bvc-sign-night', [480, 800, 1200], 1600, 900, "Bengal Veterinary College at night", "রাতের বেঙ্গল ভেটেরিনারি কলেজ"),
  P('central-library', [480, 800, 960], 960, 640, "Central Library", "কেন্দ্রীয় গ্রন্থাগার"),
  P('hostel-pond', [480, 800, 1200], 1600, 1200, "Buildings by the pond", "পুকুরপাড়ের ভবন"),
  P('campus-gate', [480, 800], 3072, 4096, "Campus gate", "ক্যাম্পাসের প্রবেশদ্বার"),
  P('campus-lake', [480, 800, 960], 960, 640, "The campus lake", "ক্যাম্পাসের জলাশয়"),
  P('campus-sunset', [480, 800, 960], 960, 640, "Evening light on the old campus", "পুরোনো ক্যাম্পাসে বিকেলের আলো"),
  P('admin-building', [480, 800, 1200], 4096, 3072, "Administrative building", "প্রশাসনিক ভবন"),
  P('lake-night', [480, 800, 960], 960, 644, "The lake at night", "রাতের জলাশয়"),
  P('bvc-street', [480, 800, 960], 960, 640, "Bengal Veterinary College from the road", "রাস্তা থেকে বেঙ্গল ভেটেরিনারি কলেজ"),
  P('blue-building-sun', [480, 800, 960], 960, 640, "Morning sun on the campus", "ক্যাম্পাসে সকালের রোদ"),
  P('vet-hospital-gate', [480, 800], 3072, 4096, "Veterinary Hospital gate", "পশু চিকিৎসালয়ের গেট"),
];
export const campusMore: CampusPhoto[] = [
  P('old-wall-path', [480, 800, 960], 960, 640, "The old boundary wall path", "পুরোনো পাঁচিলের পাশের পথ"),
  P('fountain', [480, 800, 960], 960, 633, "The fountain garden", "ফোয়ারার বাগান"),
  P('admin-belgachia', [480, 800, 960], 960, 640, "Administrative Building, Belgachia", "প্রশাসনিক ভবন, বেলগাছিয়া"),
  P('blue-block', [480, 800, 960], 960, 640, "Faculty building under the trees", "গাছের ছায়ায় ফ্যাকাল্টি ভবন"),
  P('sunlit-path', [480, 800, 960], 960, 640, "A sunlit campus path", "রোদে ভেজা ক্যাম্পাসের পথ"),
  P('night-hostel', [480, 800, 1200], 1600, 1200, "Campus buildings at night", "রাতের ক্যাম্পাস"),
  P('tree-lined-block', [480, 800, 960], 960, 640, "Old trees, old friends", "পুরোনো গাছ, পুরোনো বন্ধু"),
  P('library-gate', [480, 800, 960], 960, 640, "Central Library gate", "কেন্দ্রীয় গ্রন্থাগারের গেট"),
  P('fenced-path', [480, 800, 1200], 1600, 900, "The green walk", "সবুজ পথ"),
  P('misty-belgachia', [480, 800, 1200], 1600, 1200, "A misty morning, Belgachia", "কুয়াশাভেজা সকাল, বেলগাছিয়া"),
  P('blue-office', [480, 800], 3072, 4096, "Office building", "অফিস ভবন"),
  P('palm-block', [480, 800], 3072, 4096, "Palms by the academic block", "অ্যাকাডেমিক ভবনের পাশে পাম গাছ"),
  P('rkvy-complex', [480, 800], 3072, 4096, "R.K.V.Y. Complex, WBUAFS", "আর.কে.ভি.ওয়াই. কমপ্লেক্স, WBUAFS"),
  P('campus-lawn', [480, 800, 960], 960, 640, "The campus lawn", "ক্যাম্পাসের লন"),
  P('teal-office', [480, 800, 1200], 1600, 1068, "Campus office block", "ক্যাম্পাসের অফিস ভবন"),
  P('teal-avenue', [480, 800, 1200], 1600, 900, "The long avenue", "লম্বা পথ"),
];
