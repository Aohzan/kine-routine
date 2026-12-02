import preact from '@preact/preset-vite';
import { defineConfig } from 'vitest/config';
import pkg from './package.json' with { type: 'json' };

export default defineConfig({
  // Served from https://aohzan.github.io/kine-routine/
  base: '/kine-routine/',
  plugins: [preact()],
  define: {
    // semantic-release writes the released version in package.json before the build.
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  build: {
    target: 'es2022',
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    passWithNoTests: true,
  },
});
