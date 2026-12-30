/**
 * Build faces for dsh-defend. The host plugin bundle and the public scanner
 * subpath are emitted as separate ESM entries (`lib/index.js` and
 * `lib/detect.js`); `scripts/prepare.mjs` emits the matching declaration tree
 * into `lib/types` through tsc (`tsconfig.json`). Host packages stay external
 * peers, and the scanner entry has no host-package imports at all.
 */

import { defineConfig } from 'tsdown'

export default defineConfig({
  name: 'dsh-defend',
  entry: {
    index: 'src/index.ts',
    detect: 'src/detect/index.ts',
  },
  outDir: 'lib',
  format: ['esm'],
  platform: 'node',
  target: 'es2024',
  dts: false,
  clean: true,
  // ESM output under a "type": "module" package must land on .js, not .mjs.
  fixedExtension: false,
  deps: {
    // No dependency may come in from node_modules: the host half bundles
    // nothing because it needs nothing at runtime beyond node: builtins.
    onlyBundle: [],
    neverBundle: [/^node:/, /^@perrylink\/dsh-core(?:\/|$)/],
  },
})
