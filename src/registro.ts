// Shell mínimo de /brechas/ y /empresas/ (~1 KB): el motor de búsqueda y el índice JSON
// solo se descargan si el visitante enfoca el buscador o interactúa con filtros, pestañas u orden.
const buscador = document.querySelector<HTMLFormElement>('#buscador')!
const campo = <T extends HTMLElement>(id: string) => buscador.querySelector<T>('#' + id)!
const buscar = campo<HTMLInputElement>('buscar')
const filtrar = campo('filtrar')
const panel = campo('filtros')
const filtrosSelect = [...panel.querySelectorAll<HTMLSelectElement>('select')]
const reiteradas = campo<HTMLInputElement>('repite')

type Motor = typeof import('./registro-motor')
let motor: Promise<Motor> | undefined
const cargar = () =>
  (motor ??= import('./registro-motor').catch((error: unknown) => {
    motor = undefined
    throw error
  }))
const precargar = () => void cargar().catch(() => {})

// Cada despliegue borra los archivos del anterior. Una página abierta antes pide un motor que ya no
// existe: entonces busca en el servidor, que redirige a la URL canónica y responde con la versión nueva.
const enServidor = () => buscador.submit()
const usar = (accion: (m: Motor) => unknown, sinMotor = enServidor) =>
  void cargar().then(accion, sinMotor)

let espera: ReturnType<typeof setTimeout>

const borrar = () => {
  buscar.value = ''
  usar((m) => m.actualizar(true))
  buscar.focus()
}

buscar.addEventListener('focus', precargar, { once: true })
filtrar.addEventListener('pointerenter', precargar, { once: true })
document.getElementById('vistas')!.addEventListener('pointerenter', precargar, { once: true })

buscador.addEventListener('submit', (event) => {
  event.preventDefault()
  clearTimeout(espera)
  usar((m) => m.actualizar())
})
buscar.addEventListener('input', () => {
  clearTimeout(espera)
  precargar()
  espera = setTimeout(() => usar((m) => m.actualizar(true)), 80)
})
panel.addEventListener('change', () => usar((m) => m.actualizar()))
campo('borrar').addEventListener('click', borrar)
campo<HTMLButtonElement>('limpiar').addEventListener('click', () => {
  for (const f of filtrosSelect) f.value = ''
  reiteradas.checked = false
  usar((m) => m.actualizar())
})
// Fichas del móvil: reflejan el desplegable oculto de su fila y lo cambian al pulsarlas.
const filasFichas = [...panel.querySelectorAll<HTMLElement>('.chips')]
const sincronizarFichas = () => {
  for (const fila of filasFichas) {
    const valor = campo<HTMLSelectElement>(fila.dataset.campo!).value
    for (const ficha of fila.querySelectorAll<HTMLButtonElement>('.chip'))
      ficha.setAttribute('aria-pressed', String(ficha.dataset.valor === valor))
    // La marca blanca se desliza hasta la opción elegida y toma el color de su nivel de riesgo, si lo tiene.
    const activa = fila.querySelector<HTMLElement>('[aria-pressed="true"]')!
    fila.style.setProperty('--x', activa.offsetLeft + 'px')
    fila.style.setProperty('--w', activa.offsetWidth + 'px')
    const tinta = getComputedStyle(activa).getPropertyValue('--c').trim()
    if (tinta) fila.style.setProperty('--tinta', tinta)
    else fila.style.removeProperty('--tinta')
    if (!fila.classList.contains('marcada')) {
      fila.classList.add('marcada')
      // La primera colocación no se anima.
      requestAnimationFrame(() => fila.classList.add('animada'))
    }
    // La opción elegida se desliza hasta verse entera, sin mover la página.
    const caja = activa.getBoundingClientRect()
    const pista = fila.getBoundingClientRect()
    if (caja.right > pista.right) fila.scrollLeft += caja.right - pista.right + 3
    else if (caja.left < pista.left) fila.scrollLeft -= pista.left - caja.left + 3
  }
}
panel.addEventListener('click', (event) => {
  const ficha = (event.target as Element).closest<HTMLButtonElement>('.chip')
  if (!ficha) return
  const select = campo<HTMLSelectElement>(ficha.parentElement!.dataset.campo!)
  if (select.value === ficha.dataset.valor) return
  select.value = ficha.dataset.valor!
  sincronizarFichas()
  select.dispatchEvent(new Event('change', { bubbles: true }))
})
campo('limpiar').addEventListener('click', sincronizarFichas)
// En el móvil el panel de filtros es una hoja modal que sube desde abajo; en escritorio se despliega bajo la barra.
const movil = matchMedia('(max-width: 760px)')
const abrirCajon = (abrir: boolean) => {
  panel.classList.toggle('abierto', abrir)
  panel.toggleAttribute('inert', !abrir)
  if (abrir) {
    panel.setAttribute('role', 'dialog')
    panel.setAttribute('aria-modal', 'true')
    panel.setAttribute('aria-label', 'Filtros')
  } else for (const a of ['role', 'aria-modal', 'aria-label']) panel.removeAttribute(a)
  filtrar.setAttribute('aria-expanded', String(abrir))
  if (abrir) sincronizarFichas()
  if (abrir) campo('cerrar-filtros').focus()
  else filtrar.focus({ preventScroll: true })
}
// En el móvil el panel nunca lleva hidden (global.css lo oculta con !important): lo cierra la clase.
const ajustarCajon = () => {
  const abierto = panel.classList.contains('abierto')
  panel.toggleAttribute('inert', movil.matches && !abierto)
  if (movil.matches) panel.hidden = false
  else {
    panel.hidden = !abierto && filtrar.getAttribute('aria-expanded') !== 'true'
    panel.classList.remove('abierto')
    for (const a of ['role', 'aria-modal', 'aria-label']) panel.removeAttribute(a)
  }
  filtrar.setAttribute(
    'aria-expanded',
    String(movil.matches ? panel.classList.contains('abierto') : !panel.hidden),
  )
}
ajustarCajon()
movil.addEventListener('change', ajustarCajon)
filtrar.addEventListener('click', () => {
  precargar()
  if (movil.matches) return abrirCajon(!panel.classList.contains('abierto'))
  panel.dataset.animar = ''
  panel.hidden = !panel.hidden
  filtrar.setAttribute('aria-expanded', String(!panel.hidden))
})
for (const id of ['cerrar-filtros', 'listo-filtros', 'velo-filtros'])
  campo(id).addEventListener('click', () => abrirCajon(false))
// Escape también cierra el cajón.
panel.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && panel.classList.contains('abierto')) {
    event.preventDefault()
    abrirCajon(false)
  }
})
// En el móvil la hoja se cierra también arrastrándola hacia abajo desde la cabecera.
{
  const cabecera = panel.querySelector<HTMLElement>('.cajon-cabecera')!
  let inicio: number | undefined
  let desplazado = 0
  cabecera.addEventListener('pointerdown', (event) => {
    if (!panel.classList.contains('abierto') || (event.target as Element).closest('button')) return
    inicio = event.clientY
    desplazado = 0
    cabecera.setPointerCapture(event.pointerId)
    panel.classList.add('arrastrando')
  })
  cabecera.addEventListener('pointermove', (event) => {
    if (inicio === undefined) return
    desplazado = Math.max(0, event.clientY - inicio)
    panel.style.translate = `0 ${desplazado}px`
  })
  const soltar = () => {
    if (inicio === undefined) return
    inicio = undefined
    panel.classList.remove('arrastrando')
    panel.style.translate = ''
    if (desplazado > Math.min(120, panel.offsetHeight / 4)) abrirCajon(false)
  }
  cabecera.addEventListener('pointerup', soltar)
  cabecera.addEventListener('pointercancel', soltar)
}

// Cambiar de pestaña (Brechas ↔ Empresas) u orden (por fecha o por riesgo) en cliente sin tocar el Worker.
document.addEventListener('click', (event) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return
  if (!(event.target instanceof Element)) return
  const enlace = event.target.closest<HTMLAnchorElement>('#vistas a, .orden')
  if (!enlace) return
  event.preventDefault()
  usar(
    (m) => m.navegarEnlace(enlace.href),
    () => location.assign(enlace.href),
  )
})

// Con el cajón abierto, cada ficha pulsada deja una entrada en el historial: al volver, las fichas
// han de marcar lo que alVolver ha puesto en los desplegables.
window.addEventListener('popstate', () =>
  usar(
    (m) => {
      m.alVolver()
      if (panel.classList.contains('abierto')) sincronizarFichas()
    },
    () => location.reload(),
  ),
)

document.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.isComposing)
    return
  if (event.key === 'Escape' && event.target === buscar) {
    event.preventDefault()
    if (buscar.value) borrar()
    else buscar.blur()
  }
  if (event.key === '/' && !document.activeElement?.matches('input,textarea,select,[contenteditable]')) {
    event.preventDefault()
    buscar.focus()
  }
})

// Botón «volver arriba» del listado, fusionado aquí para ahorrar una petición JS extra.
const boton = document.getElementById('arriba')
const ancla = document.getElementById('ancla-arriba')
if (boton && ancla) {
  new IntersectionObserver(
    ([entrada]) => {
      boton.classList.toggle('visible', !entrada.isIntersecting && entrada.boundingClientRect.top < 0)
    },
    { rootMargin: '200% 0px 0px 0px' },
  ).observe(ancla)
  boton.addEventListener('click', () => {
    const titulo = document.getElementById('titulo')!
    const suave = !matchMedia('(prefers-reduced-motion: reduce)').matches
    titulo.scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'start' })
    titulo.tabIndex = -1
    titulo.focus({ preventScroll: true })
  })
}

export {}
