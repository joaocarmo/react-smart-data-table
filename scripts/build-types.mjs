import { readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = 'dist'
const name = 'react-smart-data-table'

renameSync(join(dist, 'index.d.ts'), join(dist, `${name}.d.ts`))

// Consumers cannot resolve the style imports: the build merges the styles into one file
for (const file of readdirSync(dist, { recursive: true })) {
  if (!file.endsWith('.d.ts')) continue
  const path = join(dist, file)
  const source = readFileSync(path, 'utf8')
  const stripped = source.replace(/^import '[^']+\.css';\n/gm, '')
  if (stripped !== source) writeFileSync(path, stripped)
}

// TypeScript reads the .d.ts files as CommonJS, which matches the UMD build.
// The ES build needs an ES module entry, where the default export is the component.
writeFileSync(
  join(dist, `${name}.d.mts`),
  `import cjs = require('./${name}.js')
export default cjs.default
export * from './${name}.js'
`,
)
