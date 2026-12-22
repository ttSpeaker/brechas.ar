/**
 * Incidentes que registró el CERT.ar, el equipo nacional de respuesta. Se publican una vez por año en PDF.
 * Para sumar un informe, agregá el año a `anuales`, reemplazá `informe` y corré `bun run e2e`, que
 * comprueba que los desgloses sumen el total.
 */
const archivos = 'https://www.argentina.gob.ar/sites/default/files/'
const pdf = {
  2023: archivos + '2024/05/informe_2023_del_cert.ar_.pdf',
  2024: archivos + '2025/07/informe_cert-ar_2024.pdf',
  2025: archivos + '2026/09/informe_cert_2025.pdf',
}

/** El informe de 2023 también da los totales de 2021 y 2022. */
export const anuales = [
  { anio: 2021, total: 591, url: pdf[2023] },
  { anio: 2022, total: 335, url: pdf[2023] },
  { anio: 2023, total: 379, url: pdf[2023] },
  { anio: 2024, total: 438, url: pdf[2024] },
  { anio: 2025, total: 520, url: pdf[2025] },
]

export const informe = {
  anio: 2025,
  total: 520,
  url: pdf[2025],
  /** El informe detalla los seis tipos más frecuentes: «Otros tipos» es la diferencia con el total. */
  tipos: [
    ['Phishing', 211],
    ['Compromiso de cuenta', 150],
    ['Acceso no autorizado a la información', 48],
    ['Modificación no autorizada de la información', 38],
    ['Spam', 22],
    ['Ransomware', 10],
    ['Otros tipos', 41],
  ] as [string, number][],
  sectores: [
    ['Estado', 254],
    ['Finanzas', 127],
    ['Otros', 71],
    ['Salud', 37],
    ['Transportes', 14],
    ['TIC', 6],
    ['Alimentación', 4],
    ['Energía', 3],
    ['Hídrico', 3],
    ['Químico', 1],
  ] as [string, number][],
  severidad: [
    ['Crítica', 52],
    ['Alta', 430],
    ['Media', 38],
    ['Baja', 0],
  ] as [string, number][],
}

export const fuente = 'Equipo de Respuesta ante Emergencias Informáticas Nacional (CERT.ar)'
/** Licencia de los contenidos de argentina.gob.ar. */
export const licencia = 'https://creativecommons.org/licenses/by/4.0/deed.es'
export const descargas = { csv: '/datos/incidentes-certar.csv', json: '/datos/incidentes-certar.json' }

const campo = (valor: string | number) =>
  /[",\r\n]/.test(String(valor)) ? `"${String(valor).replaceAll('"', '""')}"` : valor

export function csv() {
  const detalle = (['tipos', 'sectores', 'severidad'] as const).flatMap((tabla) =>
    informe[tabla].map(([nombre, valor]) => [informe.anio, tabla, nombre, valor]),
  )
  const filas = [
    ['anio', 'tabla', 'categoria', 'incidentes'],
    ...anuales.map(({ anio, total }) => [anio, 'total', 'Total', total]),
    ...detalle,
  ]
  return filas.map((fila) => fila.map(campo).join(',')).join('\r\n') + '\r\n'
}

export const json = () => JSON.stringify({ fuente, licencia, anuales, informe }, null, 2)
