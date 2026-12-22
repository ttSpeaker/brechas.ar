import { sitio } from './sitio'
import { leerDetalles, leerIndice, type Entrada } from './almacen'
import { normalizar } from './busqueda'
import type { Riesgo } from './registro'

const niveles = { low: 'Bajo', medium: 'Medio', high: 'Alto', very_high: 'Muy alto' } as const
type Nivel = keyof typeof niveles
const nombres = Object.keys(niveles) as Nivel[]
const nivelInverso: Record<Riesgo, Nivel> = {
  Bajo: 'low',
  Medio: 'medium',
  Alto: 'high',
  'Muy alto': 'very_high',
}

const texto = { type: 'string' }
const dia = { type: 'string', format: 'date' }
const busqueda = { type: 'string', minLength: 1, maxLength: 100 }
const objeto = <T extends Record<string, object>>(
  properties: T,
  required = Object.keys(properties),
) => ({
  type: 'object',
  properties,
  required,
  additionalProperties: false,
})

export const herramienta = {
  name: 'search_breaches',
  title: 'Search public breach notices',
  description: `Search the public ${sitio.nombre} register of documented data breaches affecting people in Argentina. Combine optional filters and get the full notices with their public sources, newest notice first. Notice text and source titles are in their original language. The register covers a selection of publicly documented incidents.`,
  inputSchema: objeto(
    {
      company: { ...busqueda, description: 'Part of a company or organisation name.' },
      dateFrom: { ...dia, description: 'Earliest notice or publication date, inclusive (YYYY-MM-DD).' },
      dateTo: { ...dia, description: 'Latest notice or publication date, inclusive (YYYY-MM-DD).' },
      risk: {
        type: 'string',
        enum: nombres,
        description: `Editorial risk level estimated by ${sitio.nombre}.`,
      },
      affectedData: {
        ...busqueda,
        description:
          'Text in the published description of affected data. Use Spanish terms such as DNI, CBU or historia clínica.',
      },
      limit: {
        type: 'integer',
        minimum: 1,
        maximum: 20,
        default: 5,
        description: 'Maximum number of full notices to return.',
      },
      offset: {
        type: 'integer',
        minimum: 0,
        default: 0,
        description: 'Number of matching notices to skip. Use nextOffset from the previous result.',
      },
    },
    [],
  ),
  outputSchema: objeto({
    notices: {
      type: 'array',
      items: objeto({
        url: texto,
        company: texto,
        notifiedOn: { ...dia, description: 'Date of the documented notice or publication.' },
        risk: { type: 'string', enum: nombres },
        dataSummary: texto,
        title: texto,
        scopePending: {
          type: 'boolean',
          description: 'The register marks the scope of the data exposure as pending confirmation.',
        },
        whatHappened: texto,
        affectedData: texto,
        response: texto,
        advice: texto,
        sources: {
          type: 'array',
          items: objeto({
            title: texto,
            url: {
              type: ['string', 'null'],
              description:
                'Null when the source is an email sent to customers and not published online.',
            },
          }),
        },
      }),
    },
    nextOffset: { type: ['integer', 'null'] },
  }),
  annotations: { readOnlyHint: true, openWorldHint: true },
}

/** Argumentos que no cumplen el esquema. El mensaje se devuelve al cliente. */
export class ArgumentoInvalido extends Error {}

function leer(argumentos: Record<string, unknown>) {
  const exigir = (valido: boolean, mensaje: string) => {
    if (!valido) throw new ArgumentoInvalido(mensaje)
  }
  for (const nombre of Object.keys(argumentos))
    exigir(Object.hasOwn(herramienta.inputSchema.properties, nombre), `Unknown argument: ${nombre}.`)

  const buscado = (nombre: string) => {
    const valor = argumentos[nombre]
    if (valor === undefined) return ''
    const limpio = typeof valor === 'string' && valor.length <= 100 ? normalizar(valor) : ''
    exigir(limpio !== '', `${nombre} must be search text of 1 to 100 characters.`)
    return limpio
  }
  const fecha = (nombre: string) => {
    const valor = argumentos[nombre]
    if (valor === undefined) return undefined
    const iso = typeof valor === 'string' && /^\d{4}-\d\d-\d\d$/.test(valor) ? valor : ''
    const real = new Date(iso)
    // Date acepta días como el 30 de febrero y los pasa al mes siguiente.
    exigir(
      !Number.isNaN(real.getTime()) && real.toISOString().startsWith(iso),
      `${nombre} must be a valid date (YYYY-MM-DD).`,
    )
    return iso
  }
  const entero = (nombre: string, defecto: number, minimo: number, maximo: number) => {
    const valor = argumentos[nombre] ?? defecto
    exigir(
      Number.isSafeInteger(valor) && (valor as number) >= minimo && (valor as number) <= maximo,
      `${nombre} must be an integer from ${minimo} to ${maximo}.`,
    )
    return valor as number
  }

  const { risk } = argumentos
  exigir(
    risk === undefined || nombres.includes(risk as Nivel),
    `risk must be one of: ${nombres.join(', ')}.`,
  )
  const filtros = {
    empresa: buscado('company'),
    datos: buscado('affectedData'),
    desde: fecha('dateFrom'),
    hasta: fecha('dateTo'),
    riesgo: risk === undefined ? undefined : niveles[risk as Nivel],
    limite: entero('limit', 5, 1, 20),
    salto: entero('offset', 0, 0, 100_000),
  }
  const { desde, hasta } = filtros
  exigir(!desde || !hasta || desde <= hasta, 'dateFrom must be on or before dateTo.')
  return filtros
}

// Caché perezosa por ficha de los textos normalizados usados en búsquedas MCP.
const nombresNorm = new WeakMap<Entrada, string>()
const datosNorm = new WeakMap<Entrada, string>()
const nombreDe = (b: Entrada) => {
  let valor = nombresNorm.get(b)
  if (valor === undefined) nombresNorm.set(b, (valor = normalizar(b.nombre)))
  return valor
}
const datosDe = (b: Entrada) => {
  let valor = datosNorm.get(b)
  if (valor === undefined) datosNorm.set(b, (valor = normalizar(b.resumen + '\n' + b.datos)))
  return valor
}

export async function buscar(argumentos: Record<string, unknown>, site: URL) {
  const { empresa, datos, desde, hasta, riesgo, limite, salto } = leer(argumentos)
  const { brechas } = await leerIndice()
  const fin = salto + limite
  const pagina: Entrada[] = []
  let coincidencias = 0
  let hayMas = false

  // brechas está ordenado por fecha DESC: corta en cuanto baja de «desde» o ya sabe si hay página siguiente.
  for (const b of brechas) {
    if (desde && b.fecha < desde) break
    if (hasta && b.fecha > hasta) continue
    if (riesgo && b.riesgo !== riesgo) continue
    if (empresa && !nombreDe(b).includes(empresa)) continue
    if (datos && !datosDe(b).includes(datos)) continue
    if (coincidencias >= salto && coincidencias < fin) pagina.push(b)
    else if (coincidencias === fin) {
      hayMas = true
      break
    }
    coincidencias++
  }

  const detalles = pagina.length ? (await leerDetalles()).porSlug : undefined
  const origin = site.origin
  return {
    notices: pagina.map((b) => {
      const detalle = detalles!.get(b.slug)!
      return {
        url: `${origin}/brecha/${b.slug}/`,
        company: b.nombre,
        notifiedOn: b.fecha,
        risk: nivelInverso[b.riesgo],
        dataSummary: b.resumen,
        title: b.titulo,
        scopePending: b.revisar !== null,
        whatHappened: detalle.hechos,
        affectedData: b.datos,
        response: detalle.respuesta,
        advice: detalle.consejo,
        sources: detalle.fuentes.map(([title, url]) => ({ title, url: url || null })),
      }
    }),
    nextOffset: hayMas ? fin : null,
  }
}
