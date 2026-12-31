import type { MetaDescriptor } from "react-router";

const SITE = "https://portfolio-dovimaj.vercel.app";
const HOME_TITLE = "Dovid Majowka, full-stack engineer";
const DESCRIPTION = "Dovid Majowka’s work: Tabrow, learnctl, and Agentic Storefront at Swap Commerce.";

export function pageMeta(path: string, title: string = HOME_TITLE): MetaDescriptor[] {
  return [
    { title },
    { name: "description", content: DESCRIPTION },
    { property: "og:type", content: "website" },
    { property: "og:title", content: title },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:url", content: SITE + path },
    { name: "twitter:card", content: "summary" },
    { tagName: "link", rel: "canonical", href: SITE + path },
  ];
}
