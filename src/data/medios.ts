interface Medio {
  /** Nombre del logo en public/medios/<id>.svg. */
  id: string
  nombre: string
  titular: string
  url: string
  /** Tamaño del logo en píxeles. El alto se ajusta a ojo para que todos pesen lo mismo. */
  ancho: number
  alto: number
}

/** Noticias sobre el registro que enlaza la portada. */
export const medios: Medio[] = []
