import { defineConfig } from 'tsdown'

export default defineConfig({
  /** Make the built server executable by Node without adding a shebang to the library. */
  banner: ({ fileName }) => (fileName.endsWith('server.js') ? '#!/usr/bin/env node' : undefined),
  fixedExtension: false,
})
