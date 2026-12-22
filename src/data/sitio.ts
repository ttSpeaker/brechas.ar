import identidad from './dominio.json' with { type: 'json' }

/**
 * Identidad del sitio. El nombre y el dominio son provisorios: el dominio se define en
 * `dominio.json`, que también lee `cloudflare.config.ts`. Mientras termine en `.example`, no se
 * puede desplegar. Si los cambiás, actualizá también `public/robots.txt` y
 * `public/site.webmanifest`: `e2e/identidad.test.ts` comprueba que coincidan.
 */
const { dominio } = identidad

export const sitio = {
  nombre: 'Brechas Argentina',
  dominio,
  url: 'https://' + dominio,
  correo: 'aviso@' + dominio,
  lema: 'Registro público de brechas de seguridad y exposición de datos personales en Argentina',
  repositorio: 'https://github.com/matiaseserrano/brechas-argentina',
  /** Proyecto original, con licencia MIT. */
  origen: 'https://github.com/midudev/brechas.es',
}
