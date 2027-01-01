import type { CSSProperties } from "react";
import type { ArchiveRecord } from "@/components/experience/lost-memories/lost-memories-types";

type ArchiveCropContext = "surface" | "viewer" | "relic-thumbnail";

const individualArchiveAssets: Record<string, string> = {
  "photo-family": "/09-lore-archives/photographs/l04a-spirit-photo-family-shrine.webp",
  "photo-child": "/09-lore-archives/photographs/l04b-spirit-photo-child-talisman.webp",
  "photo-priests": "/09-lore-archives/photographs/l04c-spirit-photo-moon-ritual.webp",
  "photo-village": "/09-lore-archives/photographs/l04d-spirit-photo-eclipse-village.webp",
  "photo-absence": "/09-lore-archives/photographs/l04e-spirit-photo-erased-presence.webp",
  "relic-bell": "/09-lore-archives/relics/l05a-ritual-memory-bell.webp",
  "relic-comb": "/09-lore-archives/relics/l05b-lunar-comb.webp",
  "relic-mask": "/09-lore-archives/relics/l05c-broken-lunar-mask.webp",
  "relic-amulet": "/09-lore-archives/relics/l05d-wayfarer-amulet.webp",
  "relic-key": "/09-lore-archives/relics/l05e-eclipse-key.webp",
};

export const unindexedSpiritPhotograph =
  "/09-lore-archives/photographs/l04f-spirit-photo-lunar-priest.webp";

export function getArchiveImageSource(record: ArchiveRecord) {
  return individualArchiveAssets[record.id] ?? record.asset;
}

export function getArchiveImageStyle(
  record: ArchiveRecord,
  context: ArchiveCropContext,
): CSSProperties {
  if (record.kind === "photograph" || record.kind === "relic") {
    return {
      objectFit: "contain",
      objectPosition: "center",
      transform: "none",
      transformOrigin: "center",
      padding: context === "viewer" ? "1.25rem" : context === "surface" ? "0.45rem" : "0.3rem",
    };
  }

  return record.crop
    ? {
        objectPosition: record.crop.objectPosition,
        clipPath: record.crop.clipPath,
      }
    : {};
}
