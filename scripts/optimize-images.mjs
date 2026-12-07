
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// ========================================
// AU-DELÀ DES SOMMETS
// Automatic photography optimization
// ========================================

const ROOT = fileURLToPath(new URL('../', import.meta.url));

const CONFIG = {
  input: path.join(ROOT, 'images-originals'),
  output: path.join(ROOT, 'public/img/gallery'),
  maxSize: 2560,
  quality: 88,
  effort: 6,
  categories: [
    'montagne',
    'faune',
    'flore',
    'architecture',
    'ambiances',
  ],
  extensions: [
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.tif',
  '.tiff',
  '.avif',
],
};

let processed = 0;
let skipped = 0;
let errors = 0;
let originalBytes = 0;
let optimizedBytes = 0;

const force = process.argv.includes('--force');

function formatSize(bytes) {
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(2)} Mo`
    : `${(bytes / 1024).toFixed(1)} Ko`;
}

function slugify(name) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function optimizeCategory(category) {
  const inputDir = path.join(CONFIG.input, category);
  const outputDir = path.join(CONFIG.output, category);

  await fs.mkdir(inputDir, { recursive: true });
  await fs.mkdir(outputDir, { recursive: true });

  const files = await fs.readdir(inputDir, {
    withFileTypes: true,
  });

  const names = new Set();

  for (const file of files) {
    if (!file.isFile()) continue;

    const extension = path.extname(file.name).toLowerCase();

    if (!CONFIG.extensions.includes(extension)) continue;

    const name = slugify(path.parse(file.name).name);

    if (!name || names.has(name)) {
      console.error(`Nom invalide ou doublon : ${file.name}`);
      errors++;
      continue;
    }

    names.add(name);

    const source = path.join(inputDir, file.name);
    const destination = path.join(outputDir, `${name}.webp`);
    const temporary = `${destination}.tmp`;

    try {
      const sourceStat = await fs.stat(source);
      const outputStat = await fs.stat(destination).catch(() => null);

      if (
        !force &&
        outputStat &&
        outputStat.size > 0 &&
        outputStat.mtimeMs >= sourceStat.mtimeMs
      ) {
        console.log(`SKIP : ${category}/${name}.webp`);
        skipped++;
        continue;
      }

      const metadata = await sharp(source).metadata();

const preserveWebp =
  metadata.format === 'webp' &&
  metadata.width > 0 &&
  metadata.height > 0 &&
  metadata.width <= CONFIG.maxSize &&
  metadata.height <= CONFIG.maxSize &&
  metadata.space === 'srgb' &&
  (!metadata.orientation || metadata.orientation === 1) &&
  (!metadata.pages || metadata.pages === 1) &&
  !metadata.exif &&
  !metadata.xmp &&
  !metadata.iptc &&
  !metadata.icc;

let result;

if (preserveWebp) {
  await fs.copyFile(source, temporary);

  result = {
    width: metadata.width,
    height: metadata.height,
    size: sourceStat.size,
  };

  console.log('  WebP conserve sans recompression');

} else {
  result = await sharp(source)
    .rotate()
    .resize({
      width: CONFIG.maxSize,
      height: CONFIG.maxSize,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .toColourspace('srgb')
    .webp({
      quality: CONFIG.quality,
      effort: CONFIG.effort,
    })
    .toFile(temporary);
}

      await fs.rename(temporary, destination);

      originalBytes += sourceStat.size;
      optimizedBytes += result.size;
      processed++;

      const reduction = (
        (1 - result.size / sourceStat.size) * 100
      ).toFixed(1);

      console.log(`OK : ${category}/${name}.webp`);
      console.log(
        `  ${result.width} x ${result.height} px`
      );
      console.log(
        `  ${formatSize(sourceStat.size)} -> ${formatSize(result.size)}`
      );
      console.log(`  Reduction : ${reduction}%`);

    } catch (error) {
      errors++;
      await fs.rm(temporary, { force: true });
      console.error(`ERROR : ${file.name}`);
      console.error(error.message);
    }
  }
}

async function main() {
  console.log('\nAU-DELA DES SOMMETS');
  console.log('Optimisation des photographies');
  console.log('--------------------------------');

  for (const category of CONFIG.categories) {
    await optimizeCategory(category);
  }

  console.log('\n--------------------------------');
  console.log(`Images optimisees : ${processed}`);
  console.log(`Images deja a jour : ${skipped}`);
  console.log(`Erreurs : ${errors}`);
  console.log(`Poids original : ${formatSize(originalBytes)}`);
  console.log(`Poids optimise : ${formatSize(optimizedBytes)}`);

  if (originalBytes > 0) {
    const reduction = (
      (1 - optimizedBytes / originalBytes) * 100
    ).toFixed(1);

    console.log(`Reduction totale : ${reduction}%`);
  }

  if (errors > 0) process.exitCode = 1;
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
