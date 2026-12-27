import { getImageProps } from "next/image";

const NOTHING = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

/**
 * The first photo of a page, filling its box, with another cut of it on a phone, or none there (`phone={null}`), so a
 * hidden photo is not downloaded for nothing. `Image` knows one file per picture; this is the <picture> way from its docs.
 */
export default function PhotoByDevice({ src, phone, sizes, phoneSizes = "100vw", alt = "", className, style }: {
  src: string;
  phone: string | null;
  sizes: string;
  phoneSizes?: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const common = { alt, fill: true, loading: "eager", fetchPriority: "high" } as const;
  const { props } = getImageProps({ ...common, src, sizes, className, style });
  const small = phone ? getImageProps({ ...common, src: phone, sizes: phoneSizes }).props : null;
  return (
    <picture className="contents">
      {/* Hidden, or a flex parent would count it as one more child and add its gap. */}
      <source className="hidden" media="(max-width: 767px)" srcSet={small ? small.srcSet : NOTHING} sizes={small?.sizes} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- the props come from next/image, alt too */}
      <img {...props} />
    </picture>
  );
}
