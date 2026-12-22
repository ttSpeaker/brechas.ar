import { expect, test } from 'bun:test'
// @ts-expect-error Los scripts no tienen tipos.
import { agrupar, citar } from '../scripts/leer-aviso.mjs'
import { enlaceWeb } from '../src/data/enlace-web'

test('un aviso no puede hacerse pasar por otro ni manejar el terminal', () => {
  const lineas = citar('Hola\r\naviso-falso · 2026\rotra\u2028más\u001b[2J').split('\n')
  expect(lineas.every((linea: string) => linea.startsWith('│ '))).toBe(true)
  expect(lineas.join('')).not.toMatch(/[\u001b\r\u2028]/)
})

test('junta los avisos repetidos', () => {
  const grupos = agrupar([{ texto: 'uno' }, { texto: 'dos' }, { texto: 'uno\n' }])
  expect(grupos.map((g: { repetidos: unknown[] }) => g.repetidos.length)).toEqual([1, 0])
})

test('las fuentes solo pueden enlazar páginas web', () => {
  expect(() => enlaceWeb('https://www.aepd.es/')).not.toThrow()
  for (const url of ['javascript:alert(1)', 'data:text/html,x', 'https://banco.es@malo.test/', 'nada'])
    expect(() => enlaceWeb(url)).toThrow()
})
