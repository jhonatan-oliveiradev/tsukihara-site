import { createAmbientStage } from "../../ambient/ambient-stage.ts";
import { createSurfaceAtlas, type AtlasCell } from "../../ambient/surface-atlas.ts";
import { createPetalShape, paintPetal, PETAL_PALETTES } from "./petal-art.ts";
import {
  createWindField,
  gustRate,
  PETAL_SHAPES,
  poseAt,
  type PetalBand,
  type WindPetal,
} from "./wind-field.ts";

type Season = keyof typeof PETAL_PALETTES;
type Face = "upper" | "under";
export type PetalKey = `${PetalBand}-${number}-${Season}-${Face}`;

const SEED = 9117;
const PETAL_COUNT = { compact: 52, wide: 128 } as const;
const COMPACT_WIDTH = 680;
const CELL: Record<PetalBand, { size: number; softness: number }> = {
  far: { size: 32, softness: 0.09 },
  mid: { size: 88, softness: 0.035 },
  near: { size: 144, softness: 0.17 },
};
const ATLAS = { width: 512, maxBytes: 2 * 1024 * 1024 } as const;
const CANVAS_BUDGET = { maxPixelRatio: 1.5, maxPixels: 2_400_000 } as const;

export function petalCells(): AtlasCell<PetalKey>[] {
  return (Object.keys(CELL) as PetalBand[]).flatMap((band, bandIndex) =>
    Array.from({ length: PETAL_SHAPES[band] }, (_, index) => {
      const shape = createPetalShape(SEED + bandIndex * 101 + index, CELL[band].softness);
      const faces: Face[] = band === "near" ? ["upper"] : ["upper", "under"];
      return (Object.keys(PETAL_PALETTES) as Season[]).flatMap((season) =>
        faces.map((face): AtlasCell<PetalKey> => ({
          key: `${band}-${index}-${season}-${face}`,
          size: CELL[band].size,
          paint: (pixels, size) =>
            paintPetal(pixels, size, shape, PETAL_PALETTES[season], face === "under"),
        })),
      );
    }).flat(),
  );
}

/** Paints the wind. `readWeather` is the only link with the scroll timeline. */
export function mountPetalWind(
  canvas: HTMLCanvasElement,
  readWeather: () => { storm: number; eclipse: number },
) {
  const fields: Partial<Record<keyof typeof PETAL_COUNT, WindPetal[]>> = {};
  let clock = 0;

  const atlas = createSurfaceAtlas({
    cells: petalCells(),
    ...ATLAS,
    onReady: () => stage?.invalidate(),
  });

  const stage = createAmbientStage({
    canvas,
    budget: CANVAS_BUDGET,
    draw: ({ context, width, height, scale, delta }) => {
      if (!atlas.isReady()) return;
      const layout = width < COMPACT_WIDTH ? "compact" : "wide";
      const field = (fields[layout] ??= createWindField(SEED, PETAL_COUNT[layout]));
      const { storm, eclipse } = readWeather();
      // Petals are mostly drawn smaller than their cell; plain bilinear sampling would fray the edges.
      context.imageSmoothingQuality = "high";
      // Portrait frames would otherwise inherit landscape-sized foreground petals.
      const unit = Math.min(height, width * 1.25);
      clock += delta * gustRate(storm);

      const stamp = (key: PetalKey, size: number, alpha: number) => {
        const slot = atlas.slots.get(key)!;
        context.globalAlpha = alpha;
        context.drawImage(
          atlas.surface,
          slot.x,
          slot.y,
          slot.size,
          slot.size,
          -size / 2,
          -size / 2,
          size,
          size,
        );
      };

      for (const petal of field) {
        const pose = poseAt(petal, clock, storm, eclipse, width / height);
        if (pose.alpha < 0.01) continue;
        const cos = Math.cos(pose.angle) * scale;
        const sin = Math.sin(pose.angle) * scale;
        const fold = Math.max(0.3, Math.abs(pose.facing));
        context.setTransform(
          cos,
          sin,
          -sin * fold,
          cos * fold,
          pose.x * width * scale,
          pose.y * height * scale,
        );
        const face: Face = pose.facing < 0 && petal.band !== "near" ? "under" : "upper";
        const size = pose.size * unit;
        const art = `${petal.band}-${petal.shape}` as const;
        if (pose.crimson < 1) stamp(`${art}-night-${face}`, size, pose.alpha);
        if (pose.crimson > 0) stamp(`${art}-crimson-${face}`, size, pose.alpha * pose.crimson);
      }
    },
  });

  return () => {
    stage?.dispose();
    atlas.dispose();
  };
}
