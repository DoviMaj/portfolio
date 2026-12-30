import Head from "next/head";
import localFont from "next/font/local";
import "../styles/globals.css";

const headlineFont = localFont({ src: "../fonts/newsreader.woff2", weight: "200 800", variable: "--headline-font" });
const textFont = localFont({ src: "../fonts/hanken-grotesk.woff2", weight: "100 900", variable: "--text-font" });

export default function App({ Component, pageProps }) {
  return (
    <div className={`${headlineFont.variable} ${textFont.variable} page`}>
      <Head>
        <title>Dovid Majowka</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <Component {...pageProps} />
    </div>
  );
}
