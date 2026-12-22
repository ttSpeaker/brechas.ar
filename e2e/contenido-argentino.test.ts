import { expect, test } from 'bun:test'
import { datosConGuia } from '../src/data/guias'
import { guias } from '../src/data/guias-textos'
import { correo, solicitud, supresion } from '../src/data/pregunta'
import { delServidor } from './navegador'

const texto = (dato: keyof typeof guias) => JSON.stringify(guias[dato])
const espanol =
  /AEPD|INCIBE|\bBOE\b|Guardia Civil|Policía Nacional|Banco de España|CIRBE|ASNEF|\bIBAN\b|\bNIE\b|RGPD|Cl@ve|\b017\b|Lista Robinson/
// Formas de tú que no coinciden con las de vos.
const tuteo =
  /\b(puedes|tienes|quieres|eres|debes|necesitas|encuentras|prefieres|elige|escribe|comprueba|desconfía|cuéntanos|avísanos|haz|pulses|contigo|móvil|ordenador)\b/i

test('las guías y las solicitudes no citan organismos ni leyes de España', () => {
  for (const dato of Object.keys(guias) as (keyof typeof guias)[]) {
    expect(texto(dato)).not.toMatch(espanol)
    expect(texto(dato)).not.toMatch(tuteo)
  }
  expect(solicitud('Entidad', '2026-12-01') + supresion()).not.toMatch(espanol)
})

test('hay una guía de CBU, CVU y alias en lugar de la de IBAN', () => {
  expect(datosConGuia.cbu.ruta).toBe('/guias/cbu/')
  expect('iban' in datosConGuia).toBe(false)
})

test('la guía de DNI manda a la Central de Deudores y a los informes comerciales', () => {
  expect(texto('dni')).toContain('https://www.bcra.gob.ar/situacion-crediticia/')
  expect(texto('dni')).toContain('Veraz')
})

test('las guías de CBU y tarjeta dan los plazos argentinos', () => {
  expect(texto('cbu')).toContain('30 días corridos')
  expect(texto('tarjeta')).toContain('30 días de recibido')
  for (const dato of ['cbu', 'tarjeta'] as const) expect(texto(dato)).toContain('10 días hábiles')
})

test('las solicitudes usan la Ley 25.326 y entran en un enlace de correo', () => {
  expect(solicitud()).toContain('artículo 14 de la Ley 25.326')
  expect(solicitud()).toContain('10 días corridos')
  expect(supresion()).toContain('artículo 16 de la Ley 25.326')
  expect(supresion()).toContain('5 días hábiles')
  expect(correo('datos@entidad.example', solicitud('Entidad', '2026-12-01')).length).toBeLessThan(2000)
})

test('las páginas de ayuda no usan el tuteo ni recursos de España', async () => {
  for (const ruta of [
    '/guias/',
    '/guias/dni/',
    '/avisar/',
    '/mis-empresas/',
    '/plazos/',
    '/criterios/',
    '/aviso-legal/',
  ]) {
    const pagina = await delServidor(ruta)
    const main = (pagina.querySelector('main') ?? pagina.body).textContent!
    expect(ruta + ': ' + (main.match(tuteo)?.[0] ?? '')).toBe(ruta + ': ')
    expect(ruta + ': ' + (main.match(/\b017\b|RGPD|AEPD|INCIBE/)?.[0] ?? '')).toBe(ruta + ': ')
  }
})
