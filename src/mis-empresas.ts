// «Mis empresas»: cruza las que has marcado con el registro. La lista no sale del navegador.
// No pongas aquí los logos: pedirlos al servidor revelaría qué empresas ha marcado cada persona.
import type { RegistroCliente } from 'virtual:registro-estatico'
import { datos, datosConGuia } from './data/guias'
import { guardarMias, leerMias } from './data/mias'
import { parecidos } from './data/parecidos'
import { fecha, riesgos } from './data/registro'

interface Caso {
  fecha: string
  riesgo: number
  resumen: string
  letras: string
}
interface Empresa {
  id: string
  nombre: string
  texto: string
  casos: Caso[]
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const campo = $<HTMLInputElement>('empresa')
const resultados = $('resultados')
const estado = $('estado')
const maximo = 8
const limpiar = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim()

let empresas = new Map<string, Empresa>()

type Hijo = Node | string
function crear<K extends keyof HTMLElementTagNameMap>(
  etiqueta: K,
  propiedades: Partial<HTMLElementTagNameMap[K]> = {},
  ...hijos: Hijo[]
) {
  const elemento = Object.assign(document.createElement(etiqueta), propiedades)
  elemento.append(...hijos)
  return elemento
}
const enlace = (href: string, ...hijos: Hijo[]) => crear('a', { href }, ...hijos)
const unir = new Intl.ListFormat('es', { type: 'conjunction' })

/** Nombres enlazados a su historial, separados con comas y una «y» final. */
const nombrar = (lista: Empresa[]) =>
  unir
    .formatToParts(lista.map((e) => e.id))
    .map(({ type, value }) =>
      type === 'element' ? enlace(`/empresa/${value}/`, empresas.get(value)!.nombre) : value,
    )

const mias = () => leerMias().flatMap((id) => empresas.get(id) ?? [])

function pintar() {
  const lista = mias().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  $('sugeridas').hidden = lista.length > 0
  $('lista').hidden = !lista.length
  $('marcadas').replaceChildren(
    ...lista.map(({ id, nombre }) => {
      const quitar = crear('button', { type: 'button' }, nombre)
      quitar.dataset.quitar = id
      quitar.ariaLabel = 'Quitar ' + nombre
      return crear('li', {}, quitar)
    }),
  )
  const filas = datos.flatMap((dato) => {
    const { letra, nombre, ruta } = datosConGuia[dato]
    const con = lista.filter((e) => e.casos.some((c) => c.letras.includes(letra)))
    if (!con.length) return []
    return crear(
      'li',
      { className: 'dato' },
      crear(
        'div',
        { className: 'caso' },
        crear('h3', {}, nombre),
        crear('p', { className: 'matiz' }, 'En ', ...nombrar(con)),
      ),
      crear('p', { className: 'valor' }, enlace(ruta, 'Qué hacer')),
    )
  })
  if (!filas.length)
    filas.push(
      crear(
        'li',
        { className: 'dato' },
        crear(
          'p',
          { className: 'caso' },
          'No consta que sus brechas incluyeran documentos, contraseñas ni datos bancarios, de salud o de contacto.',
        ),
      ),
    )
  $('circulando').replaceChildren(...filas)
  $('casos').replaceChildren(
    ...lista
      .flatMap((empresa) => empresa.casos.map((caso) => ({ empresa, caso })))
      .sort((a, b) => b.caso.fecha.localeCompare(a.caso.fecha))
      .map(({ empresa: { id, nombre }, caso }) =>
        crear(
          'li',
          { className: 'dato' },
          crear(
            'div',
            { className: 'caso' },
            crear('h3', {}, enlace(`/brecha/${id}-${caso.fecha}/`, nombre)),
            crear('p', {}, caso.resumen),
            crear('p', { className: 'pie' }, 'Aviso del ' + fecha(caso.fecha, true)),
          ),
          crear(
            'p',
            { className: 'valor' },
            crear(
              'span',
              { className: 'risk level' + caso.riesgo },
              'Riesgo ' + riesgos[caso.riesgo].toLowerCase(),
            ),
          ),
        ),
      ),
  )
  $('preguntas').replaceChildren(
    ...lista.map(({ id, nombre }) => crear('li', {}, enlace(`/empresa/${id}/#preguntar`, nombre))),
  )
}

/** Primero las que empiezan por lo escrito y después las que lo contienen. */
function encontrar(texto: string) {
  const buscado = limpiar(texto)
  if (!buscado) return []
  const guardadas = new Set(leerMias())
  const libres = [...empresas.values()].filter((e) => !guardadas.has(e.id))
  const empieza = (e: Empresa) =>
    e.texto.startsWith(buscado) ? 0 : e.texto.includes(' ' + buscado) ? 1 : 2
  return libres
    .filter((e) => e.texto.includes(buscado) || e.id.includes(buscado))
    .sort((a, b) => empieza(a) - empieza(b) || a.nombre.localeCompare(b.nombre, 'es'))
}

function buscar() {
  const texto = campo.value.trim()
  const encontradas = encontrar(texto)
  let aviso = ''
  let lista = encontradas.slice(0, maximo)
  if (texto && !encontradas.length) {
    const ya = mias().find((e) => e.texto.includes(limpiar(texto)))
    if (ya) aviso = `${ya.nombre} ya está en tu lista.`
    else {
      lista = parecidos(texto, [...empresas.values()])
      aviso = lista.length
        ? `No tenemos ninguna brecha de «${texto}». ¿Es una de estas?`
        : `No tenemos ninguna brecha de «${texto}». Puede que no conste o que nos falte.`
    }
  } else if (encontradas.length > maximo)
    aviso = `Mostramos ${maximo} de ${encontradas.length}. Escribí más para acotar.`
  resultados.replaceChildren(
    ...lista.map(({ id, nombre }) => {
      const boton = crear('button', { type: 'button' }, nombre)
      boton.dataset.anadir = id
      boton.ariaLabel = 'Añadir ' + nombre
      return crear('li', {}, boton)
    }),
  )
  estado.textContent = aviso
}

const sinGuardar = 'Tu navegador no permite guardar la lista. Fijate si estás en modo privado.'

function anadir(id: string) {
  const ids = leerMias()
  const guardado = ids.includes(id) || guardarMias([...ids, id])
  campo.value = ''
  resultados.replaceChildren()
  pintar()
  estado.textContent = guardado ? `${empresas.get(id)!.nombre} está en tu lista.` : sinGuardar
  campo.focus()
}

function quitar(id: string) {
  guardarMias(leerMias().filter((i) => i !== id))
  pintar()
  estado.textContent = `Hemos quitado ${empresas.get(id)!.nombre}.`
  // El botón pulsado ya no existe: el foco pasa al título de la lista o al buscador.
  if ($('lista').hidden) campo.focus()
  else $('tuyas').focus()
}

$('mias').addEventListener('click', (evento) => {
  const boton = (evento.target as Element).closest('button')
  if (boton?.dataset.anadir) anadir(boton.dataset.anadir)
  else if (boton?.dataset.quitar) quitar(boton.dataset.quitar)
})
$('anadir').addEventListener('submit', (evento) => {
  evento.preventDefault()
  const [primera] = encontrar(campo.value)
  if (primera) anadir(primera.id)
})
campo.addEventListener('input', buscar)
$('vaciar').addEventListener('click', () => {
  if (!confirm('¿Borrar la lista de este navegador?')) return
  guardarMias([])
  pintar()
  estado.textContent = 'Hemos borrado la lista.'
  campo.focus()
})

async function cargar() {
  const res = await fetch(`/datos/registro.json?v=${import.meta.env.BRECHAS_BUILD}`)
  if (!res.ok) throw new Error('Registro no disponible')
  const { e, b }: RegistroCliente = await res.json()
  const lista = e.map(([id, nombre]): Empresa => ({ id, nombre, texto: limpiar(nombre), casos: [] }))
  for (const [i, dia, riesgo, resumen, , , letras] of b)
    lista[i].casos.push({ fecha: dia, riesgo, resumen, letras })
  empresas = new Map(lista.map((empresa) => [empresa.id, empresa]))
  pintar()
  if (campo.value) buscar()
  addEventListener('storage', pintar)
  addEventListener('pageshow', pintar)
}

$('mias').hidden = false
cargar().catch(() => {
  estado.textContent = 'No pudimos cargar el registro. Recargá la página para intentarlo otra vez.'
})
