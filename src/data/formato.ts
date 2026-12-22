const formato = new Intl.NumberFormat('es-AR')
const compacto = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 })
const proporcion = new Intl.NumberFormat('es-AR', { style: 'percent', maximumFractionDigits: 0 })

export const numero = (valor: number) => formato.format(valor)
export const decimal = (valor: number) => compacto.format(valor)
export const porcentaje = (valor: number, total: number) =>
  (valor && valor / total < 0.01 ? '<' : '') +
  proporcion.format(valor ? Math.max(valor / total, 0.01) : 0)
