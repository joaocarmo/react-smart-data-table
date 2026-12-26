import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

for (const file of readdirSync('dist', { recursive: true })) {
  if (!file.endsWith('.d.ts')) continue
  const path = join('dist', file)
  const source = readFileSync(path, 'utf8')
  const fixed = source
    // Consumers cannot resolve the style imports: the build merges the styles into one file
    .replace(/^import '[^']+\.css';\n/gm, '')
    // Relative imports in ES modules need the file extension
    .replace(/(from |import\()(['"])(\.[^'"]+)\2/g, '$1$2$3.js$2')
  if (fixed !== source) writeFileSync(path, fixed)
}
