// Arranca la vista previa de la compilación, que sirve las páginas, los datos y la API local.
import { afterAll } from 'bun:test'
import { existsSync } from 'node:fs'
import { assets, raiz } from './navegador'

if (!existsSync(assets)) throw new Error('No hay compilación: ejecuta antes bun run build')
const libre = Bun.serve({ port: 0, fetch: () => new Response() })
const puerto = String(libre.port)
libre.stop(true)
const servidor = Bun.spawn(
  ['node', 'node_modules/astro/bin/astro.mjs', 'preview', '--ignore-lock', '--port', puerto],
  // En local se usa la clave de prueba de Turnstile; sin esta variable, cada arranque avisa de que falta.
  { cwd: raiz, stdout: 'ignore', env: { ...process.env, TURNSTILE: 'local' } },
)
afterAll(() => servidor.kill())

process.env.E2E_URL = 'http://localhost:' + puerto
// Con el fetch de Bun: el de happy-dom anota cada intento fallido.
const listo = () =>
  Bun.fetch(process.env.E2E_URL + '/robots.txt').then(
    (r) => r.ok,
    () => false,
  )
const limite = Date.now() + 10_000
while (!(await listo())) {
  if (servidor.exitCode !== null || Date.now() > limite)
    throw new Error('La vista previa no ha arrancado en el puerto ' + puerto)
  await Bun.sleep(20)
}
