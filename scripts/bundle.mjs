import * as esbuild from 'esbuild';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import { ROOT, isMain, logDetail, formatSize } from './lib.mjs';

const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const STATIC_FILES = ['manifest.json', 'icon.svg'];
const OUTPUT_FILES = ['main.js', 'styles.css', ...STATIC_FILES];

export async function runBundle() {
  await fs.rm(DIST, { recursive: true, force: true });
  await fs.mkdir(DIST, { recursive: true });

  await esbuild.build({
    entryPoints: [path.join(SRC, 'index.js')],
    outfile: path.join(DIST, 'main.js'),
    bundle: true,
    format: 'cjs',
    platform: 'browser',
    target: 'es2020',
    charset: 'utf8',
    legalComments: 'none',
    logLevel: 'silent',
  });

  await fs.copyFile(path.join(SRC, 'styles.css'), path.join(DIST, 'styles.css'));

  for (const name of STATIC_FILES) {
    await fs.copyFile(path.join(ROOT, name), path.join(DIST, name));
  }

  const stat = await fs.stat(path.join(DIST, 'main.js'));
  return { size: stat.size, files: OUTPUT_FILES };
}

if (isMain(import.meta.url)) {
  runBundle()
    .then(({ size, files }) => {
      console.log('构建完成：dist');
      logDetail(`dist/main.js ${formatSize(size)}`);
      logDetail(`已打包：${files.join('、')}`);
    })
    .catch((error) => {
      console.error('构建失败：', error);
      process.exitCode = 1;
    });
}
