// Lanza el cf del proyecto con node, no con bunx ni con el cf del sistema:
// en Windows los dos son archivos .cmd que execFileSync y spawnSync no encuentran sin shell.
import { execFile, execFileSync, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const ruta = fileURLToPath(new URL('../node_modules/cf/bin/cf', import.meta.url))

/** execFileSync con el cf del proyecto. */
export const ejecutarCf = (argumentos, opciones) =>
  execFileSync(process.execPath, [ruta, ...argumentos], opciones)

/** spawnSync con el cf del proyecto. */
export const lanzarCf = (argumentos, opciones) =>
  spawnSync(process.execPath, [ruta, ...argumentos], opciones)

const ejecutar = promisify(execFile)
/** La salida del cf del proyecto, para lanzar varios a la vez. */
export const cfAsincrono = async (argumentos) =>
  (await ejecutar(process.execPath, [ruta, ...argumentos])).stdout
