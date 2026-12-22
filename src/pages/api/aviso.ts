import type { APIRoute } from 'astro'
import { env } from 'cloudflare:workers'
import { entretener, esGuion, permitir } from '../../data/abuso'
import { esPersona } from '../../data/turnstile'

export const prerender = false

const response = (status: number) =>
  new Response(null, { status, headers: { 'Cache-Control': 'no-store' } })
export const ALL: APIRoute = async ({ request, url }) => {
  const { AVISOS, TURNSTILE } = env
  if (request.method !== 'POST') return response(405)
  // El formulario solo funciona en un navegador. A los scripts se les responde lo mismo que si se hubiera
  // guardado, pero tarde y sin guardar nada.
  if (esGuion(request)) {
    await entretener()
    return response(201)
  }
  if (request.headers.get('origin') !== url.origin) return response(403)
  if (request.headers.get('content-type') !== 'application/octet-stream') return response(415)
  // 384 bytes of wrapped key + 12 of IV + 16 of tag + 20–9000 of UTF-8.
  const size = Number(request.headers.get('content-length'))
  if (!Number.isInteger(size) || size < 432 || size > 9412) return response(413)
  const codigo = request.headers.get('x-turnstile')
  if (!codigo || codigo.length > 2048) return response(403)
  try {
    if (!(await permitir(request, 'aviso'))) return response(429)
    const data = await request.arrayBuffer()
    if (data.byteLength !== size) return response(400)
    // El cifrado da un resultado distinto cada vez: dos paquetes iguales son el mismo envío repetido.
    const nombre = 'aviso-' + new Uint8Array(await crypto.subtle.digest('SHA-256', data)).toHex()
    if ((await AVISOS.get(nombre)) !== null) return response(409)
    if (!(await esPersona(codigo, url.hostname, TURNSTILE))) return response(403)
    await AVISOS.put(nombre, new Uint8Array(data).toBase64(), {
      expirationTtl: 30 * 86400,
    })
    return response(201)
  } catch {
    return response(503)
  }
}
