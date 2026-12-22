import { describe, expect, test } from 'bun:test'
import { claveIp } from '../src/data/ip'

// La cuenta local dura un minuto: con otra IP, repetir las pruebas no hereda la de antes.
const ip = '2001:db8:' + crypto.randomUUID().slice(9, 18).replace('-', ':') + '::1'
const url = (ruta: string) => process.env.E2E_URL + ruta
const navegador = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/143.0.0.0 Safari/537.36'
const avisar = (agente: string) =>
  Bun.fetch(url('/api/aviso'), {
    method: 'POST',
    headers: {
      Origin: process.env.E2E_URL!,
      'Content-Type': 'application/octet-stream',
      'User-Agent': agente,
      'CF-Connecting-IP': ip,
      'X-Turnstile': 'XXXX.DUMMY.TOKEN.XXXX',
    },
    // Distinto cada vez: los avisos repetidos se rechazan.
    body: crypto.getRandomValues(new Uint8Array(500)),
  }).then((r) => r.status)
/** Si la respuesta no ha llegado en segundo y medio. */
const espera = (peticion: Promise<unknown>) =>
  Promise.race([peticion.then(() => false), Bun.sleep(1500).then(() => true)])

describe('límite por IP', () => {
  test('una ráfaga simultánea de avisos solo guarda cinco', async () => {
    const estados = await Promise.all(Array.from({ length: 21 }, () => avisar(navegador)))
    expect(estados.filter((estado) => estado === 201)).toHaveLength(5)
    expect(estados.filter((estado) => estado === 429)).toHaveLength(16)
  })

  test('curl se queda esperando al enviar un aviso', async () => {
    expect(await espera(avisar('curl/7.88.1'))).toBe(true)
  })

  test('/mcp admite 30 búsquedas aunque se hayan agotado los avisos', async () => {
    const buscar = (agente: string) =>
      Bun.fetch(url('/mcp'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': agente,
          'CF-Connecting-IP': ip,
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'tools/call',
          params: { name: 'search_breaches', arguments: { company: 'despegar' } },
        }),
      }).then(async (r) => ((await r.json()) as any).result.isError === true)
    const primera = await buscar('curl/7.88.1')
    const resto = await Promise.all(Array.from({ length: 34 }, () => buscar(navegador)))
    expect(primera).toBe(false)
    expect(resto.filter((rechazada) => rechazada)).toHaveLength(5)
    expect(await espera(buscar('curl/7.88.1'))).toBe(true)
  })

  test('/api/correo admite 30 consultas y después responde 429', async () => {
    const estados = await Promise.all(
      Array.from({ length: 33 }, () =>
        Bun.fetch(url('/api/correo'), {
          headers: { 'User-Agent': navegador, 'CF-Connecting-IP': ip },
        }).then((r) => r.status),
      ),
    )
    expect(estados.filter((estado) => estado === 200)).toHaveLength(30)
    expect(estados.filter((estado) => estado === 429)).toHaveLength(3)
  })
})

test('las IPv6 de una misma conexión comparten cuenta', () => {
  expect(claveIp('2001:db8:1:2::1')).toBe('2001:db8:1:2')
  expect(claveIp('2001:0DB8:0001:0002:aaaa:bbbb:cccc:dddd')).toBe('2001:db8:1:2')
  expect(claveIp('2001:db8::1')).toBe('2001:db8:0:0')
  expect(claveIp('2001:db8:1:3::1')).not.toBe(claveIp('2001:db8:1:2::1'))
  expect(claveIp('::ffff:192.0.2.1')).toBe('192.0.2.1')
  expect(claveIp('192.0.2.1')).toBe('192.0.2.1')
  expect(claveIp(null)).toBe('local')
})
