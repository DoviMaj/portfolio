import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/island.tsx"),
  route("simple", "routes/simple.tsx"),
  route("storefront", "routes/storefront.tsx"),
  route("trusstor", "routes/trusstor.tsx"),
] satisfies RouteConfig;
