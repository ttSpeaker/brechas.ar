import { env, waitUntil } from 'cloudflare:workers'
import { entretener, esGuion, permitir } from '../../data/abuso'

export const prerender = false

let cache: { activo: boolean; expira: number } | undefined

export async function GET({ request, url }: { request: Request; url: URL }) {
  // Si falla la cuenta, se responde igual: aquí solo se dice si el correo está activo.
  if (!(await permitir(request, 'correo').catch(() => true))) {
    if (esGuion(request)) await entretener()
    return new Response(null, { status: 429, headers: { 'Cache-Control': 'no-store' } })
  }
  const ahora = Date.now()
  if (!cache || ahora >= cache.expira) {
    const edge = (caches as unknown as { default: Cache }).default
    const clave = url.origin + '/api/correo'
    const guardada = await edge.match(clave)
    if (guardada) {
      const { activo } = (await guardada.json()) as { activo: boolean }
      cache = { activo, expira: activo ? Infinity : ahora + 900_000 }
    } else {
      const activo = (await env.AVISOS.get('correo-activo', { cacheTtl: 3600 })) === '1'
      // Una vez activado el buzón de correo, no vuelve atrás: 0 lecturas KV adicionales en este isolate.
      cache = { activo, expira: activo ? Infinity : ahora + 900_000 }
      waitUntil(
        edge.put(
          clave,
          Response.json({ activo }, { headers: { 'Cache-Control': 'public, s-maxage=900' } }),
        ),
      )
    }
  }
  return Response.json(
    { activo: cache.activo },
    { headers: { 'Cache-Control': 'public, max-age=300, s-maxage=900, stale-while-revalidate=3600' } },
  )
}
