declare module 'cloudflare:workers' {
  export const env: {
    DB: import('@cloudflare/workers-types').D1Database
    AVISOS: import('@cloudflare/workers-types').KVNamespace
    TURNSTILE?: string
  }
  export const exports: {
    Limite: import('@cloudflare/workers-types').DurableObjectNamespace<import('./limite').Limite>
  }
  export const DurableObject: typeof import('@cloudflare/workers-types').CloudflareWorkersModule.DurableObject
  export const waitUntil: (tarea: Promise<unknown>) => void
}

declare module 'virtual:registro-estatico' {
  export type BrechaEstatica = import('./data/registro').Brecha & {
    sector: string
    slug: string
    fechaMs: number
    /** Datos que la ficha da por expuestos o posiblemente expuestos. */
    expuestos: import('./data/guias').Dato[]
    /** Días exactos documentados, o null si las fuentes no los dan. */
    incidente: string | null
    deteccion: string | null
    aviso: string
    /** Proveedor o ataque que causó la brecha. */
    origen: string | null
    /** 1 si se atribuye a un proveedor sin nombrarlo. */
    proveedor_anonimo: number
    privacidad: string | null
    sancion: import('./data/registro').Sancion | null
  }
  export type EmpresaEstatica = import('./data/registro').Distintivos & {
    id: string
    nombre: string
    sector: string
    /** Correo de protección de datos que la entidad ha dado a los afectados. */
    privacidad: string | null
  }
  export interface Origen {
    id: string
    nombre: string
    descripcion: string
  }
  export interface RegistroCliente {
    e: [id: string, nombre: string, publica: 'empresa' | 'organismo' | null, sector: string][]
    b: [
      empresaIdx: number,
      fecha: string,
      riesgoIdx: number,
      resumen: string,
      extraNorm: string,
      revisar: 0 | 1,
      /** Letras de los datos expuestos, como «dm». Ver codigoDatos en guias.ts. */
      expuestos: string,
    ][]
  }
  export const brechas: BrechaEstatica[]
  export const empresas: EmpresaEstatica[]
  export const origenes: Origen[]
  export const registroCliente: RegistroCliente
}
