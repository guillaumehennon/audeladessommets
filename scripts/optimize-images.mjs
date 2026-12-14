
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// ========================================
// AU-DELÀ DES SOMMETS
// Automatic image optimization
// Gallery & Equipment
// ========================================

const ROOT = fileURLToPath(new URL('../', import.meta.url));

// ========================================
// CONFIGURATION
// ========================================

const CONFIG = {
  effort: 6,

  extensions: [
    '.jpg',
    '.jpeg',
    '.png',
    '.webp',
    '.tif',
    '.tiff',
    '.avif',
  ],

  collections: [
    {
      id: 'gallery',
      title: 'Galerie photographique',
      input: path.join(ROOT, 'images-originals'),
      output: path.join(ROOT, 'public/img/gallery'),
      maxSize: 2560,
      quality: 88,
      categories: [
        'montagne',
        'faune',
        'flore',
        'architecture',
        'ambiances',
      ],
    },

    {
      id: 'equipment',
      title: 'Equipements et materiel',
      input: path.join(ROOT, 'images-originals/equipment'),
      output: path.join(ROOT, 'public/img/equipment'),
      maxSize: 1200,
      quality: 85,
      categories: [
        'sentiers',
        'gravel-bikepacking',
        'photo-video',
        'van-life',
        'montagne',
      ],
    },

    {
  id: 'articles',
  title: 'Photographies editoriales',
  input: path.join(ROOT, 'images-originals/articles'),
  output: path.join(ROOT, 'public/img/articles'),
  maxSize: 2560,
  quality: 88,
  categories: null,
},
  ],
};

// ========================================
// STATISTICS & OPTIONS
// ========================================

let processed = 0;
let skipped = 0;
let errors = 0;
let originalBytes = 0;
let optimizedBytes = 0;

const force = process.argv.includes('--force');

const selectedCollections = [
  'gallery',
  'equipment',
  'articles',
].filter(id => process.argv.includes(`--${id}`));

// ========================================
// UTILITIES
// ========================================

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
async function getCategories(collection) {

  // Collections avec des categories fixes
  if (Array.isArray(collection.categories)) {
    return collection.categories;
  }

  // Creation des dossiers si necessaire
  await fs.mkdir(collection.input, {
    recursive: true,
  });

  await fs.mkdir(collection.output, {
    recursive: true,
  });

  // Detection automatique des dossiers d'articles
  const entries = await fs.readdir(
    collection.input,
    { withFileTypes: true }
  );

  return entries
    .filter(entry =>
      entry.isDirectory() &&
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.name)
    )
    .map(entry => entry.name)
    .sort();
}
// ========================================
// IMAGE OPTIMIZATION
// ========================================

async function optimizeCategory(collection, category) {

  const inputDir = path.join(
    collection.input,
    category
  );

  const outputDir = path.join(
    collection.output,
    category
  );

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

    const destination = path.join(
      outputDir,
      `${name}.webp`
    );

    const temporary = `${destination}.tmp`;

    const label =
      `${collection.id}/${category}/${name}.webp`;

    try {

      const sourceStat = await fs.stat(source);

      const outputStat = await fs.stat(destination)
        .catch(() => null);

      // Skip images already optimized

      if (
        !force &&
        outputStat &&
        outputStat.size > 0 &&
        outputStat.mtimeMs >= sourceStat.mtimeMs
      ) {
        console.log(`SKIP : ${label}`);
        skipped++;
        continue;
      }

      const metadata = await sharp(source).metadata();

      // Preserve compatible WebP images

      const preserveWebp =
        metadata.format === 'webp' &&
        metadata.width > 0 &&
        metadata.height > 0 &&
        metadata.width <= collection.maxSize &&
        metadata.height <= collection.maxSize &&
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
            width: collection.maxSize,
            height: collection.maxSize,
            fit: 'inside',
            withoutEnlargement: true,
          })
          .toColourspace('srgb')
          .webp({
            quality: collection.quality,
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

      console.log(`OK : ${label}`);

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

// ========================================
// MAIN
// ========================================

async function main() {

  console.log('\nAU-DELA DES SOMMETS');
  console.log('Optimisation des images');
  console.log('--------------------------------');

  for (const collection of CONFIG.collections) {

  if (
    selectedCollections.length > 0 &&
    !selectedCollections.includes(collection.id)
  ) {
    continue;
  }

  console.log(`\n${collection.title}`);
  console.log('--------------------------------');

  const categories = await getCategories(collection);

  if (categories.length === 0) {
    console.log('Aucun dossier a traiter.');
    continue;
  }

  for (const category of categories) {
    await optimizeCategory(collection, category);
  }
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
