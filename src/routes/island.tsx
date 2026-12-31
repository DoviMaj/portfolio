import { useState } from "react";
import { Navigate, type LinksFunction } from "react-router";
import { HOME_PAGE, SIMPLE_PAGE } from "../content/links";
import { pageMeta } from "../content/pageMeta";
import fontUrl from "../fonts/gabarito.woff2?url";
import IslandPage from "../island/IslandPage";

export const meta = () => pageMeta(HOME_PAGE);

// Without this the browser first learns of the font from the styles, and the words jump.
export const links: LinksFunction = () => [
  { rel: "preload", href: fontUrl, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
];

export default function IslandRoute() {
  const [canShowIsland, setCanShowIsland] = useState(true);
  if (!canShowIsland) return <Navigate to={SIMPLE_PAGE} replace />;
  return <IslandPage onUnavailable={() => setCanShowIsland(false)} />;
}
