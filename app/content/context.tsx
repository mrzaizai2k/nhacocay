import { createContext, type ReactNode, useContext } from "react";
import type { Locale } from "~/i18n/route-table";
import type { Content, LinkTarget } from "./schema";

type Value = Content & { locale: Locale };

const ContentContext = createContext<Value | null>(null);

/** Makes the page's content (from the route loader) available to every section. */
export function ContentProvider({ value, children }: { value: Value; children: ReactNode }) {
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent(): Value {
  const value = useContext(ContentContext);
  if (!value) throw new Error("useContent() used outside <ContentProvider>");
  return value;
}

/** Helpers derived from site.json, shared by several sections. */
export function useLinks() {
  const { site, sections } = useContent();
  return {
    tel: `tel:${site.phone.number}`,
    zalo: site.phone.zalo ? `https://zalo.me/${site.phone.number}` : undefined,
    messenger: site.messenger,
    maps: site.mapsUrl,
    /** id attribute of a section that menus link to. */
    anchorId: (target: LinkTarget) => sections.anchors[target] ?? target,
    /** href to that section. */
    anchor: (target: LinkTarget) => `#${sections.anchors[target] ?? target}`,
  };
}
