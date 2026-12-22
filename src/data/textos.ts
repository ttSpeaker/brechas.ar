import { fecha, riesgos, type Brecha, type Resumen } from './registro.ts'
import { sitio } from './sitio.ts'

/** Google puede recortar los títulos y las descripciones más largos. */
export const limites = { titulo: 65, descripcion: 165 }
export const marca = ' · ' + sitio.nombre

/** La primera opción que cabe. Van de la más completa a la más corta. */
const elegir = (maximo: number, ...opciones: string[]) =>
  opciones.find((texto) => texto.length <= maximo) ?? opciones.at(-1)!

/** Añade el nombre de la web solo si cabe: Google ya lo muestra encima del título. */
export const conMarca = (titulo: string) => elegir(limites.titulo, titulo + marca, titulo)

const mesAnio = /* @__PURE__ */ new Intl.DateTimeFormat('es-AR', {
  timeZone: 'UTC',
  month: 'long',
  year: 'numeric',
})

export function tituloBrecha({ nombre, fecha, resumen }: Pick<Resumen, 'nombre' | 'fecha' | 'resumen'>) {
  const anio = fecha.slice(0, 4)
  const conAnio = `Brecha de ${nombre} (${anio}) · ${resumen}`
  if (conAnio.length <= limites.titulo) return conAnio
  const sinAnio = `Brecha de ${nombre} · ${resumen}`
  if (sinAnio.length <= limites.titulo) return sinAnio
  const mes = mesAnio.format(new Date(fecha))
  return elegir(
    limites.titulo,
    `Brecha de datos de ${nombre} (${mes})`,
    `Brecha de ${nombre} (${mes})`,
    `Brecha de ${nombre} (${anio})`,
    `${nombre} (${anio})`,
  )
}

const regexFrases = new Map<number, RegExp>()
/** Las frases enteras que caben en la descripción, si pasan del mínimo de caracteres. */
function frases(texto: string, minimo: number) {
  let patron = regexFrases.get(minimo)
  if (!patron) {
    patron = new RegExp(`^.{${minimo},}[.?!»](?= [\\p{Lu}\\d¿¡«])`, 'u')
    regexFrases.set(minimo, patron)
  }
  // Dos caracteres más para comprobar que tras el punto empieza otra frase.
  const inicio = texto.slice(0, limites.descripcion + 2)
  return inicio.match(patron)?.[0]
}

/** Los hechos completos o, si no caben, sus primeras frases, con el titular delante si hay sitio. */
export function descripcionBrecha({ hechos, titulo }: Pick<Brecha, 'hechos' | 'titulo'>) {
  if (hechos.length <= limites.descripcion) return hechos
  return (
    frases(`${titulo}. ${hechos}`, titulo.length + 2) ??
    frases(hechos, 80) ??
    `${titulo}. Consultá los datos afectados, la respuesta de la entidad y qué podés hacer.`
  )
}

export const tituloEmpresa = (nombre: string) =>
  elegir(
    limites.titulo,
    `Historial de brechas de seguridad de ${nombre}`,
    `Brechas de seguridad de ${nombre}`,
    `${nombre}: brechas`,
  )

const lista = /* @__PURE__ */ new Intl.ListFormat('es')

/** «2 de riesgo alto y 5 de riesgo medio». */
export const porRiesgo = (casos: Pick<Resumen, 'riesgo'>[]) => {
  const conteo = [0, 0, 0, 0]
  for (const c of casos) conteo[riesgos.indexOf(c.riesgo)]++
  const partes: string[] = []
  for (let i = 0; i < riesgos.length; i++)
    if (conteo[i]) partes.push(`${conteo[i]} de riesgo ${riesgos[i].toLowerCase()}`)
  return lista.format(partes)
}

/** Resumen del historial de una empresa. Los casos van del más reciente al más antiguo. */
export function resumirHistorial(nombre: string, casos: Pick<Resumen, 'fecha' | 'riesgo'>[]) {
  const [ultimo] = casos
  const riesgo = ultimo.riesgo.toLowerCase()
  if (casos.length === 1)
    return `${nombre} registra 1 brecha documentada, con aviso del ${fecha(ultimo.fecha)} y riesgo estimado ${riesgo}.`
  const niveles = casos.every((c) => c.riesgo === ultimo.riesgo)
    ? `${casos.length === 2 ? 'ambas' : 'todas'} de riesgo ${riesgo}`
    : porRiesgo(casos)
  return `${nombre} registra ${casos.length} brechas documentadas entre el ${fecha(casos.at(-1)!.fecha)} y el ${fecha(ultimo.fecha)}: ${niveles}.`
}

export function descripcionEmpresa(
  nombre: string,
  casos: Pick<Resumen, 'fecha' | 'riesgo'>[],
  historial = resumirHistorial(nombre, casos),
) {
  return elegir(
    limites.descripcion,
    historial + ' Consultá los datos afectados, las medidas y las fuentes.',
    historial + ' Consultá los datos afectados y las fuentes.',
    historial + ' Consultá las fuentes.',
    historial,
    `${nombre} registra ${casos.length} brechas documentadas, la última del ${fecha(casos[0].fecha)}. Consultá los datos afectados y las fuentes.`,
  )
}
