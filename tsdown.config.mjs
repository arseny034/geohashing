import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  outDir: 'lib',
  tsconfig: 'tsconfig.build.json',
  target: 'es2015',
  dts: true,
  sourcemap: true,
  minify: true,
  clean: true,
  fixedExtension: false,
});
