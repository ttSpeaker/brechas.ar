import { readFileSync } from 'node:fs'
import { conCuenta, config } from './scripts/config.mjs'
import { bindings, defineConfig, exports } from 'cf/config'

// Se lee sin importarlo: en desarrollo, el plugin de Cloudflare bloquea los archivos que importa esta
// configuración, y las páginas también lo usan.
const { dominio } = JSON.parse(readFileSync('src/data/dominio.json', 'utf8'))

if (conCuenta && dominio.endsWith('.example'))
  throw new Error('Definí el dominio en src/data/dominio.json antes de desplegar')

export default defineConfig({
  accountId: config.accountId,
  worker: {
    name: 'brechas-argentina',
    entrypoint: './src/worker.ts',
    compatibilityDate: '2026-12-10',
    domains: config.zona ? [dominio] : [],
    workersDev: config.workersDevTemporal === true,
    previewUrls: false,
    observability: { enabled: false },
    assets: { runWorkerFirst: ['/api/*', '/mcp', '/mcp/'] },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ id: config.baseDatos }),
      AVISOS: bindings.kv({ id: config.namespace }),
      TURNSTILE: bindings.secret(),
    },
    exports: { Limite: exports.durableObject({ storage: 'sqlite' }) },
  },
})
