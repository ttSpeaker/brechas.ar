import { expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import clave from '../src/clave.json'
import { sitio } from '../src/data/sitio'
import { assets, delServidor, raiz } from './navegador'

const leer = (ruta: string) => readFileSync(join(raiz, ruta), 'utf8')

test('la clave del buzón no es la de brechas.es', () => {
  const huella = createHash('sha256').update(clave.n).digest('hex').slice(0, 16)
  expect(clave.kty).toBe('RSA')
  // scripts/avisos.mjs espera un bloque RSA de 384 bytes.
  expect(Buffer.from(clave.n, 'base64url').length).toBe(384)
  expect(huella).not.toBe('346bf7d002c9a137')
  expect('d' in clave).toBe(false)
})

test('los archivos estáticos usan el nombre y el dominio del sitio', () => {
  expect(leer('public/robots.txt')).toContain(`Sitemap: https://${sitio.dominio}/sitemap.xml`)
  const manifest = JSON.parse(leer('public/site.webmanifest'))
  expect(manifest.short_name).toBe(sitio.nombre)
  expect(manifest.name).toStartWith(sitio.nombre)
})

test('ninguna página compilada se presenta como brechas.es ni escribe a su buzón', () => {
  const paginas = readdirSync(assets, { recursive: true, encoding: 'utf8' }).filter((f) =>
    /\.(html|js|txt)$/.test(f),
  )
  expect(paginas.length).toBeGreaterThan(0)
  const ajenas = paginas.filter((f) => {
    const texto = readFileSync(join(assets, f), 'utf8')
      .replaceAll('https://github.com/midudev/brechas.es', '')
      .replaceAll('data-origen>brechas.es<', '')
      .replaceAll(', de Miguel Ángel Durán (midudev)', '')
    return /brechas\.es|Miguel Ángel Durán/.test(texto)
  })
  expect(ajenas).toEqual([])
  expect(existsSync(join(assets, 'midudev.webp'))).toBe(false)
})

test('la portada se presenta con el nombre propio y reconoce el proyecto original', async () => {
  const portada = await delServidor('/')
  expect(portada.querySelector('h1')!.textContent).toContain(sitio.nombre)
  expect(portada.title).toContain('Argentina')
  expect(portada.querySelector('.credito')!.innerHTML).toContain('https://github.com/midudev/brechas.es')
})

test('la configuración de Cloudflare no importa archivos del sitio', async () => {
  // En desarrollo, el plugin de Cloudflare no deja leer lo que importa cloudflare.config.ts:
  // si es un archivo de src/, todas las páginas que lo usan responden 500.
  const config = await Bun.file('cloudflare.config.ts').text()
  const importados = new Bun.Transpiler({ loader: 'ts' }).scanImports(config).map(({ path }) => path)
  expect(importados).toContain('cf/config')
  expect(importados.filter((ruta) => ruta.includes('src/'))).toEqual([])
})

test('el README muestra la portada del proyecto', async () => {
  const [, ruta] = (await Bun.file('README.md').text()).match(/^!\[[^\]]+\]\(([^)]+)\)/)!
  expect(await Bun.file(ruta).exists()).toBe(true)
})
