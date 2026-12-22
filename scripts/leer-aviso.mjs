// Los avisos los escribe cualquiera: aquí se tratan solo como texto.

/** Sin caracteres de control ni invisibles, que pueden manejar el terminal u ocultar texto. */
export const limpiar = (texto) =>
  texto
    .replace(/\r\n?/g, '\n')
    .replace(/[^\P{C}\n\t]|[\u2028\u2029\uFE00-\uFE0F\u{E0100}-\u{E01EF}]/gu, '')

/** Cada línea lleva una marca: así el texto no puede hacerse pasar por otro aviso ni por el programa. */
export const citar = (texto) =>
  limpiar(texto)
    .split('\n')
    .map((linea) => '│ ' + linea)
    .join('\n')

/** Junta los avisos con el mismo texto, que suelen ser envíos automáticos. */
export function agrupar(avisos) {
  const grupos = new Map()
  for (const aviso of avisos) {
    const clave = limpiar(aviso.texto).trim()
    const grupo = grupos.get(clave)
    if (grupo) grupo.repetidos.push(aviso)
    else grupos.set(clave, { ...aviso, repetidos: [] })
  }
  return [...grupos.values()]
}
