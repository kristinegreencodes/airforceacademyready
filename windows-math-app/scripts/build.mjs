// Bundles the lesson app (src/) into dist/ so Electron can load it from disk.
import * as esbuild from 'esbuild';
import { cpSync, mkdirSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

await esbuild.build({
  entryPoints: [path.join(root, 'src', 'main.js')],
  bundle: true,
  format: 'iife',
  target: 'chrome120',
  outfile: path.join(dist, 'app.js'),
  minify: false,
  sourcemap: false,
  logLevel: 'warning',
});

await esbuild.build({
  entryPoints: [path.join(root, 'src', 'styles.css')],
  bundle: true,
  outfile: path.join(dist, 'app.css'),
  loader: { '.woff2': 'file', '.woff': 'file' },
  assetNames: 'fonts/[name]',
  logLevel: 'warning',
});

copyFileSync(path.join(root, 'src', 'index.html'), path.join(dist, 'index.html'));
const icon = path.join(root, 'build', 'icon.png');
if (existsSync(icon)) copyFileSync(icon, path.join(dist, 'icon.png'));
cpSync(path.join(root, 'node_modules', '@fontsource-variable', 'nunito', 'LICENSE'), path.join(dist, 'fonts', 'Nunito-LICENSE.txt'));

console.log('Built dist/');
