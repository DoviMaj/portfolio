import * as pictures from "./pictures";

export interface Store {
  name: string;
  url: string;
}

export interface PicturedStore extends Store {
  picture: pictures.Picture;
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
