import { copyFile, mkdir } from 'node:fs/promises';
import { build } from 'esbuild';

const assets = new URL('../docs/assets/', import.meta.url);
const vendor = new URL('../docs/assets/vendor-licenses/', import.meta.url);
await mkdir(vendor, { recursive: true });

await build({
  entryPoints: ['src/floating.js'],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: ['es2020'],
  minify: true,
  legalComments: 'inline',
  outfile: new URL('floating-demo.js', assets).pathname,
});

for (const name of ['dom', 'core', 'utils']) {
  await copyFile(
    new URL(`../node_modules/@floating-ui/${name}/LICENSE`, import.meta.url),
    new URL(`floating-ui-${name}.txt`, vendor),
  );
}
