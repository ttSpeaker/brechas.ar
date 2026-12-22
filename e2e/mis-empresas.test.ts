import { beforeAll, expect, test } from 'bun:test'
import { $, abrir, escribir, hasta } from './navegador'

beforeAll(() => abrir('/mis-empresas/'))

test('añade una empresa y la guarda solo en el navegador', async () => {
  escribir($<HTMLInputElement>('#empresa'), 'despegar')
  const anadir = await hasta(() =>
    document.querySelector<HTMLElement>('#resultados [data-anadir="despegar"]'),
  )
  // Pedir los logos revelaría al servidor qué empresas busca o ha marcado cada persona.
  expect(document.querySelectorAll('#resultados img')).toHaveLength(0)
  anadir.click()
  expect(localStorage.getItem('mis-empresas')).toBe('["despegar"]')
  expect($('#estado').textContent).toBe('Despegar está en tu lista.')
  expect($('#lista').hidden).toBe(false)
  expect($('#casos a').getAttribute('href')).toStartWith('/brecha/despegar-')
  expect(document.querySelectorAll('#lista img')).toHaveLength(0)
})

test('quitarla vacía la lista', () => {
  $('[data-quitar="despegar"]').click()
  expect(localStorage.getItem('mis-empresas')).toBeNull()
  expect($('#lista').hidden).toBe(true)
})
