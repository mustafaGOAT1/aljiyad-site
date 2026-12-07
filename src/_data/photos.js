// Event photos from the company brochure (made by scripts/make-images.py).
// w/h: largest file's size; sizes: widths available as name-<w>.webp.
const landscape = { w: 1280, h: 843, sizes: [640, 1280] };
const portrait = { w: 720, h: 960, sizes: [640, 720] };
export default {
  "opening-guests": { w: 996, h: 854, sizes: [640, 996] },
  "reception-arch": portrait,
  "ceremony-hall": portrait,
  "stage-screen": portrait,
  "conference-hall": landscape,
  "vip-row": landscape,
  "team-stage": landscape,
  "team-field": landscape,
};
