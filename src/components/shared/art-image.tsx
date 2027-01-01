import NextImage, { getImageProps, type ImageProps } from "next/image";
import { MOBILE_IMAGE_QUERY, mobileImageSource } from "@/components/shared/mobile-image-source";

/**
 * Drop-in for `next/image` that serves a smaller file to phones when one was generated. The wrapper
 * has no box of its own, so layout, selectors and motion still see the same `<img>`.
 */
export default function ArtImage(props: ImageProps) {
  const mobile = typeof props.src === "string" ? mobileImageSource(props.src) : undefined;
  if (!mobile) return <NextImage {...props} />;

  const { props: image } = getImageProps(props);
  return (
    <picture style={{ display: "contents" }}>
      <source media={MOBILE_IMAGE_QUERY} srcSet={mobile} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
      <img {...image} />
    </picture>
  );
}
