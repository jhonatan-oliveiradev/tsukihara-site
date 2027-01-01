// Gera public/mobile/** a partir de src/content/mobile-images.json ({ "/caminho.webp": largura }).
// Parte do PNG original quando ele existe, para não comprimir duas vezes.
import { access, mkdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const widths = JSON.parse(
  await readFile(path.join(root, "src/content/mobile-images.json"), "utf8"),
);
const exists = (file) =>
  access(file).then(
    () => true,
    () => false,
  );

let full = 0;
let mobile = 0;
for (const [src, width] of Object.entries(widths)) {
  const served = path.join(root, "public", src);
  const master = served.replace(/\.webp$/, ".png");
  const target = path.join(root, "public/mobile", src);
  await mkdir(path.dirname(target), { recursive: true });
  await sharp((await exists(master)) ? master : served)
    .resize({ width, withoutEnlargement: true, kernel: "lanczos3" })
    .webp({ quality: 88, alphaQuality: 100, smartSubsample: true, effort: 5 })
    .toFile(target);
  full += (await stat(served)).size;
  mobile += (await stat(target)).size;
}
const mb = (bytes) => `${(bytes / 1e6).toFixed(1)} MB`;
console.log(`${Object.keys(widths).length} imagens: ${mb(full)} -> ${mb(mobile)}`);
