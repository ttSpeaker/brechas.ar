import { ruta, type Filtros, type Vista } from './filtros.ts'
import { parecidos } from './parecidos.ts'

const entidades: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => entidades[c])

/**
 * Lo que se muestra cuando una búsqueda no encuentra nada. Lo usan la página, la respuesta parcial y
 * el buscador del navegador. `sinFiltros` es el número de brechas que hay al quitar los filtros.
 */
export function sinResultados(
  vista: Vista,
  { q, anio, riesgo, sector, reiteradas }: Filtros,
  empresas: { id: string; nombre: string }[],
  sinFiltros: number,
) {
  const filtrada = !!(anio || riesgo || sector || reiteradas)
  const sugeridas = q && !sinFiltros ? parecidos(q, empresas) : []
  const enlaces = sugeridas.map((e) => `<a href="/empresa/${e.id}/">${esc(e.nombre)}</a>`)
  const lista =
    enlaces.length > 1 ? `${enlaces.slice(0, -1).join(', ')} o ${enlaces.at(-1)}` : (enlaces[0] ?? '')
  const titular = q
    ? `No tenemos ninguna brecha documentada con «${esc(q)}»${filtrada ? ' y estos filtros' : ''}`
    : 'No tenemos ninguna brecha documentada con estos filtros'
  return (
    `<div id="empty"><p class="titular">${titular}</p>` +
    (lista ? `<p class="sugerencia">¿Buscabas ${lista}?</p>` : '') +
    (q && filtrada && sinFiltros
      ? `<p class="sugerencia"><a href="${esc(ruta(vista, { q }))}">Quitar los filtros</a> y ver ${sinFiltros === 1 ? '1 brecha' : sinFiltros + ' brechas'}</p>`
      : '') +
    '<p>Eso no significa que no la haya habido: solo recogemos los casos que hemos podido documentar. ' +
    'Si recibiste un aviso o conocés una fuente, <a href="/avisar/">contanos</a>.</p>' +
    `<p><a href="${ruta(vista)}">Ver todo el registro</a></p></div>`
  )
}
