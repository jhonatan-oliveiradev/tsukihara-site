export type AtlasCell<Key extends string> = {
  key: Key;
  size: number;
  paint: (pixels: Uint8ClampedArray, size: number) => void;
};
export type AtlasSlot = { x: number; y: number; size: number };

const GUTTER = 2;

/** Shelf packing, tallest first. Pure, so the memory cost is known before anything is allocated. */
export function packAtlas<Key extends string>(
  cells: readonly Pick<AtlasCell<Key>, "key" | "size">[],
  atlasWidth: number,
) {
  const slots = new Map<Key, AtlasSlot>();
  let x = 0;
  let y = 0;
  let shelf = 0;
  for (const cell of [...cells].sort((a, b) => b.size - a.size)) {
    if (x + cell.size > atlasWidth) {
      x = 0;
      y += shelf + GUTTER;
      shelf = 0;
    }
    slots.set(cell.key, { x, y, size: cell.size });
    x += cell.size + GUTTER;
    shelf = Math.max(shelf, cell.size);
  }
  const height = y + shelf;
  return { slots, width: atlasWidth, height, bytes: atlasWidth * height * 4 };
}

type AtlasOptions<Key extends string> = {
  cells: readonly AtlasCell<Key>[];
  width: number;
  maxBytes: number;
  onReady: () => void;
};

/** Milliseconds of painting per task, so composing artwork never blocks scrolling or input. */
const SLICE_MS = 5;

/** Paints every cell once into a single cached surface, in short slices. */
export function createSurfaceAtlas<Key extends string>(options: AtlasOptions<Key>) {
  const layout = packAtlas(options.cells, options.width);
  if (layout.bytes > options.maxBytes) throw new RangeError("Surface atlas exceeds its budget");

  const surface = document.createElement("canvas");
  surface.width = layout.width;
  surface.height = layout.height;
  const context = surface.getContext("2d");
  const queue = [...options.cells];
  let timer = 0;
  let ready = false;

  const paintSlice = () => {
    if (!context) return;
    const started = performance.now();
    while (queue.length && performance.now() - started < SLICE_MS) {
      const cell = queue.shift()!;
      const slot = layout.slots.get(cell.key)!;
      const image = context.createImageData(cell.size, cell.size);
      cell.paint(image.data, cell.size);
      context.putImageData(image, slot.x, slot.y);
    }
    if (queue.length) {
      timer = window.setTimeout(paintSlice);
      return;
    }
    ready = true;
    options.onReady();
  };
  timer = window.setTimeout(paintSlice);

  return {
    surface,
    slots: layout.slots,
    bytes: layout.bytes,
    isReady: () => ready,
    dispose: () => {
      window.clearTimeout(timer);
      queue.length = 0;
      ready = false;
      surface.width = 0;
      surface.height = 0;
    },
  };
}
