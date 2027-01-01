import Image from "@/components/shared/art-image";
import { kintsugiAssets, type KintsugiAssetCode } from "@/content/kintsugi-lunar";

const KINTSUGI_ASSET_PATHS: Record<KintsugiAssetCode, string> = {
  K01: "/assets/kintsugi-lunar/characters/k01-akari-standard.webp",
  K02: "/assets/kintsugi-lunar/characters/k02-akari-kintsugi-lunar.webp",
  K03: "/assets/kintsugi-lunar/k03-kitsune-mask.webp",
  K04: "/assets/kintsugi-lunar/k04-lunar-katana.webp",
  K05: "/assets/kintsugi-lunar/effects/k05-kintsugi-cracks-overlay.webp",
  K06: "/assets/kintsugi-lunar/effects/k06-kintsugi-energy-overlay.webp",
  K07: "/assets/kintsugi-lunar/scenes/k07-broken-shrine-scene.webp",
  K08: "/assets/kintsugi-lunar/scenes/k08-restored-shrine-scene.webp",
  K09: "/assets/kintsugi-lunar/gameplay/k09-gameplay-restore.webp",
  K10: "/assets/kintsugi-lunar/gameplay/k10-gameplay-reveal.webp",
  K11: "/assets/kintsugi-lunar/gameplay/k11-gameplay-traverse.webp",
  K12: "/assets/kintsugi-lunar/gameplay/k12-gameplay-combat.webp",
  K13: "/assets/kintsugi-lunar/characters/k13-akari-kintsugi-hero.webp",
  K14: "/assets/kintsugi-lunar/k14-crimson-moon.webp",
  K15: "/assets/kintsugi-lunar/gameplay/k15-kintsugi-environment-fragments.webp",
};

type KintsugiAssetSlotProps = {
  code: KintsugiAssetCode;
  className?: string;
  imageClassName?: string;
  sizes?: string;
  priority?: boolean;
  decorative?: boolean;
};

export function KintsugiAssetSlot({
  code,
  className = "",
  imageClassName = "",
  sizes = "100vw",
  priority = false,
  decorative = true,
}: KintsugiAssetSlotProps) {
  const asset = kintsugiAssets[code];

  return (
    <figure
      className={`ix-kl-asset ${className}`.trim()}
      data-kintsugi-asset={code}
      aria-hidden={decorative || undefined}
    >
      <Image
        src={KINTSUGI_ASSET_PATHS[code]}
        alt={decorative ? "" : asset.alt}
        fill
        priority={priority}
        sizes={sizes}
        className={imageClassName}
        style={{ objectPosition: asset.objectPosition }}
      />
      <figcaption className="sr-only">{code}</figcaption>
    </figure>
  );
}
