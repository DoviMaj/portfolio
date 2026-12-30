import chavarria from "../public/images/store-chavarria.webp";
import eleven from "../public/images/store-eleven.webp";
import manors from "../public/images/store-manors.webp";
import nicholson from "../public/images/store-nicholson.webp";
import bag from "../public/images/bag.webp";
import dress from "../public/images/dress.webp";
import hat from "../public/images/hat.webp";

export const manorsStore = { name: "Manors", url: "https://ai.manorsgolf.com", picture: manors };

export const picturedStores = [
  { name: "Studio Nicholson", url: "https://ai.studionicholson.com", picture: nicholson },
  { name: "Willy Chavarria", url: "https://ai.willychavarria.com", picture: chavarria },
  { name: "Eleven Loves", url: "https://ai.elevenloves.co.uk", picture: eleven },
];

export const moreStores = [
  { name: "SIMKHAI", url: "https://ai.simkhai.com" },
  { name: "Retrofête", url: "https://ai.retrofete.com" },
  { name: "Never Fully Dressed", url: "https://ai.neverfullydressed.com" },
];

export const STORES_BEFORE_2026 = 2;
export const STORES_NOW = 52;

// An example conversation with stock photos, not taken from a real store.
export const exampleQuestion = "I need something for a beach wedding in June. Not too formal.";
export const exampleItems = [
  {
    name: "Tiered maxi dress",
    picture: dress,
    answer: "This dress is light enough for the heat and dressed up enough for the photos.",
  },
  { name: "Sun hat", picture: hat, answer: "A sun hat keeps the sun off through a long ceremony." },
  { name: "Woven bag", picture: bag, answer: "Big enough for flat shoes, sunscreen and a card." },
];
