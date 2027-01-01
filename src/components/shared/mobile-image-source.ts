import mobileWidths from "../../content/mobile-images.json" with { type: "json" };

/** Phones in portrait: the only layouts whose rendered sizes were measured for these variants. */
export const MOBILE_IMAGE_QUERY = "(max-width: 480px)";

export function mobileImageSource(src: string) {
  return Object.hasOwn(mobileWidths, src) ? `/mobile${src}` : undefined;
}

/** For loaders that bypass `<picture>`, such as preloading and WebGL textures. */
export function currentImageSource(src: string) {
  const mobile = mobileImageSource(src);
  return mobile && window.matchMedia(MOBILE_IMAGE_QUERY).matches ? mobile : src;
}
