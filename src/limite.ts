import { DurableObject } from 'cloudflare:workers'

/** Cuenta exacta de peticiones de una IP en una ruta. Al pasar el periodo sin actividad se borra sola. */
export class Limite extends DurableObject {
  permitir(maximo: number, periodo: number) {
    const { kv } = this.ctx.storage
    const ahora = Date.now()
    const recientes = (kv.get<number[]>('usos') ?? []).filter((uso) => uso > ahora - periodo)
    // Los rechazos no escriben ni alargan la espera: insistir no cuesta almacenamiento.
    if (recientes.length >= maximo) return false
    kv.put('usos', [...recientes, ahora])
    this.ctx.storage.setAlarm(ahora + periodo)
    return true
  }

  override async alarm() {
    await this.ctx.storage.deleteAll()
  }
}
