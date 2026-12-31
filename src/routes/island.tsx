import { useState } from "react";
import { Navigate } from "react-router";
import { HOME_PAGE, SIMPLE_PAGE } from "../content/links";
import { pageMeta } from "../content/pageMeta";
import IslandPage from "../island/IslandPage";

export const meta = () => pageMeta(HOME_PAGE);

export default function IslandRoute() {
  const [canShowIsland, setCanShowIsland] = useState(true);
  if (!canShowIsland) return <Navigate to={SIMPLE_PAGE} replace />;
  return <IslandPage onUnavailable={() => setCanShowIsland(false)} />;
}
