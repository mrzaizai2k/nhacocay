import type { MetaDescriptor } from "react-router";
import { SITE_URL } from "~/config/env";
import type { Content } from "~/content/schema";
import { absoluteUrl } from "./meta";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** schema.org Store: name, address, phone, hours and the plants on sale. Same NAP as the page. */
export function storeJsonLd(content: Content, path: string): MetaDescriptor {
  const { site, sections, text, images } = content;
  const prices = sections.products.flatMap((p) => p.variants.map((v) => v.price));
  const img = (id: string) => (images[id] ? `${SITE_URL}${images[id].src}` : undefined);
  return {
    "script:ld+json": {
      "@context": "https://schema.org",
      "@type": "Store",
      "@id": `${SITE_URL}/#store`,
      name: site.name,
      slogan: site.slogan,
      description: text.meta.description,
      url: absoluteUrl(path),
      image: `${SITE_URL}/og.jpg`,
      logo: `${SITE_URL}/brand/logo-512.png`,
      telephone: site.phone.number,
      sameAs: [site.facebook],
      hasMap: site.mapsUrl,
      currenciesAccepted: "VND",
      priceRange: `${Math.min(...prices)}–${Math.max(...prices)} VND`,
      address: {
        "@type": "PostalAddress",
        streetAddress: site.address.street,
        addressLocality: site.address.locality,
        addressRegion: site.address.region,
        addressCountry: site.address.country,
      },
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: DAYS,
        opens: site.hours.opens,
        closes: site.hours.closes,
      },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: text.shop.title,
        itemListElement: sections.products.map((p) => {
          const item = text.shop.items[p.id];
          return {
            "@type": "Offer",
            priceCurrency: "VND",
            price: Math.min(...p.variants.map((v) => v.price)),
            availability: "https://schema.org/InStoreOnly",
            itemOffered: {
              "@type": "Product",
              name: item?.name,
              description: item?.sub,
              image: img(p.media),
            },
          };
        }),
      },
    },
  };
}
