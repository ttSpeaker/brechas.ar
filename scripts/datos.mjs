// Aplica las migraciones pendientes a la base de datos local o, con --remoto, a la de producción.
// En producción también publica el índice, los detalles y la versión en KV para evitar consultas a D1 en runtime.
// Sin la carpeta migrations, la base de datos local recibe la muestra del registro.
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { config } from './config.mjs'
import { leerRegistro } from './registro.mjs'

const remoto = process.argv.includes('--remoto')
const muestra = !existsSync('migrations')
if (remoto && muestra) throw new Error('Falta la carpeta migrations: la muestra no se publica')
const argumentos = ['exec', 'cf', 'd1', 'migrations', 'apply', config.baseDatos]
if (!remoto) argumentos.push('--local')
if (muestra) argumentos.push('--dir', 'muestra')
console.log('Base de datos ' + (remoto ? 'de producción' : muestra ? 'local con la muestra' : 'local'))
const estado = spawnSync('pnpm', argumentos, { stdio: ['pipe', 'inherit', 'inherit'], input: '\n' }).status ?? 1
process.exitCode = estado

if (remoto && estado === 0 && config.namespace) {
  const sql = "SELECT id || ' ' || applied_at version FROM d1_migrations ORDER BY id DESC LIMIT 1"
  const salida = execFileSync('pnpm', ['exec', 'cf', 'd1', 'query', config.baseDatos, '--sql=' + sql], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  const version = JSON.parse(salida)[0]?.results?.[0]?.version
  if (!version) throw new Error('No se pudo leer la versión de d1_migrations')
  const { brechas, empresas, fuentes } = leerRegistro()
  const slug = (b) => b.empresa + '-' + b.fecha
  const indice = {
    v: version,
    e: empresas.map((e) => [
      e.id,
      e.nombre,
      e.sector,
      e.ibex35,
      e.gran_empresa,
      e.publica,
      e.participacion_publica,
    ]),
    b: brechas.map((b) => [
      b.empresa,
      b.fecha,
      b.riesgo,
      b.resumen,
      b.titulo,
      b.datos,
      b.revision,
      b.revisar,
    ]),
  }
  const detalle = {
    v: version,
    b: brechas.map((b) => [slug(b), b.hechos, b.respuesta, b.consejo]),
    f: fuentes.map((f) => [slug(f), f.titulo, f.url]),
  }
  const carpeta = mkdtempSync(join(tmpdir(), 'brechas-kv-'))
  try {
    const subir = (clave, contenido) => {
      const ruta = join(carpeta, clave.replace(/[^a-z0-9_-]/gi, '_') + '.json')
      writeFileSync(ruta, contenido)
      execFileSync(
        'pnpm',
        ['exec', 'cf', 'kv', 'keys', 'put', clave, '--namespace-id', config.namespace, '--file', ruta],
        { stdio: 'inherit' },
      )
    }
    subir('datos-i:' + version, JSON.stringify(indice))
    subir('datos-d:' + version, JSON.stringify(detalle))
    execFileSync(
      'pnpm',
      [
        'exec',
        'cf',
        'kv',
        'keys',
        'put',
        'datos-version',
        '--namespace-id',
        config.namespace,
        '--body',
        version,
      ],
      { stdio: 'inherit' },
    )
    console.log('Copia publicada en KV: ' + version)
  } finally {
    rmSync(carpeta, { recursive: true, force: true })
  }
}
