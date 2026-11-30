import { notFound as en } from "../../content/text.en.json";
import { notFound as vi } from "../../content/text.vi.json";
import { pick, useLocale } from "~/i18n/locale";
import { localeFromPath, pathFor } from "~/i18n/route-table";
import { buildMeta } from "~/seo/meta";
import type { Route } from "./+types/not-found";
import styles from "./not-found.module.css";

/*
 * Catch-all route. Prerendered at /404; nginx serves that file with a real 404 status for any
 * unknown URL. It has no loader (static SPA routes can't), so it imports just the `notFound`
 * strings from the content files; Vite tree-shakes the rest of the JSON away.
 */
const content = { vi, en };

export const meta: Route.MetaFunction = ({ location }) => {
  const locale = localeFromPath(location.pathname);
  return buildMeta({ meta: pick(content, locale).meta, siteName: "Nhà Có Cây", locale, noindex: true });
};

export default function NotFound() {
  const locale = useLocale();
  const t = pick(content, locale);
  return (
    <main className={styles.main}>
      <p className={styles.code}>404</p>
      <h1>{t.title}</h1>
      <p>{t.body}</p>
      <a className={styles.back} href={pathFor("home", locale)}>
        {t.back}
      </a>
    </main>
  );
}
