import type { ComponentType } from "react";
import { CartDrawer } from "~/cart/CartDrawer";
import { CartProvider } from "~/cart/cart";
import { Toast } from "~/cart/Toast";
import { DemoBar } from "~/components/layout/DemoBar";
import { MobileBar } from "~/components/layout/MobileBar";
import { SiteFooter } from "~/components/layout/SiteFooter";
import { SiteHeader } from "~/components/layout/SiteHeader";
import { Care } from "~/components/sections/Care";
import { Gifts } from "~/components/sections/Gifts";
import { Hero } from "~/components/sections/Hero";
import { Marquee } from "~/components/sections/Marquee";
import { Shop } from "~/components/sections/Shop";
import { Visit } from "~/components/sections/Visit";
import { ContentProvider } from "~/content/context";
import { loadContent } from "~/content/load.server";
import type { SectionId } from "~/content/schema";
import { localeFromPath, pathFor } from "~/i18n/route-table";
import { storeJsonLd } from "~/seo/jsonLd";
import { buildMeta } from "~/seo/meta";
import type { Route } from "./+types/home";

/** Section components, rendered in the order given by content/sections.json. */
const SECTIONS: Record<SectionId, ComponentType> = {
  hero: Hero,
  marquee: Marquee,
  shop: Shop,
  gifts: Gifts,
  care: Care,
  visit: Visit,
};

/**
 * Runs at build time only (prerender): reads and validates /content/*.json for this
 * page's language. Only that language's content ends up in the page.
 */
export async function loader({ request }: Route.LoaderArgs) {
  const locale = localeFromPath(new URL(request.url).pathname);
  return { locale, ...(await loadContent(locale)) };
}

export const meta: Route.MetaFunction = ({ loaderData }) => {
  if (!loaderData) return [];
  const { locale, site, text } = loaderData;
  return [
    ...buildMeta({ meta: text.meta, siteName: site.name, page: "home", locale }),
    storeJsonLd(loaderData, pathFor("home", locale)),
  ];
};

export default function Home({ loaderData }: Route.ComponentProps) {
  const { text, sections } = loaderData;
  return (
    <ContentProvider value={loaderData}>
      <CartProvider products={sections.products} giftBagPrice={sections.giftBagPrice}>
        <a className="skip-link" href="#top">
          {text.skipLink}
        </a>
        <DemoBar />
        <SiteHeader />
        <main id="top" tabIndex={-1}>
          {sections.order.map((id) => {
            const Section = SECTIONS[id];
            return <Section key={id} />;
          })}
        </main>
        <SiteFooter />
        <MobileBar />
        <CartDrawer />
        <Toast />
      </CartProvider>
    </ContentProvider>
  );
}
