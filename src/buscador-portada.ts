// Script ligero de la portada: atajos, panel de filtros, envío a la URL canónica y carga diferida de la gráfica.
// No importa filtros.ts para evitar un micro-chunk compartido (859 B) que forzaba 2 RTT en serie en / y /brechas/.
const buscador = document.querySelector<HTMLFormElement>('#buscador')!
const campo = <T extends HTMLElement>(id: string) => buscador.querySelector<T>('#' + id)!
const buscar = campo<HTMLInputElement>('buscar')
const filtrar = campo('filtrar')
const panel = campo('filtros')
const filtros = [...panel.querySelectorAll<HTMLSelectElement>('select')]
const year = campo<HTMLSelectElement>('year')
const risk = campo<HTMLSelectElement>('risk')
const sector = campo<HTMLSelectElement>('sector')
const reiteradas = campo<HTMLInputElement>('repite')

const ir = () => {
  const vista = new URL(buscador.action).pathname.split('/')[1] || 'brechas'
  const partes = [
    vista,
    /^20\d\d$/.test(year.value) && year.value,
    risk.value && 'riesgo-' + risk.value,
    sector.value && 'sector-' + sector.value,
    reiteradas.checked && 'reiteradas',
  ]
  const q = buscar.value.trim().slice(0, 100)
  const query = q ? '?q=' + encodeURIComponent(q) : ''
  location.assign('/' + partes.filter(Boolean).join('/') + '/' + query)
}

// Al escribir, la lista se filtra aquí mismo con el motor de /brechas/, que se descarga al enfocar el campo.
type Motor = typeof import('./registro-motor')
let motor: Promise<Motor> | undefined
const cargar = () =>
  (motor ??= import('./registro-motor').catch((error: unknown) => {
    motor = undefined
    throw error
  }))
const precargar = () => void cargar().catch(() => {})
// Si un despliegue ha borrado el motor, busca en el servidor.
const filtrarLista = () =>
  void cargar().then(
    (m) => m.actualizar(true),
    () => {
      if (buscar.value.trim()) ir()
    },
  )
let espera: ReturnType<typeof setTimeout>

const borrar = () => {
  clearTimeout(espera)
  buscar.value = ''
  filtrarLista()
  buscar.focus()
}

buscar.addEventListener('focus', precargar, { once: true })
buscar.addEventListener('input', () => {
  clearTimeout(espera)
  precargar()
  espera = setTimeout(filtrarLista, 80)
})
// Sin motor no se ha buscado nada y la URL sigue siendo la de la portada.
window.addEventListener('popstate', () => void motor?.then((m) => m.alVolver()))

buscador.addEventListener('submit', (event) => {
  event.preventDefault()
  clearTimeout(espera)
  ir()
})
panel.addEventListener('change', ir)
campo('borrar').addEventListener('click', borrar)
campo<HTMLButtonElement>('limpiar').addEventListener('click', () => {
  for (const f of filtros) f.value = ''
  reiteradas.checked = false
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

export {}
