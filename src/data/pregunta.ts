import { fecha } from './registro.ts'

export const modeloAepd = 'https://www.argentina.gob.ar/aaip/datospersonales/reclama'
export const modeloSupresion = 'https://www.argentina.gob.ar/aaip/datospersonales/reclama'
export const asunto = 'Solicitud de acceso a mis datos personales (Ley 25.326)'
export const asuntoSupresion = 'Solicitud de supresión de mis datos personales (Ley 25.326)'

const saludo = (entidad?: string, aviso?: string) =>
  `A la persona responsable de protección de datos${entidad ? ' de ' + entidad : ''}:

Me llamo [nombre y apellidos].${aviso ? ` Les escribo por la brecha de seguridad de la que se avisó el ${fecha(aviso)}.` : ''}`

const firma = `Me pueden identificar por este correo. Si necesitan algo más, díganme qué dato. No adjunto copia de mi DNI porque no es necesario para esta solicitud.

Un saludo cordial,
[nombre y apellidos]`

/**
 * Solicitud del derecho de acceso según el artículo 14 de la Ley 25.326 (plazo legal: 10 días corridos).
 */
export function solicitud(entidad?: string, aviso?: string) {
  return `${saludo(entidad, aviso)}

Según el artículo 14 de la Ley 25.326 de Protección de los Datos Personales, solicito que me faciliten gratis y en el plazo de 10 días corridos:

1. Si alguna brecha de seguridad ha afectado a mis datos personales y a cuáles.
2. Una copia de los datos personales que conservan sobre mí en sus registros.
3. Para qué fines los utilizan y con qué terceros o entidades los comparten.
4. Cuánto tiempo los van a conservar.
5. De dónde fueron obtenidos, si no los brindé directamente.

Si una brecha afectó a mis datos, solicito también conocer qué ocurrió con exactitud, qué riesgos implica y qué medidas de seguridad adoptaron para mitigarlos.

${firma}`
}

/** Solicitud del derecho de supresión según el artículo 16 de la Ley 25.326 (plazo legal: 5 días hábiles). */
export function supresion(entidad?: string, aviso?: string) {
  return `${saludo(entidad, aviso)} Ya no soy cliente ni mantengo ninguna relación con ustedes.

Según el artículo 16 de la Ley 25.326 de Protección de los Datos Personales, solicito la supresión total de mis datos personales de sus archivos, por no ser necesarios para los fines que motivaron su recolección, y que me confirmen la supresión en el plazo de 5 días hábiles.

Si una norma legal les obliga a conservar algún dato, solicito indiquen fundamento legal y plazo. Si comunicaron mis datos a terceros, solicito les notifiquen la presente supresión.

${firma}`
}

export const correo = (destino: string, texto: string, tema = asunto) =>
  `mailto:${destino}?subject=${encodeURIComponent(tema)}&body=${encodeURIComponent(texto.replaceAll('\n', '\r\n'))}`
