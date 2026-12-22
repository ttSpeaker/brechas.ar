import { Resolver } from 'node:dns/promises'
import { setTimeout as wait } from 'node:timers/promises'

import { ejecutarCf } from './cf.mjs'
import { config } from './config.mjs'
import { sitio } from '../src/data/sitio.ts'
const { zona, namespace, regla } = config
if (!zona || !namespace || !regla) throw Error('Completa config.local.json para activar el correo')
const { dominio } = sitio
// El DNS local puede recordar durante un rato que no había registros MX.
const dns = new Resolver()
dns.setServers(['1.1.1.1', '8.8.8.8'])
const vigilar = process.argv.includes('--esperar')
const fin = Date.now() + 24 * 60 * 60 * 1000
function cf(...args) {
  const out = ejecutarCf(args, {
    encoding: 'utf8',
    timeout: 45000,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  return out.trim() ? JSON.parse(out) : null
}
const routing = (...args) => cf('email-routing', ...args, '--zone', zona)
async function activar() {
  const zone = cf('zones', 'list', '--name', dominio).find((z) => z.id === zona)
  if (zone?.status !== 'active') return 'Zona pendiente'
  const rules = routing('rules', 'list-account')
  if (
    !rules.some(
      (r) =>
        r.id === regla &&
        r.enabled &&
        r.matchers[0].value === sitio.correo &&
        // El Worker de brechas-avisos o, si está desactivado, el reenvío al buzón.
        ['worker', 'forward'].includes(r.actions[0].type),
    )
  )
    return 'Revisar la regla antes de activar'
  const settings = routing('settings', 'get')
  if (!settings.enabled) {
    const records = cf('dns', 'records', 'list', '--zone', zona, '--type', 'MX')
    if (
      records.some((r) => r.name === dominio && !/^route[123]\.mx\.cloudflare\.net\.?$/.test(r.content))
    )
      return 'Hay otros registros MX'
    // Sin --name activa el dominio raíz: la API solo admite subdominios en ese parámetro.
    routing('enable')
  }
  const state = routing('settings', 'get')
  if (!state.enabled || !state.synced) return 'Esperando sincronización de correo'
  const mx = await dns.resolveMx(dominio)
  if (!mx.length || !mx.every((r) => /^route[123]\.mx\.cloudflare\.net\.?$/i.test(r.exchange)))
    return 'Esperando MX públicos'
  cf('kv', 'keys', 'put', 'correo-activo', '--namespace-id', namespace, '--body', '1')
  return 'Correo configurado'
}

do {
  try {
    const status = await activar()
    console.log(new Date().toISOString(), status)
    if (status === 'Correo configurado') process.exit(0)
  } catch (e) {
    console.error(
      new Date().toISOString(),
      e.stderr?.trim() || e.code || e.message || 'No se pudo verificar el correo',
    )
  }
  if (!vigilar) break
  await wait(5 * 60 * 1000)
} while (Date.now() < fin)
process.exitCode = 1
