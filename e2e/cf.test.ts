import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { raiz } from './navegador'

// En Windows, bunx y cf son .cmd que execFileSync y spawnSync no encuentran: como si no estuvieran en el PATH.
test('los scripts lanzan cf aunque ni bun ni cf estén en el PATH', () => {
  const { stdout, exitCode } = Bun.spawnSync(
    [
      Bun.which('node')!,
      '-e',
      "import('./scripts/cf.mjs').then((m) => process.stdout.write(m.ejecutarCf(['--version'])))",
    ],
    { cwd: raiz, env: { PATH: '' } },
  )
  const { version } = JSON.parse(readFileSync(join(raiz, 'node_modules/cf/package.json'), 'utf8'))
  expect(exitCode).toBe(0)
  expect(stdout.toString().trim()).toBe(version)
})

test('ningún script lanza bunx, npx, pnpm ni cf por su nombre', () => {
  const carpeta = join(raiz, 'scripts')
  const porNombre = readdirSync(carpeta).filter((archivo) =>
    /(execFileSync|spawnSync|execSync|spawn|execFile|exec)\(\s*['"`](bunx?|pnpm|npx|npm|cf)\b/.test(
      readFileSync(join(carpeta, archivo), 'utf8'),
    ),
  )
  expect(porNombre).toEqual([])
})
