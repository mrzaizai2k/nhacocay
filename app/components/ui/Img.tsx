import type { ImgHTMLAttributes } from "react";
import { useContent } from "~/content/context";

function variantSrc(src: string, width: number): string {
  return src.replace(/\.[a-z]+$/, `-${width}.webp`);
}

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "width" | "height"> & {
  /** Image id from content/media.json. */
  id: string;
  /** Rendered width hint for the browser's srcset choice, e.g. "(max-width: 980px) 100vw, 50vw". */
  sizes?: string;
  /** Above the fold: load eagerly with high priority (one per page: the hero). */
  priority?: boolean;
  /** Decorative copy of an image that is described elsewhere: empty alt. */
  decorative?: boolean;
  /** Skip srcset (e.g. the static map, which must stay at full resolution). */
  fixed?: boolean;
};

/**
 * <img> from content/media.json: alt text in the page's language, intrinsic width/height
 * (no layout shift), srcset from the generated variants, lazy loading by default.
 */
export function Img({ id, sizes = "100vw", priority, decorative, fixed, ...rest }: Props) {
  const img = useContent().images[id];
  if (!img) throw new Error(`Image "${id}" is not in content/media.json`);
  const srcSet =
    !fixed && img.variants?.length && img.width
      ? [...img.variants.map((w) => `${variantSrc(img.src, w)} ${w}w`), `${img.src} ${img.width}w`].join(", ")
      : undefined;
  return (
    <img
      src={img.src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={decorative ? "" : img.alt}
      width={img.width}
      height={img.height}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding={priority ? "sync" : "async"}
      {...rest}
    />
  );
}
