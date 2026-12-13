import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// ========================================
// AU-DELÀ DES SOMMETS
// Registre automatique des dimensions
// ========================================

const ROOT = fileURLToPath(
  new URL('../', import.meta.url)
);

const PUBLIC = path.join(ROOT, 'public');
const INPUT = path.join(PUBLIC, 'img');

const OUTPUT = path.join(
  ROOT,
  'src/lib/generated/image-manifest.json'
);

const EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.avif',
]);

async function scanDirectory(directory) {
  const entries = await fs.readdir(directory, {
    withFileTypes: true,
  });

  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...await scanDirectory(fullPath));
    } else if (
      entry.isFile() &&
      EXTENSIONS.has(
        path.extname(entry.name).toLowerCase()
      )
    ) {
      files.push(fullPath);
    }
  }

  return files;
}

async function main() {
  console.log('\nAU-DELA DES SOMMETS');
  console.log('Registre des dimensions');
  console.log('--------------------------------');

  const files = await scanDirectory(INPUT);
  const manifest = {};

  for (const file of files.sort()) {
    const metadata = await sharp(file).metadata();

    if (!metadata.width || !metadata.height) {
      throw new Error(
        `Dimensions introuvables : ${file}`
      );
    }

    const rotated = [5, 6, 7, 8].includes(
      metadata.orientation
    );

    const url = '/' + path
      .relative(PUBLIC, file)
      .split(path.sep)
      .join('/');

    manifest[url] = {
      width: rotated
        ? metadata.height
        : metadata.width,

      height: rotated
        ? metadata.width
        : metadata.height,
    };

    console.log(
      `${url} : ` +
      `${manifest[url].width} x ` +
      `${manifest[url].height} px`
    );
  }

  await fs.mkdir(path.dirname(OUTPUT), {
    recursive: true,
  });

  const content =
    JSON.stringify(manifest, null, 2) + '\n';

  const previous = await fs.readFile(
    OUTPUT,
    'utf8'
  ).catch(error => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });

  if (previous !== content) {
    await fs.writeFile(
      `${OUTPUT}.tmp`,
      content,
      'utf8'
    );

    await fs.rename(`${OUTPUT}.tmp`, OUTPUT);

    console.log('\nRegistre actualise.');
  } else {
    console.log('\nRegistre deja a jour.');
  }

  console.log('--------------------------------');
  console.log(`Images repertoriees : ${files.length}`);
  console.log('Erreurs : 0');
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});