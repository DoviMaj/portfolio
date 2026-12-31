import type { MetaDescriptor } from "react-router";

const SITE = "https://portfolio-dovimaj.vercel.app";
const HOME_TITLE = "Dovid Majowka, senior full-stack engineer";
const DESCRIPTION =
  "React, TypeScript, Node.js and LLM integrations. 6+ years of experience. See the Agentic Storefront I worked on at Swap Commerce, and my own products, Tabrow and learnctl.";
/** What a shared link shows. Chat apps want a full address, and a picture of this size. */
const SHARE_PICTURE = {
  url: `${SITE}/share.jpg`,
  width: "1200",
  height: "630",
  alt: "Dovid Majowka, senior full-stack engineer: a small figure of Dovid on an island, in front of a row of shops",
};

export function pageMeta(path: string, title: string = HOME_TITLE): MetaDescriptor[] {
  return [
    { title },
    { name: "description", content: DESCRIPTION },
    { property: "og:type", content: "website" },
    { property: "og:title", content: title },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:url", content: SITE + path },
    { property: "og:site_name", content: "Dovid Majowka" },
    { property: "og:image", content: SHARE_PICTURE.url },
    { property: "og:image:type", content: "image/jpeg" },
    { property: "og:image:width", content: SHARE_PICTURE.width },
    { property: "og:image:height", content: SHARE_PICTURE.height },
    { property: "og:image:alt", content: SHARE_PICTURE.alt },
    { name: "twitter:card", content: "summary_large_image" },
    { tagName: "link", rel: "canonical", href: SITE + path },
  ];
}
