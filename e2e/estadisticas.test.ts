import { expect, test } from 'bun:test'
import { anuales, descargas, informe } from '../src/data/certar'
import { delServidor } from './navegador'

const suma = (tabla: [string, number][]) => tabla.reduce((total, [, valor]) => total + valor, 0)
const pedir = (ruta: string) => fetch(new URL(ruta, process.env.E2E_URL))

test('los desgloses del último informe suman el total', () => {
  expect(informe.total).toBe(anuales.at(-1)!.total)
  expect(suma(informe.sectores)).toBe(informe.total)
  expect(suma(informe.severidad)).toBe(informe.total)
  expect(suma(informe.tipos)).toBe(informe.total)
})

test('la página de estadísticas muestra las cifras del CERT.ar y ninguna de España', async () => {
  const main = (await delServidor('/estadisticas/')).querySelector('main')!
  expect(main.textContent).toContain('CERT.ar')
  for (const { anio, total } of anuales) {
    expect(main.textContent).toContain(String(anio))
    expect(main.textContent).toContain(String(total))
  }
  expect(main.textContent).not.toMatch(/España|AEPD|Cataluña/)
})

test('la portada resume el informe y enlaza las estadísticas', async () => {
  const contexto = (await delServidor('/')).querySelector('.contexto')!
  expect(contexto.textContent).toContain(String(informe.total))
  expect(contexto.textContent).not.toMatch(/España|AEPD/)
  expect(contexto.querySelector('a[href="/estadisticas/"]')).toBeTruthy()
})

test('las descargas en CSV y JSON tienen las mismas cifras', async () => {
  const json = await (await pedir(descargas.json)).json()
  expect(json.anuales).toEqual(anuales)
  expect(json.fuente).toContain('CERT.ar')
  const lineas = (await (await pedir(descargas.csv)).text()).trim().split('\r\n')
  expect(lineas[0]).toBe('anio,tabla,categoria,incidentes')
  for (const { anio, total } of anuales) expect(lineas).toContain(`${anio},total,Total,${total}`)
  expect(lineas.length).toBe(
    1 + anuales.length + informe.tipos.length + informe.sectores.length + informe.severidad.length,
  )
})
