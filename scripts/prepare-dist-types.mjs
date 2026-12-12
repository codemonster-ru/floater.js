import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const commonJs = new URL('cjs/', dist);
await mkdir(commonJs, { recursive: true });
await writeFile(new URL('package.json', commonJs), '{"type":"commonjs"}\n');

for (const filename of await readdir(dist)) {
  if (!filename.endsWith('.d.ts')) continue;

  const esmFile = new URL(filename, dist);
  const declaration = await readFile(esmFile, 'utf8');
  // Node module resolution requires explicit extensions in ESM declarations.
  const nodeDeclaration = declaration.replace(/(from ['"])(\.\.?\/[^'".]+)(['"])/g, '$1$2.js$3');
  await writeFile(esmFile, nodeDeclaration);
  await writeFile(new URL(filename, commonJs), nodeDeclaration);
}
