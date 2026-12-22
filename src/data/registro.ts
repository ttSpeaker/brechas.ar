export const riesgos = ['Muy alto', 'Alto', 'Medio', 'Bajo'] as const
export type Riesgo = (typeof riesgos)[number]

/** Columnas de la empresa que deciden sus etiquetas. */
export interface Distintivos {
  /** Empresa pública, organismo público o null si es privada. */
  publica: 'empresa' | 'organismo' | null
}
export interface Resumen extends Distintivos {
  empresa: string
  nombre: string
  fecha: string
  riesgo: Riesgo
  resumen: string
  titulo: string
  datos: string
  /** Día en que hay que volver a mirar el caso, o null si el alcance está claro. */
  revisar: string | null
}
export interface Brecha extends Resumen {
  hechos: string
  respuesta: string
  consejo: string
  revision: string
  fuentes: [string, string][]
}
export interface Sancion {
  empresa: string
  fecha: string
  autoridad: string
  tipo: 'multa' | 'apercibimiento' | 'suspension' | 'clausura'
  /** Multa en pesos, sin actualizar, o null si no consta. */
  importe: number | null
  nota: string | null
  expediente: string | null
  url: string | null
}
export interface Empresa extends Distintivos {
  id: string
  nombre: string
  brechas: number
  ultima: string
}

/** Casos que destaca la portada: los de mayor riesgo entre los más recientes. */
export const graves = { riesgos: ['Muy alto', 'Alto'], dias: 30, cantidad: 4 } as const

export const slug = (b: Pick<Resumen, 'empresa' | 'fecha'>) => b.empresa + '-' + b.fecha
export const original = (id: string) => '/logos/' + id + '.png'
export const miniatura = (id: string) => '/logos/' + id + '.avif'
// Crear un formateador cuesta más que usarlo, y cada lista escribe cientos de fechas.
const formato = (month: 'short' | 'long') =>
  new Intl.DateTimeFormat('es-AR', { timeZone: 'UTC', day: 'numeric', month, year: 'numeric' })
// PURE los deja fuera del JavaScript del buscador, que no escribe fechas.
const largo = /* @__PURE__ */ formato('long')
const corto = /* @__PURE__ */ formato('short')
export const fecha = (iso: string, corta = false) => (corta ? corto : largo).format(new Date(iso))
