import { expect, test } from 'bun:test'
import { delServidor } from './navegador'

const espanol = /IBEX|AEPD|APDCAT|SEPI|M€|\d €|Ayuntamiento|España|española/

test('el registro solo tiene casos argentinos, sin etiquetas de España', async () => {
  const main = (await delServidor('/brechas/')).querySelector('main')!
  const entidades = [...main.querySelectorAll('#resultados .nombre')].map((n) => n.textContent!.trim())
  expect(entidades).toHaveLength(14)
  for (const nombre of ['Despegar', 'PAMI', 'OSDE', 'Mercado Libre', 'Cencosud', 'Renaper'])
    expect(entidades).toContain(nombre)
  expect(main.textContent).not.toMatch(espanol)
})

test('las sanciones son de la AAIP, en pesos y con su resolución', async () => {
  const main = (await delServidor('/sanciones/')).querySelector('main')!
  expect(main.textContent).toContain('AAIP')
  expect(main.textContent).toMatch(/\$\s*290\.000/)
  expect(main.textContent).not.toMatch(espanol)
  const casos = [...main.querySelectorAll('.filas h3 a')].map((a) => a.getAttribute('href')!)
  expect(casos.map((href) => href.match(/brecha\/([a-z]+)-/)![1]).sort()).toEqual([
    'cencosud',
    'policiafederal',
    'saludsanjuan',
  ])
  expect(main.querySelectorAll('.filas a[href^="https://www.argentina.gob.ar/"]')).toHaveLength(2)
})

test('los criterios explican las etiquetas que se usan', async () => {
  const main = (await delServidor('/criterios/')).querySelector('main')!
  expect(main.textContent).toContain('Organismo público')
  expect(main.textContent).toContain('Alcance por confirmar')
  expect(main.textContent).not.toMatch(/IBEX|M€|SEPI|Renfe|Duns/)
})

test('sin proveedores documentados, la página lo dice en lugar de mostrar listas vacías', async () => {
  const main = (await delServidor('/proveedores/')).querySelector('main')!
  expect(main.textContent).toContain('Todavía no documentamos')
  expect(main.querySelectorAll('ol')).toHaveLength(0)
})
