import { sitio } from '../data/sitio'
import type { APIRoute } from 'astro'
import { entretener, esGuion, permitir } from '../data/abuso'
import { ArgumentoInvalido, buscar, herramienta } from '../data/mcp'

export const prerender = false

// Servidor MCP sin sesiones para todas las versiones del protocolo. Desde la 2026-07-28, cada petición
// declara su versión en `_meta` y la repite en las cabeceras. En las anteriores se acuerda con `initialize`.
const actual = '2026-07-28'
const anteriores = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']
const servidor = { name: 'brechas-argentina', title: sitio.nombre, version: '1.0.0' }
const capacidades = { tools: {} }
const campo = (nombre: string) => 'io.modelcontextprotocol/' + nombre
const completoActual = { resultType: 'complete', _meta: { [campo('serverInfo')]: servidor } }
const cacheableActual = { ...completoActual, ttlMs: 3_600_000, cacheScope: 'public' }
const descubrirActual = { ...cacheableActual, supportedVersions: [actual], capabilities: capacidades }
const listaActual = { ...cacheableActual, tools: [herramienta] }
const listaAnterior = { tools: [herramienta] }
const maxBytesCuerpo = 65_536

// El registro es público y no hay credenciales: también puede consultarse desde otras webs.
const headers = {
  'Access-Control-Allow-Origin': '*',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}
const preflight = {
  ...headers,
  'Access-Control-Allow-Methods': 'POST',
  'Access-Control-Allow-Headers': '*, Authorization',
  'Access-Control-Max-Age': '86400',
}

/** Error del protocolo, con su código JSON-RPC y su estado HTTP. */
class Fallo extends Error {
  constructor(
    readonly code: number,
    message: string,
    readonly status = 200,
    readonly data?: object,
  ) {
    super(message)
  }
}

async function llamar(params: any, request: Request, site: URL) {
  if (params?.name !== herramienta.name) throw new Fallo(-32602, 'Unknown tool')
  const argumentos = params.arguments ?? {}
  if (typeof argumentos !== 'object' || Array.isArray(argumentos))
    throw new Fallo(-32602, 'arguments must be an object')
  // Los errores se devuelven como resultado: el modelo lee el motivo y puede corregir la búsqueda.
  const error = (text: string) => ({ isError: true, content: [{ type: 'text', text }] })
  try {
    if (!(await permitir(request, 'mcp'))) {
      // Consultar con curl es legítimo: solo se frena a quien ya ha pasado el límite.
      if (esGuion(request)) await entretener()
      return error('Too many searches. Wait a minute and try again.')
    }
    const datos = await buscar(argumentos, site)
    return { structuredContent: datos, content: [{ type: 'text', text: JSON.stringify(datos) }] }
  } catch (motivo) {
    if (motivo instanceof ArgumentoInvalido) return error(motivo.message)
    return error('The register is not available right now. Try again later.')
  }
}

const decodificador = new TextDecoder()

/** Valor de una cabecera. Los que no caben en ASCII llegan como =?base64?…?= */
function cabecera(request: Request, nombre: string) {
  const valor = request.headers.get(nombre)
  const base64 = valor?.match(/^=\?base64\?(.*)\?=$/)?.[1]
  if (base64 === undefined) return valor
  try {
    return decodificador.decode(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)))
  } catch {
    return null
  }
}

async function responderActual(method: string, params: any, request: Request, site: URL) {
  const version = params?._meta?.[campo('protocolVersion')]
  const cliente = params?._meta?.[campo('clientCapabilities')]
  const coincide = (nombre: string, valor: unknown) => {
    if (cabecera(request, nombre) !== valor)
      throw new Fallo(-32020, `Header mismatch: ${nombre} must match the request body`, 400)
  }
  if (typeof version !== 'string')
    throw new Fallo(-32602, `Missing _meta field: ${campo('protocolVersion')}`, 400)
  coincide('MCP-Protocol-Version', version)
  if (version !== actual)
    throw new Fallo(-32022, 'Unsupported protocol version', 400, {
      supported: [actual],
      requested: version,
    })
  if (typeof cliente !== 'object' || cliente === null)
    throw new Fallo(-32602, `Missing _meta field: ${campo('clientCapabilities')}`, 400)
  coincide('Mcp-Method', method)
  if (method === 'tools/call') coincide('Mcp-Name', params.name ?? null)

  if (method === 'server/discover') return descubrirActual
  if (method === 'tools/list') return listaActual
  if (method === 'tools/call') return { ...completoActual, ...(await llamar(params, request, site)) }
  throw new Fallo(-32601, 'Method not found', 404)
}

async function responderAnterior(method: string, params: any, request: Request, site: URL) {
  if (method === 'initialize') {
    const pedida = params?.protocolVersion
    return {
      protocolVersion: anteriores.includes(pedida) ? pedida : anteriores[0],
      capabilities: capacidades,
      serverInfo: servidor,
    }
  }
  const version = request.headers.get('mcp-protocol-version')
  if (version && !anteriores.includes(version))
    throw new Fallo(
      -32600,
      `Unsupported protocol version. Supported: ${[actual, ...anteriores].join(', ')}`,
      400,
    )
  if (method === 'ping') return {}
  if (method === 'tools/list') return listaAnterior
  if (method === 'tools/call') return llamar(params, request, site)
  throw new Fallo(-32601, 'Method not found')
}

/** Respuesta a un mensaje, o undefined si es una notificación o una respuesta, que no la esperan. */
async function atender(mensaje: any, request: Request, site: URL) {
  const { jsonrpc, id, method, params } = mensaje ?? {}
  const conId = typeof id === 'string' || typeof id === 'number'
  try {
    const esRespuesta = mensaje?.result !== undefined || mensaje?.error !== undefined
    if (jsonrpc !== '2.0' || (typeof method !== 'string' && !esRespuesta))
      throw new Fallo(-32600, 'Invalid JSON-RPC message', 400)
    if (id === undefined || esRespuesta) return
    if (!conId) throw new Fallo(-32600, 'Invalid request id', 400)
    const declara = params?._meta?.[campo('protocolVersion')] !== undefined
    const usaActual = request.headers.get('mcp-protocol-version') === actual && method !== 'initialize'
    const responder = declara || usaActual ? responderActual : responderAnterior
    const result = await responder(method, params, request, site)
    return { status: 200, cuerpo: { jsonrpc: '2.0', id, result } }
  } catch (motivo) {
    if (!(motivo instanceof Fallo)) throw motivo
    const { status, code, message, data } = motivo
    return { status, cuerpo: { jsonrpc: '2.0', id: conId ? id : null, error: { code, message, data } } }
  }
}

/** Lee el cuerpo JSON con límite real de bytes aunque llegue como Transfer-Encoding: chunked. */
async function leerJsonLimitado(request: Request, limite: number) {
  const lector = request.body?.getReader()
  if (!lector) throw new SyntaxError('Empty body')
  const trozos: Uint8Array[] = []
  let total = 0
  try {
    for (;;) {
      const { done, value } = await lector.read()
      if (done) break
      total += value.byteLength
      if (total > limite) {
        await lector.cancel()
        throw new Fallo(413, 'Request too large', 413)
      }
      trozos.push(value)
    }
  } finally {
    lector.releaseLock()
  }
  const bytes = new Uint8Array(total)
  let offset = 0
  for (const t of trozos) {
    bytes.set(t, offset)
    offset += t.byteLength
  }
  return JSON.parse(decodificador.decode(bytes))
}

export const ALL: APIRoute = async ({ request, site }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: preflight })
  if (request.method !== 'POST')
    return new Response(null, { status: 405, headers: { ...headers, Allow: 'POST, OPTIONS' } })
  const rechazar = (status: number, code: number, message: string) =>
    Response.json({ jsonrpc: '2.0', id: null, error: { code, message } }, { status, headers })
  if (Number(request.headers.get('content-length')) > maxBytesCuerpo)
    return rechazar(413, -32600, 'Request too large')
  let mensaje
  try {
    mensaje = await leerJsonLimitado(request, maxBytesCuerpo)
  } catch (motivo) {
    if (motivo instanceof Fallo && motivo.status === 413)
      return rechazar(413, -32600, 'Request too large')
    return rechazar(400, -32700, 'Invalid JSON')
  }

  if (Array.isArray(mensaje)) {
    // Los lotes solo existen hasta la versión 2025-03-26, que aún no enviaba la cabecera.
    const version = request.headers.get('mcp-protocol-version')
    if ((version && version > '2025-03-26') || !mensaje.length || mensaje.length > 10)
      return rechazar(400, -32600, 'Send a single message per request')
    const resultados = await Promise.all(mensaje.map((uno) => atender(uno, request, site!)))
    const respuestas = resultados.flatMap((respuesta) => (respuesta ? [respuesta.cuerpo] : []))
    return respuestas.length
      ? Response.json(respuestas, { headers })
      : new Response(null, { status: 202, headers })
  }
  const respuesta = await atender(mensaje, request, site!)
  return respuesta
    ? Response.json(respuesta.cuerpo, { status: respuesta.status, headers })
    : new Response(null, { status: 202, headers })
}
