import * as pictures from "./pictures";

export interface Store {
  name: string;
  url: string;
}

export interface PicturedStore extends Store {
  picture: pictures.Picture;
}

export interface ExampleItem {
  name: string;
  picture: pictures.Picture;
  answer: string;
}

export const manorsStore: PicturedStore = { name: "Manors", url: "https://ai.manorsgolf.com", picture: pictures.manorsStore };

export const picturedStores: PicturedStore[] = [
  { name: "Studio Nicholson", url: "https://ai.studionicholson.com", picture: pictures.studioNicholsonStore },
  { name: "Willy Chavarria", url: "https://ai.willychavarria.com", picture: pictures.chavarriaStore },
  { name: "Eleven Loves", url: "https://ai.elevenloves.co.uk", picture: pictures.elevenLovesStore },
];

export const moreStores: Store[] = [
  { name: "SIMKHAI", url: "https://ai.simkhai.com" },
  { name: "Retrofête", url: "https://ai.retrofete.com" },
  { name: "Never Fully Dressed", url: "https://ai.neverfullydressed.com" },
];

export const STORES_BEFORE_2026 = 2;
export const STORES_NOW = 52;

// An example conversation with stock photos, not taken from a real store.
export const exampleQuestion = "I need something for a beach wedding in June. Not too formal.";
export const firstItem: ExampleItem = {
  name: "Tiered maxi dress",
  picture: pictures.dress,
  answer: "This dress is light enough for the heat and dressed up enough for the photos.",
};
export const exampleItems: ExampleItem[] = [
  firstItem,
  { name: "Sun hat", picture: pictures.hat, answer: "A sun hat keeps the sun off through a long ceremony." },
  { name: "Woven bag", picture: pictures.bag, answer: "Big enough for flat shoes, sunscreen and a card." },
];
