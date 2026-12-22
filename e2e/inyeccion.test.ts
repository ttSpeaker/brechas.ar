import { beforeAll, expect, test } from 'bun:test'
import { $, abrir, delServidor, escribir, hasta } from './navegador'

const ataque = `"'><img src=x onerror=alert(1)><script>alert(1)</script>`

beforeAll(() => abrir('/brechas/'))

function sinInyectar(raiz: ParentNode) {
  expect($('#titulo', raiz).textContent).toContain(ataque)
  expect(raiz.querySelector('[onerror], img[src="x"]')).toBeNull()
  expect([...raiz.querySelectorAll('script')].some((s) => s.textContent === 'alert(1)')).toBe(false)
}

test('una búsqueda con código se muestra como texto en el navegador y en el Worker', async () => {
  escribir($<HTMLInputElement>('#buscar'), ataque)
  await hasta(() => !!location.search)
  await hasta(() => $('#titulo').textContent!.includes('alert'))
  sinInyectar(document)
  sinInyectar(await delServidor('/brechas/?q=' + encodeURIComponent(ataque)))
})

test('la API rechaza lo que no sale del formulario', async () => {
  const url = process.env.E2E_URL + '/api/aviso'
  const enviar = (headers: Record<string, string>, body: BodyInit = new Uint8Array(500)) =>
    Bun.fetch(url, { method: 'POST', headers, body }).then((res) => res.status)
  const tipo = { 'Content-Type': 'application/octet-stream' }
  const origen = { Origin: process.env.E2E_URL! }
  expect(await enviar(tipo)).toBe(403)
  expect(await enviar({ ...tipo, Origin: 'https://malo.test' })).toBe(403)
  expect(await enviar({ ...origen, 'Content-Type': 'text/html' })).toBe(415)
  expect(await enviar({ ...origen, ...tipo }, new Uint8Array(10))).toBe(413)
  expect(await enviar({ ...origen, ...tipo })).toBe(403)
  expect(await enviar({ ...origen, ...tipo }, new Uint8Array(9413))).toBe(413)
  expect((await Bun.fetch(url)).status).toBe(405)
})

test('un aviso repetido se rechaza aunque traiga una comprobación válida', async () => {
  const cuerpo = crypto.getRandomValues(new Uint8Array(500))
  const enviar = () =>
    Bun.fetch(process.env.E2E_URL + '/api/aviso', {
      method: 'POST',
      headers: {
        Origin: process.env.E2E_URL!,
        'Content-Type': 'application/octet-stream',
        'X-Turnstile': 'XXXX.DUMMY.TOKEN.XXXX',
      },
      body: cuerpo,
    }).then((res) => res.status)
  expect(await enviar()).toBe(201)
  expect(await enviar()).toBe(409)
})
