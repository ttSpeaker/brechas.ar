import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { estilos } from './scripts/estilos.mjs'
import { leerRegistro } from './scripts/registro.mjs'
import { defineConfig, passthroughImageService } from 'astro/config'
import cloudflare from '@astrojs/cloudflare'
import { codigoTransiciones } from './src/data/transiciones.ts'
import { normalizar } from './src/data/busqueda.ts'
import { codigoDatos, leerDatos } from './src/data/guias.ts'
import { riesgos } from './src/data/registro.ts'

const hashTransiciones = 'sha256-' + createHash('sha256').update(codigoTransiciones).digest('base64')

// Expone el registro en compilación solo para páginas prerenderizadas (fichas, empresas, sitemap, RSS y
// el índice estático del buscador): 0 bytes añadidos al Worker en runtime.
function registroEstaticoPlugin() {
  const id = 'virtual:registro-estatico'
  const resuelto = '\0' + id
  let cache
  return {
    name: 'registro-estatico',
    resolveId(origen) {
      if (origen === id) return resuelto
    },
    load(origen) {
      if (origen !== resuelto) return
      if (!cache) {
        const {
          brechas: brechasRaw,
          empresas: empresasRaw,
          fuentes: fuentesRaw,
          origenes,
          sanciones,
        } = leerRegistro()
        const sancionPorSlug = new Map(sanciones.map((s) => [s.empresa + '-' + s.fecha, s]))
        const entidades = new Map(empresasRaw.map((e) => [e.id, e]))
        const fuentesPorSlug = new Map()
        for (const f of fuentesRaw) {
          const k = f.empresa + '-' + f.fecha
          let lista = fuentesPorSlug.get(k)
          if (!lista) fuentesPorSlug.set(k, (lista = []))
          lista.push([f.titulo, f.url])
        }
        const brechas = brechasRaw.map((b) => {
          const e = entidades.get(b.empresa)
          const s = b.empresa + '-' + b.fecha
          return {
            empresa: b.empresa,
            nombre: e.nombre,
            sector: e.sector,
            ibex35: e.ibex35,
            gran_empresa: e.gran_empresa,
            publica: e.publica,
            participacion_publica: e.participacion_publica,
            fecha: b.fecha,
            fechaMs: Date.parse(b.fecha),
            riesgo: b.riesgo,
            resumen: b.resumen,
            titulo: b.titulo,
            hechos: b.hechos,
            datos: b.datos,
            respuesta: b.respuesta,
            consejo: b.consejo,
            revision: b.revision,
            revisar: b.revisar,
            expuestos: leerDatos(b.expuestos),
            incidente: b.incidente,
            deteccion: b.deteccion,
            aviso: b.aviso ?? b.fecha,
            origen: b.origen,
            proveedor_anonimo: b.proveedor_anonimo,
            privacidad: e.privacidad,
            sancion: sancionPorSlug.get(s) ?? null,
            slug: s,
            fuentes: fuentesPorSlug.get(s) ?? [],
          }
        })
        const indiceEmpresa = new Map(empresasRaw.map((e, i) => [e.id, i]))
        const registroCliente = {
          e: empresasRaw.map((e) => [
            e.id,
            e.nombre,
            e.ibex35,
            e.gran_empresa,
            e.publica,
            e.participacion_publica,
            e.sector,
          ]),
          b: brechas.map((b) => [
            indiceEmpresa.get(b.empresa),
            b.fecha,
            riesgos.indexOf(b.riesgo),
            b.resumen,
            normalizar(b.datos + ' ' + b.titulo),
            b.revisar ? 1 : 0,
            codigoDatos(b.expuestos),
          ]),
        }
        cache = `export const brechas = ${JSON.stringify(brechas)};\nexport const empresas = ${JSON.stringify(empresasRaw)};\nexport const origenes = ${JSON.stringify(origenes)};\nexport const registroCliente = ${JSON.stringify(registroCliente)};`
      }
      return cache
    },
  }
}

// Extrae en compilación el resumen (~1,5 KB) que usa la portada para no empaquetar los 77 KB de informes.json en el Worker.
function aepdPortadaPlugin() {
  const id = 'virtual:aepd-portada'
  const resuelto = '\0' + id
  const archivo = resolve('src/data/informes.json')
  return {
    name: 'aepd-portada',
    resolveId(origen) {
      if (origen === id) return resuelto
    },
    load(origen) {
      if (origen !== resuelto) return
      this.addWatchFile(archivo)
      const informes = JSON.parse(readFileSync(archivo, 'utf8'))
      const ultimo = informes[0]
      const unir = (serie, frecuencia) => {
        const unicos = new Map()
        for (const informe of informes)
          for (const [periodo, valor] of Object.entries(informe.evolucion[serie][frecuencia]))
            if (!unicos.has(periodo)) unicos.set(periodo, { periodo, valor })
        return [...unicos.values()].sort((a, b) => a.periodo.localeCompare(b.periodo))
      }
      const notificaciones = {
        mensual: unir('notificaciones', 'mensual'),
        anual: unir('notificaciones', 'anual'),
      }
      const personasMensual = unir('personas', 'mensual')
      const totalAnual = ({ mensual, anual }, year) =>
        anual.find(({ periodo }) => periodo === year)?.valor ??
        mensual
          .filter(({ periodo }) => periodo.startsWith(year))
          .reduce((total, { valor }) => total + valor, 0)
      const mesLargo = new Intl.DateTimeFormat('es-ES', {
        timeZone: 'UTC',
        month: 'long',
        year: 'numeric',
      })
      const soloMes = new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', month: 'long' })
      const fechaDe = (m) => new Date(m + '-01T12:00:00Z')
      const year = ultimo.mes.slice(0, 4)
      const previo = String(Number(year) - 1)
      const totalActual = totalAnual(notificaciones, year)
      const totalPrevio = totalAnual(notificaciones, previo)
      const recibidas = ultimo.entrada.Recibidas
      const anterior = notificaciones.mensual.at(-2)
      const datos = {
        mes: mesLargo.format(fechaDe(ultimo.mes)),
        mesSolo: soloMes.format(fechaDe(ultimo.mes)),
        year,
        previo,
        url: ultimo.url,
        formulario: ultimo.entrada['Formulario en la sede electrónica'],
        recibidas,
        anteriorMesSolo: soloMes.format(fechaDe(anterior.periodo)),
        variacion: recibidas / anterior.valor - 1,
        totalPrevio,
        totalActual,
        veces: totalActual / totalPrevio,
        malintencionado: ultimo.intencion.Malintencionado,
        personasUltimo: personasMensual.at(-1).valor,
        medios: Object.entries(ultimo.medios)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([nombre, valor]) => [nombre.replace('Ciberincidente: ', ''), valor]),
        severidad: Object.entries(ultimo.severidad),
        notificaciones,
      }
      return `export const portadaAepd = ${JSON.stringify(datos)};`
    },
  }
}

// Evita el helper __vitePreload (~1,8 KB) en import() dinámicos del cliente (solo cargan JS puro).
function sinModulePreloadPlugin() {
  return {
    name: 'sin-module-preload',
    configEnvironment(name) {
      if (name === 'client') return { build: { modulePreload: false } }
    },
  }
}

export default defineConfig({
  site: 'https://brechas.ar',
  // No usamos astro:assets en runtime: evita empaquetar el endpoint /_image y ~43 KB muertos en el Worker.
  adapter: cloudflare({ imageService: 'custom' }),
  image: {
    service: passthroughImageService(),
    endpoint: { entrypoint: './src/data/sin-imagen.ts' },
  },
  session: false,
  redirects: {},
  integrations: [
    { name: 'estilos', hooks: { 'astro:build:done': estilos } },
    {
      name: 'tarjetas-sociales',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          const { tarjetas } = await import('./scripts/tarjetas.mjs')
          await tarjetas({ dir })
        },
      },
    },
  ],
  build: { inlineStylesheets: 'never' },
  vite: {
    plugins: [aepdPortadaPlugin(), registroEstaticoPlugin(), sinModulePreloadPlugin()],
    build: { assetsInlineLimit: 0, modulePreload: false },
    define: {
      'import.meta.env.BRECHAS_BUILD': JSON.stringify(Date.now().toString(36)),
      'import.meta.env.BRECHAS_TRANSICIONES_HASH': JSON.stringify(hashTransiciones),
    },
  },
})
