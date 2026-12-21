import * as datos from './consultas'
import { cabecera, describir, ruta, type Filtros, type Vista } from './filtros'
import {
  fecha,
  miniatura,
  original,
  riesgos,
  slug,
  type Distintivos,
  type Empresa,
  type Resumen,
} from './registro'
import { sinResultados } from './sin-resultados'
import { conMarca } from './textos'

const entidadesHtml: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
}
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => entidadesHtml[c])

const iconoUse = (name: string, size: number) =>
  `<svg aria-hidden="true" width="${size}" height="${size}"><use href="#i-${name}"></use></svg>`

const logoHtml = (id: string, i: number) => {
  const loading = i < 6 ? 'eager' : 'lazy'
  const src = import.meta.env.PROD ? miniatura(id) : original(id)
  return `<img src="${src}" width="28" height="28" decoding="async" loading="${loading}" fetchpriority="low" alt="">`
}

function leyendaHtml(empresas: (Distintivos & { revisar?: string | null })[]) {
  let pendiente = false
  let ibex = false
  let publica = false
  let factura = false
  let participada = false
  for (const e of empresas) {
    if (!pendiente && e.revisar) pendiente = true
    if (!ibex && e.ibex35) ibex = true
    if (!publica && e.publica) publica = true
    if (!factura && e.gran_empresa) factura = true
    if (!participada && e.participacion_publica) participada = true
    if (pendiente && ibex && publica && factura && participada) break
  }
  const items: [string, string][] = []
  if (pendiente) items.push(['pendiente', 'Alcance por confirmar'])
  if (ibex) items.push(['ibex', 'IBEX 35'])
  if (publica) items.push(['publica', 'Sector público'])
  if (factura) items.push(['factura', 'Factura +1.000 M€'])
  if (participada) items.push(['participada', 'Participación pública'])
  if (!items.length) return ''
  return `<ul class="leyenda-lista" aria-hidden="true">${items
    .map(([clase, texto]) => `<li>${iconoUse(clase, 15)}${texto}</li>`)
    .join('')}</ul>`
}

function etiquetasIconosHtml(empresa: Distintivos & { nombre: string }, porConfirmar: boolean) {
  const { nombre, ibex35, gran_empresa, publica, participacion_publica } = empresa
  const partes: string[] = []
  if (porConfirmar)
    partes.push(
      `<span class="icono pendiente" role="img" aria-label="Alcance por confirmar">${iconoUse('pendiente', 17)}</span>`,
    )
  if (ibex35) {
    if (ibex35 === nombre)
      partes.push(
        `<span class="icono ibex-propia" role="img" aria-label="IBEX 35">${iconoUse('ibex', 17)}</span>`,
      )
    else {
      const d = esc(`Pertenece al grupo ${ibex35}, que forma parte del IBEX 35`)
      partes.push(
        `<span class="icono" role="img" aria-label="${d}" data-d="${d}">${iconoUse('ibex', 17)}</span>`,
      )
    }
  }
  if (publica) {
    const fija = publica === 'empresa' ? 'publica-empresa' : 'publica-organismo'
    const label = publica === 'empresa' ? 'Empresa pública' : 'Organismo público'
    partes.push(
      `<span class="icono ${fija}" role="img" aria-label="${label}">${iconoUse('publica', 17)}</span>`,
    )
  }
  if (gran_empresa)
    partes.push(
      `<span class="icono factura" role="img" aria-label="Factura +1.000 M€">${iconoUse('factura', 17)}</span>`,
    )
  if (participacion_publica) {
    const d = esc('Participación pública: ' + participacion_publica)
    partes.push(
      `<span class="icono" role="img" aria-label="${d}" data-d="${d}">${iconoUse('participada', 17)}</span>`,
    )
  }
  return partes.length ? `<span class="etiquetas">${partes.join('')}</span>` : ''
}

const riesgoHtml = (nivel: Resumen['riesgo']) =>
  `<span class="risk level${riesgos.indexOf(nivel)}">${nivel}</span>`

/** Respuesta HTML ligera para filtros y búsqueda en vivo (sin Layout, CSS inline ni JSON-LD). */
export async function renderParcial(vista: Vista, filtros: Filtros, url: URL, site: URL) {
  const porEmpresa = vista === 'empresas'
  const [brechas, sectores] = await Promise.all([datos.filtrar(filtros), datos.sectores()])
  const ids = new Set(brechas.map((b) => b.empresa))
  const empresas: Empresa[] = porEmpresa ? await datos.empresas(ids) : []

  const detalle = describir(filtros, vista, sectores)
  const titulo =
    (porEmpresa
      ? 'Empresas con brechas de seguridad'
      : detalle
        ? 'Brechas de seguridad'
        : 'Todas las brechas') +
    (detalle ? ' ' + detalle : porEmpresa ? '' : ' de seguridad') +
    (filtros.q ? ` con «${filtros.q}»` : '')
  const total =
    brechas.length +
    (brechas.length === 1 ? ' brecha en ' : ' brechas en ') +
    ids.size +
    (ids.size === 1 ? ' empresa' : ' empresas')
  const descripcion = `${titulo}: ${total} en Argentina, con ${porEmpresa ? 'el número de casos y la fecha del último aviso de cada una' : 'los datos afectados, la fecha del aviso y las fuentes de cada caso'}.`
  const noindex = !!filtros.q || !brechas.length
  const path = url.pathname.endsWith('/') ? url.pathname : url.pathname + '/'
  const canonical = site.origin + path

  let resultados: string
  if (!brechas.length) {
    const [todas, sinFiltros] = await Promise.all([datos.empresas(), datos.filtrar({ q: filtros.q })])
    resultados = sinResultados(vista, filtros, todas, sinFiltros.length)
  } else if (porEmpresa) {
    const filas = empresas
      .map(
        (e, i) =>
          `<a class="row grid" href="/empresa/${e.id}/"><strong>${logoHtml(e.id, i)}<span class="nombre">${esc(e.nombre)} ${etiquetasIconosHtml(e, false)}</span></strong><span>${e.brechas}</span><time datetime="${e.ultima}">${fecha(e.ultima, true)}</time></a>`,
      )
      .join('')
    resultados = `<div id="empresas">${leyendaHtml(empresas)}<div class="head grid"><span>Empresa</span><span>Brechas</span><span>Último aviso</span></div>${filas}</div>`
  } else {
    const filas = brechas
      .map(
        (b, i) =>
          `<a class="row grid" href="/brecha/${slug(b)}/"><time datetime="${b.fecha}">${fecha(b.fecha, true)}</time><strong>${logoHtml(b.empresa, i)}<span class="nombre">${esc(b.nombre)} ${etiquetasIconosHtml(b, !!b.revisar)}</span></strong><span class="data">${esc(b.resumen)}</span>${riesgoHtml(b.riesgo)}</a>`,
      )
      .join('')
    resultados = `<div id="brechas">${leyendaHtml(brechas)}${cabecera(filtros)}${filas}</div>`
  }

  const head = noindex
    ? `<title>${esc(conMarca(titulo))}</title><meta name="description" content="${esc(descripcion)}"><meta name="robots" content="noindex">`
    : `<title>${esc(conMarca(titulo))}</title><meta name="description" content="${esc(descripcion)}"><link rel="canonical" href="${esc(canonical)}"><meta name="robots" content="max-image-preview:large">`

  const vistas =
    `<nav id="vistas" aria-label="Vista del registro">` +
    `<a href="${esc(ruta('brechas', filtros))}"${vista === 'brechas' ? ' aria-current="true"' : ''}>Brechas <span>${brechas.length}</span></a>` +
    `<a href="${esc(ruta('empresas', { ...filtros, orden: undefined }))}"${vista === 'empresas' ? ' aria-current="true"' : ''}>Empresas <span>${ids.size}</span></a>` +
    `</nav>`

  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8">${head}</head><body><h1 id="titulo">${esc(titulo)}</h1>${vistas}<div id="resultados">${resultados}</div><p class="sr" aria-live="polite" id="total">${esc(total)}</p></body></html>`

  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
