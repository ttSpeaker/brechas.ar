import { exports } from 'cloudflare:workers'
import { claveIp } from './ip'

const periodo = 60_000
const maximos = { aviso: 5, mcp: 30, correo: 30 }

/** Si la IP aún puede usar la ruta este minuto. Cada ruta lleva su propia cuenta. */
export const permitir = (request: Request, ruta: keyof typeof maximos) =>
  exports.Limite.getByName(ruta + ':' + claveIp(request.headers.get('cf-connecting-ip'))).permitir(
    maximos[ruta],
    periodo,
  )

const guiones =
  /^(?:curl|wget|httpie|python|aiohttp|scrapy|go-http-client|libwww-perl|ruby|java|okhttp|sqlmap|nikto|nuclei|ffuf|gobuster)\b/i

/** Se presenta como herramienta de línea de comandos o de escaneo. Los navegadores nunca lo hacen. */
export const esGuion = (request: Request) => guiones.test(request.headers.get('user-agent') ?? '')

/** Deja la petición esperando. Al Worker no le cuesta CPU; a quien automatiza envíos, un minuto por cada uno. */
export const entretener = () => new Promise<void>((listo) => setTimeout(listo, 60_000))
