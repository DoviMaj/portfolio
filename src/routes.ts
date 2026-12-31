import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/island.tsx"),
  route("simple", "routes/simple.tsx"),
  route("storefront", "routes/storefront.tsx"),
  route("trusstor", "routes/trusstor.tsx"),
  // Vercel serves 404.html for every address without a page.
  route("404.html", "routes/notFound.tsx", { id: "notFoundPage" }),
  route("*", "routes/notFound.tsx"),
] satisfies RouteConfig;
