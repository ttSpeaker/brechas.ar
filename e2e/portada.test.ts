import { beforeAll, expect, spyOn, test } from 'bun:test'
import { $, abrir, escribir, hasta } from './navegador'

beforeAll(() => abrir('/'))

test('el buscador abre el listado con los filtros en la URL canónica', () => {
  const ir = spyOn(location, 'assign').mockImplementation(() => {})
  const anio = $<HTMLSelectElement>('#year').options[1].value
  $<HTMLInputElement>('#buscar').value = '  Despegar '
  $<HTMLSelectElement>('#year').value = anio
  $<HTMLSelectElement>('#risk').value = 'alto'
  $<HTMLFormElement>('#buscador').requestSubmit()
  expect(ir).toHaveBeenCalledWith(`/brechas/${anio}/riesgo-alto/?q=Despegar`)
  ir.mockRestore()
})

const filas = () =>
  [...document.querySelectorAll('#resultados a.row')].map((a) => a.getAttribute('href'))

test('al escribir filtra la lista y cambia la URL; al borrar o volver repone la portada', async () => {
  const buscar = $<HTMLInputElement>('#buscar')
  const ultimas = filas()
  const vistas = $('#vistas').textContent
  const titulo = document.title
  const comoAlPrincipio = () => {
    expect(filas()).toEqual(ultimas)
    expect($('#vistas').textContent).toBe(vistas)
    expect(document.title).toBe(titulo)
    expect($('.todas').hidden).toBe(false)
  }
  buscar.value = ''
  $<HTMLSelectElement>('#year').value = ''
  $<HTMLSelectElement>('#risk').value = ''

  escribir(buscar, 'despegar')
  await hasta(() => location.pathname + location.search === '/brechas/?q=despegar')
  expect(filas().length).toBeGreaterThan(0)
  expect(filas().every((href) => href!.includes('despegar'))).toBe(true)
  expect($('.todas').hidden).toBe(true)

  $('#borrar').click()
  await hasta(() => location.pathname + location.search === '/')
  comoAlPrincipio()

  escribir(buscar, 'despegar')
  await hasta(() => location.search === '?q=despegar')
  history.back()
  await hasta(() => location.pathname === '/' && !buscar.value)
  comoAlPrincipio()
})

test('el contexto aclara que no todos los incidentes son brechas de datos', () => {
  expect($('.contexto .entradilla').textContent).toMatch(/No todos son brechas de\s+datos personales/)
})
