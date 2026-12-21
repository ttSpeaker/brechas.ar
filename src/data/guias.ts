/** Datos expuestos con guía propia, del más delicado al menos. La letra los abrevia en /datos/registro.json. */
export const datosConGuia = {
  salud: { letra: 's', ruta: '/guias/salud/', nombre: 'Datos de salud', tuyo: 'tus datos de salud' },
  dni: { letra: 'd', ruta: '/guias/dni/', nombre: 'DNI o pasaporte', tuyo: 'tu DNI' },
  tarjeta: { letra: 't', ruta: '/guias/tarjeta/', nombre: 'Tarjeta bancaria', tuyo: 'tu tarjeta' },
  iban: { letra: 'i', ruta: '/guias/iban/', nombre: 'CBU o CVU', tuyo: 'tu CBU o CVU' },
  contrasena: { letra: 'c', ruta: '/guias/contrasena/', nombre: 'Contraseña', tuyo: 'tu contraseña' },
  contacto: {
    letra: 'm',
    ruta: '/guias/telefono/',
    nombre: 'Teléfono, correo o dirección',
    tuyo: 'tu teléfono, tu correo o tu dirección',
  },
} as const

export type Dato = keyof typeof datosConGuia
export const datos = Object.keys(datosConGuia) as Dato[]

/** Convierte «dni,iban» en una lista en el orden de las guías. */
export function leerDatos(lista: string): Dato[] {
  const claves = lista ? lista.split(',') : []
  for (const c of claves) if (!(c in datosConGuia)) throw new Error('Dato expuesto desconocido: ' + c)
  return datos.filter((d) => claves.includes(d))
}
export const codigoDatos = (lista: Dato[]) => lista.map((d) => datosConGuia[d].letra).join('')
