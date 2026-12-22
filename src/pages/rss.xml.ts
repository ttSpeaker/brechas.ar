import { sitio } from '../data/sitio'
import type { APIRoute } from 'astro'
import { brechas } from 'virtual:registro-estatico'
import { fecha } from '../data/registro'

export const prerender = true

const entidades: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const escapar = (s: string) => s.replace(/[&<>"]/g, (c) => entidades[c])
const rfc822 = (iso: string) => new Date(iso + 'T00:00:00Z').toUTCString()

export const GET: APIRoute = ({ site }) => {
  const items = brechas
    .toSorted((a, b) => (a.revision < b.revision ? 1 : a.revision > b.revision ? -1 : 0))
    .slice(0, 20)
  // recientesPorRevision ya devuelve las fichas ordenadas por revision DESC.
  const actualizado = items[0]?.revision ?? ''
  const origin = site!.origin
  const home = origin + '/'
  const rssUrl = origin + '/rss.xml'
  const xmlItems = items.map((b) => {
    // pubDate es la última revisión: el texto aclara de cuándo es el aviso y si falta confirmar el alcance.
    const contexto = `Aviso del ${fecha(b.fecha)}.${b.revisar ? ' Alcance por confirmar.' : ''}`
    const link = `${origin}/brecha/${b.slug}/`
    const titulo = escapar(b.titulo)
    const descripcion = escapar(`${b.nombre} · riesgo ${b.riesgo.toLowerCase()}. ${b.resumen}`)
    return `    <item>
      <title>${titulo}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${rfc822(b.revision)}</pubDate>
      <category>${escapar(b.sector)}</category>
      <category>Riesgo ${b.riesgo.toLowerCase()}</category>
      <description>${descripcion}. ${contexto}</description>
    </item>`
  })
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n` +
    `  <channel>\n` +
    `    <title>${sitio.nombre} · Registro de brechas de seguridad</title>\n` +
    `    <link>${home}</link>\n` +
    `    <description>Últimas brechas de seguridad y exposición de datos personales documentadas en Argentina, ordenadas por la última revisión editorial.</description>\n` +
    `    <language>es-AR</language>\n` +
    `    <atom:link href="${rssUrl}" rel="self" type="application/rss+xml" />\n` +
    (actualizado ? `    <lastBuildDate>${rfc822(actualizado)}</lastBuildDate>\n` : '') +
    xmlItems.join('\n') +
    `\n  </channel>\n</rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
