import { beforeAll, expect, test } from 'bun:test'
import { $, abrir, escribir, hasta } from './navegador'

// Cada despliegue borra los archivos del anterior: la página abierta antes pide un motor que ya no existe.
beforeAll(() =>
  abrir('/brechas/', (codigo) =>
    codigo.replace(/registro-motor\.[\w-]+\.js/, 'registro-motor.borrado.js'),
  ),
)

test('si tras un despliegue ya no está el motor, la búsqueda va al servidor', async () => {
  const enviadas: string[] = []
  const buscador = $<HTMLFormElement>('#buscador')
  buscador.submit = () => enviadas.push(new URLSearchParams(new FormData(buscador) as never).get('q')!)
  escribir($<HTMLInputElement>('#buscar'), 'despegar')
  expect(await hasta(() => enviadas[0])).toBe('despegar')
})
