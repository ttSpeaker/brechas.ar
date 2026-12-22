import { sitio } from './data/sitio'
import type { RegistroCliente } from 'virtual:registro-estatico'
import {
  cabecera,
  clave,
  claveSector,
  describir,
  leer,
  ordenar,
  ruta,
  type Filtros,
  type Orden,
  type Vista,
} from './data/filtros'
import { fecha, miniatura, original, riesgos, type Distintivos, type Riesgo } from './data/registro'
import { contiene, normalizar, palabras } from './data/busqueda'
import { sinResultados } from './data/sin-resultados'

const buscador = document.querySelector<HTMLFormElement>('#buscador')!
const campo = <T extends HTMLElement>(id: string) => buscador.querySelector<T>('#' + id)!
const buscar = campo<HTMLInputElement>('buscar')
const filtrar = campo('filtrar')
const panel = campo('filtros')
const filtrosSelect = [...panel.querySelectorAll<HTMLSelectElement>('select')]
const year = campo<HTMLSelectElement>('year')
const risk = campo<HTMLSelectElement>('risk')
const sector = campo<HTMLSelectElement>('sector')
const reiteradas = campo<HTMLInputElement>('repite')

const entidadesHtml: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => entidadesHtml[c])
const marca = ' · ' + sitio.nombre
const conMarca = (titulo: string) => ((titulo + marca).length <= 65 ? titulo + marca : titulo)
const iconoUse = (name: string, size: number) =>
  `<svg aria-hidden="true" width="${size}" height="${size}"><use href="#i-${name}"></use></svg>`
const logoHtml = (id: string, i: number) =>
  `<img src="${import.meta.env.PROD ? miniatura(id) : original(id)}" width="28" height="28" decoding="async" loading="${i < 6 ? 'eager' : 'lazy'}" fetchpriority="low" alt="">`

interface EntidadLocal extends Distintivos {
  id: string
  nombre: string
  brechas: number
  ultima: string
}

interface BrechaLocal extends Distintivos {
  empresa: string
  nombre: string
  fecha: string
  riesgo: Riesgo
  riesgoIdx: number
  /** Clave del sector, como en la URL. */
  sector: string
  resumen: string
  revisar: boolean
  texto: string
}

interface DatosLocales {
  brechas: BrechaLocal[]
  empresasOrdenadas: EntidadLocal[]
  repetidas: Set<string>
  sectores: string[]
}

let promesaDatos: Promise<DatosLocales | null> | undefined

// Carga del índice estático (/datos/registro.json, 0 invocaciones de Worker) en paralelo al módulo.
function cargarDatos(): Promise<DatosLocales | null> {
  if (!promesaDatos) {
    promesaDatos = fetch(`/datos/registro.json?v=${import.meta.env.BRECHAS_BUILD}`)
      .then((res) => (res.ok ? (res.json() as Promise<RegistroCliente>) : null))
      .then((raw) => {
        if (!raw) return null
        const conteo = new Int32Array(raw.e.length)
        const ultima = new Array<string>(raw.e.length).fill('')
        const clavesSector = raw.e.map((e) => claveSector(e[3]))
        const brechas: BrechaLocal[] = new Array(raw.b.length)
        for (let i = 0; i < raw.b.length; i++) {
          const [ei, fechaIso, riesgoIdx, resumen, extraNorm, revisar] = raw.b[i]
          const [id, nombre, publica] = raw.e[ei]
          conteo[ei]++
          if (!ultima[ei]) ultima[ei] = fechaIso
          brechas[i] = {
            empresa: id,
            nombre,
            publica,
            fecha: fechaIso,
            riesgo: riesgos[riesgoIdx],
            riesgoIdx,
            sector: clavesSector[ei],
            resumen,
            revisar: !!revisar,
            texto: `${normalizar(`${nombre} ${id} ${resumen}`)} ${extraNorm}`,
          }
        }
        const repetidas = new Set<string>()
        const empresasOrdenadas: EntidadLocal[] = []
        const alfabetico = new Intl.Collator('es').compare
        for (let i = 0; i < raw.e.length; i++) {
          if (!conteo[i]) continue
          const [id, nombre, publica] = raw.e[i]
          if (conteo[i] > 1) repetidas.add(id)
          empresasOrdenadas.push({
            id,
            nombre,
            publica,
            brechas: conteo[i],
            ultima: ultima[i],
          })
        }
        empresasOrdenadas.sort((a, b) => alfabetico(a.nombre, b.nombre))
        return { brechas, empresasOrdenadas, repetidas, sectores: [...new Set(raw.e.map((e) => e[3]))] }
      })
      .catch(() => {
        promesaDatos = undefined
        return null
      })
  }
  return promesaDatos
}

// Empieza a descargar el JSON en cuanto se importa este módulo.
void cargarDatos()

function leyendaHtml(lista: (Distintivos & { revisar?: boolean })[]) {
  const items: [string, string][] = []
  if (lista.some((e) => e.revisar)) items.push(['pendiente', 'Alcance por confirmar'])
  if (lista.some((e) => e.publica)) items.push(['publica', 'Sector público'])
  if (!items.length) return ''
  return `<ul class="leyenda-lista" aria-hidden="true">${items
    .map(([clase, texto]) => `<li>${iconoUse(clase, 15)}${texto}</li>`)
    .join('')}</ul>`
}

function etiquetasIconosHtml({ publica }: Distintivos, porConfirmar: boolean) {
  const partes: string[] = []
  if (porConfirmar)
    partes.push(
      `<span class="icono pendiente" role="img" aria-label="Alcance por confirmar">${iconoUse('pendiente', 17)}</span>`,
    )
  if (publica) {
    const fija = publica === 'empresa' ? 'publica-empresa' : 'publica-organismo'
    const label = publica === 'empresa' ? 'Empresa pública' : 'Organismo público'
    partes.push(
      `<span class="icono ${fija}" role="img" aria-label="${label}">${iconoUse('publica', 17)}</span>`,
    )
  }
  return partes.length ? `<span class="etiquetas">${partes.join('')}</span>` : ''
}

const vistaActual = (): Vista => (new URL(buscador.action).pathname.split('/')[1] as Vista) || 'brechas'

function fijarOrden(orden?: Orden) {
  let hidden = buscador.querySelector<HTMLInputElement>('input[name="orden"]')
  if (orden) {
    if (!hidden) {
      hidden = document.createElement('input')
      hidden.type = 'hidden'
      hidden.name = 'orden'
      buscador.prepend(hidden)
    }
    hidden.value = orden
  } else hidden?.remove()
}

function filtrosFormulario(): Filtros {
  const campos = new FormData(buscador) as unknown as Record<string, string>
  return leer('', new URLSearchParams(campos))!
}

function renderLocal(datos: DatosLocales, vista: Vista, filtros: Filtros) {
  const porEmpresa = vista === 'empresas'
  const buscadas = palabras(filtros.q)
  let filtradas: BrechaLocal[] = []
  for (const b of datos.brechas) {
    if (filtros.anio && !b.fecha.startsWith(filtros.anio)) continue
    if (filtros.riesgo && b.riesgo !== filtros.riesgo) continue
    if (filtros.sector && b.sector !== filtros.sector) continue
    if (filtros.reiteradas && !datos.repetidas.has(b.empresa)) continue
    if (!contiene(b.texto, buscadas)) continue
    filtradas.push(b)
  }
  filtradas = ordenar(filtradas, filtros.orden)
  const ids = new Set(filtradas.map((b) => b.empresa))
  const empresas = porEmpresa ? datos.empresasOrdenadas.filter((e) => ids.has(e.id)) : []

  const detalle = describir(filtros, vista, datos.sectores)
  const titulo =
    (porEmpresa
      ? 'Empresas con brechas de seguridad'
      : detalle
        ? 'Brechas de seguridad'
        : 'Todas las brechas') +
    (detalle ? ' ' + detalle : porEmpresa ? '' : ' de seguridad') +
    (filtros.q ? ` con «${filtros.q}»` : '')
  const total =
    filtradas.length +
    (filtradas.length === 1 ? ' brecha en ' : ' brechas en ') +
    ids.size +
    (ids.size === 1 ? ' empresa' : ' empresas')
  const descripcion = `${titulo}: ${total} en Argentina, con ${porEmpresa ? 'el número de casos y la fecha del último aviso de cada una' : 'los datos afectados, la fecha del aviso y las fuentes de cada caso'}.`
  const noindex = !!filtros.q || !filtradas.length
  const url = ruta(vista, filtros)
  const path = url.split('?')[0]
  const canonical = location.origin + path

  let resultadosHtml: string
  if (!filtradas.length) {
    const sinFiltros = datos.brechas.filter((b) => contiene(b.texto, buscadas)).length
    resultadosHtml = sinResultados(vista, filtros, datos.empresasOrdenadas, sinFiltros)
  } else if (porEmpresa) {
    const filas = empresas
      .map(
        (e, i) =>
          `<a class="row grid" href="/empresa/${e.id}/"><strong>${logoHtml(e.id, i)}<span class="nombre">${esc(e.nombre)} ${etiquetasIconosHtml(e, false)}</span></strong><span>${e.brechas}</span><time datetime="${e.ultima}">${fecha(e.ultima, true)}</time></a>`,
      )
      .join('')
    resultadosHtml = `<div id="empresas">${leyendaHtml(empresas)}<div class="head grid"><span>Empresa</span><span>Brechas</span><span>Último aviso</span></div>${filas}</div>`
  } else {
    const filas = filtradas
      .map(
        (b, i) =>
          `<a class="row grid" href="/brecha/${b.empresa}-${b.fecha}/"><time datetime="${b.fecha}">${fecha(b.fecha, true)}</time><strong>${logoHtml(b.empresa, i)}<span class="nombre">${esc(b.nombre)} ${etiquetasIconosHtml(b, b.revisar)}</span></strong><span class="data">${esc(b.resumen)}</span><span class="risk level${b.riesgoIdx}">${b.riesgo}</span></a>`,
      )
      .join('')
    resultadosHtml = `<div id="brechas">${leyendaHtml(filtradas)}${cabecera(filtros)}${filas}</div>`
  }

  const vistasHtml =
    `<a href="${esc(ruta('brechas', filtros))}"${vista === 'brechas' ? ' aria-current="true"' : ''}>Brechas <span>${filtradas.length}</span></a>` +
    `<a href="${esc(ruta('empresas', { ...filtros, orden: undefined }))}"${vista === 'empresas' ? ' aria-current="true"' : ''}>Empresas <span>${ids.size}</span></a>`

  return { titulo, total, descripcion, noindex, canonical, resultadosHtml, vistasHtml }
}

function aplicarSeo(descripcion: string, noindex: boolean, canonical: string) {
  const seo = 'meta[name="description"],meta[name="robots"],link[rel="canonical"]'
  document.head.querySelectorAll(seo).forEach((el) => el.remove())
  const frag = document.createDocumentFragment()
  const desc = document.createElement('meta')
  desc.name = 'description'
  desc.content = descripcion
  frag.append(desc)
  if (noindex) {
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex'
    frag.append(robots)
  } else {
    const link = document.createElement('link')
    link.rel = 'canonical'
    link.href = canonical
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'max-image-preview:large'
    frag.append(link, robots)
  }
  document.head.append(frag)
}

let peticionId = 0
let actual = location.pathname + location.search

// En la portada, la búsqueda sustituye las últimas brechas. Se guardan para reponerlas al borrarla.
const guardarPortada = () => {
  const guardados = ['vistas', 'resultados'].map((id) => {
    const el = document.getElementById(id)!
    return [el, [...el.childNodes]] as const
  })
  const titulo = document.title
  const url = actual
  return {
    url,
    reponer() {
      for (const [el, nodos] of guardados) el.replaceChildren(...nodos)
      document.getElementById('total')!.textContent = ''
      document.title = titulo
      document.querySelector<HTMLElement>('.todas')!.hidden = false
      actual = url
    },
  }
}
const portada = location.pathname === '/' ? guardarPortada() : undefined

export async function actualizar(
  escribiendo = false,
  historial = false,
  objetivo?: { vista: Vista; filtros: Filtros },
) {
  const vista = objetivo?.vista ?? vistaActual()
  const filtros = objetivo?.filtros ?? filtrosFormulario()
  let url = historial ? location.pathname + location.search : ruta(vista, filtros)
  if (portada && url === ruta('brechas')) url = portada.url
  const turno = ++peticionId
  if (!historial && url === actual) return
  if (url === portada?.url) {
    portada.reponer()
    history.replaceState(null, '', url)
    return
  }

  const datos = await cargarDatos()
  if (turno !== peticionId) return
  if (!datos) {
    location.assign(url)
    return
  }

  const vistaFinal = historial ? (location.pathname.split('/')[1] as Vista) || vista : vista
  const filtrosFinal = historial
    ? (leer(
        location.pathname.split('/').filter(Boolean).slice(1).join('/'),
        new URLSearchParams(location.search),
      ) ?? filtros)
    : filtros
  const { titulo, total, descripcion, noindex, canonical, resultadosHtml, vistasHtml } = renderLocal(
    datos,
    vistaFinal,
    filtrosFinal,
  )
  const cambiar = () => {
    const h1 = document.getElementById('titulo')
    if (h1) h1.textContent = titulo
    document.getElementById('vistas')!.innerHTML = vistasHtml
    document.getElementById('resultados')!.innerHTML = resultadosHtml
  }
  // Con el cajón de filtros abierto no hay fundido: la cabecera, con nombre propio en la transición,
  // se pintaría un instante por encima del cajón.
  const fundido =
    !escribiendo &&
    !panel.classList.contains('abierto') &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  if (fundido && document.startViewTransition)
    await document.startViewTransition(cambiar).updateCallbackDone
  else cambiar()
  if (portada) {
    document.querySelector<HTMLElement>('.todas')!.hidden = true
    // La lista cambia de alto y debajo hay más secciones: si ya se había bajado, vuelve a su principio.
    const registro = document.getElementById('registro')!
    if (registro.getBoundingClientRect().top < 0) registro.scrollIntoView()
  }
  document.getElementById('total')!.textContent = total
  document.title = conMarca(titulo)
  if (!escribiendo) aplicarSeo(descripcion, noindex, canonical)
  buscador.action = ruta(vistaFinal)
  fijarOrden(vistaFinal === 'brechas' ? filtrosFinal.orden : undefined)
  filtrar.classList.toggle('active', filtrosSelect.some((f) => f.value) || reiteradas.checked)
  if (actual !== url) {
    actual = url
    // La primera búsqueda desde la portada deja una entrada para poder volver a ella.
    const sustituir = escribiendo && location.pathname !== '/'
    if (!historial) history[sustituir ? 'replaceState' : 'pushState'](null, '', actual)
  }
}

export function navegarEnlace(href: string) {
  const destino = new URL(href)
  const partes = destino.pathname.split('/').filter(Boolean)
  const vista = partes[0] as Vista
  if (vista !== 'brechas' && vista !== 'empresas') return location.assign(href)
  const estado = leer(partes.slice(1).join('/'), destino.searchParams)
  if (!estado) return location.assign(href)
  void actualizar(false, false, { vista, filtros: estado })
}

export function alVolver() {
  if (actual === location.pathname + location.search) return
  if (portada && location.pathname === '/') {
    peticionId++
    buscar.value = ''
    portada.reponer()
    return
  }
  const partes = location.pathname.split('/').filter(Boolean)
  const vista = partes[0] as Vista
  const estado = leer(partes.slice(1).join('/'), new URLSearchParams(location.search))
  if ((vista !== 'brechas' && vista !== 'empresas') || !estado) return location.reload()
  buscador.action = ruta(vista)
  buscar.value = estado.q ?? ''
  year.value = estado.anio ?? ''
  risk.value = estado.riesgo ? clave(estado.riesgo) : ''
  sector.value = estado.sector ?? ''
  reiteradas.checked = !!estado.reiteradas
  fijarOrden(vista === 'brechas' ? estado.orden : undefined)
  void actualizar(false, true, { vista, filtros: estado })
}
