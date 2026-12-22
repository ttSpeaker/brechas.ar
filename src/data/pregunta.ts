import { fecha } from './registro.ts'

export const derechosAaip = 'https://www.argentina.gob.ar/aaip/datospersonales/derechos'
export const denunciaAaip =
  'https://www.argentina.gob.ar/servicio/denunciar-incumplimientos-de-la-ley-de-proteccion-de-datos-personales'
export const asunto = 'Solicitud de acceso a mis datos personales'
export const asuntoSupresion = 'Solicitud de supresión de mis datos personales'

const saludo = (entidad?: string, aviso?: string) =>
  `A la persona responsable de protección de datos${entidad ? ' de ' + entidad : ''}:

Me llamo [nombre y apellido].${aviso ? ` Les escribo por la brecha de seguridad de la que se avisó el ${fecha(aviso)}.` : ''}`

const firma = `Si necesitan algo más para verificar mi identidad, díganme qué dato y por qué medio seguro enviarlo.

Saludos,
[nombre y apellido]`

/**
 * Solicitud del derecho de acceso (artículos 14 y 15 de la Ley 25.326). La ley no obliga a avisarles a los
 * afectados por una brecha: por eso el detalle del incidente se pide aparte. Algunos programas de correo
 * cortan los enlaces de más de 2.000 caracteres: `bun run verificar` avisa si se pasa.
 */
export function solicitud(entidad?: string, aviso?: string) {
  return `${saludo(entidad, aviso)}

Según el artículo 14 de la Ley 25.326, pido que me informen gratis y dentro de los 10 días corridos:

1. Todos los datos que tienen sobre mí.
2. De dónde los obtuvieron.
3. Para qué los usan.
4. A quiénes se los cedieron.

Pido también que me digan si una brecha afectó mis datos, cuáles, qué ocurrió y qué medidas tomaron.

${firma}`
}

/** Solicitud del derecho de supresión (artículo 16 de la Ley 25.326), para quien ya no es cliente. */
export function supresion(entidad?: string, aviso?: string) {
  return `${saludo(entidad, aviso)} Ya no soy cliente ni tengo ninguna relación con ustedes.

Según el artículo 16 de la Ley 25.326, pido que supriman mis datos personales dentro de los 5 días hábiles y que me confirmen el resultado.

Si una ley les obliga a conservar alguno, díganme cuál, por qué y hasta cuándo. Si cedieron mis datos, pido que le notifiquen la supresión a quien los recibió.

${firma}`
}

export const correo = (destino: string, texto: string, tema = asunto) =>
  `mailto:${destino}?subject=${encodeURIComponent(tema)}&body=${encodeURIComponent(texto.replaceAll('\n', '\r\n'))}`
