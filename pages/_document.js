import { Head, Html, Main, NextScript } from "next/document";

const title = "Dovid Majowka, full-stack engineer";
const description = "Tabrow, Agentic Storefront, learnctl and other work by Dovid Majowka.";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta name="description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content="https://portfolio-dovimaj.vercel.app/" />
        <meta name="twitter:card" content="summary" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
