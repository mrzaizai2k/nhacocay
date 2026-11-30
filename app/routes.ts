import { type RouteConfig, index, route } from "@react-router/dev/routes";
import { ACTIVE_LOCALES, PAGE_KEYS, PAGES } from "./i18n/route-table";

// One route module per page, mounted once per active locale.
const pageRoutes = ACTIVE_LOCALES.flatMap((locale) =>
  PAGE_KEYS.map((key) => {
    const path = PAGES[key][locale];
    const file = `routes/${key}.tsx`;
    const id = `${locale}-${key}`;
    return path === "/" ? index(file, { id }) : route(path.slice(1), file, { id });
  }),
);

export default [...pageRoutes, route("*", "routes/not-found.tsx")] satisfies RouteConfig;
