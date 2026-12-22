# Desarrollo de Brechas Argentina

La web está hecha con Astro y se ejecuta en un Worker de Cloudflare. Las fichas se leen de una base de datos D1. El formulario cifra el texto en el navegador y lo entrega al Worker.

## Puesta en marcha

Con Bun 1.5.0 y Node 26 (`cf` no funciona sobre Bun, y los scripts y Astro se ejecutan con Node), instalá con `bun install`, creá la base de datos local con `bun run datos` y arrancá con `bun run dev`. El desarrollo local usa almacenamiento simulado de Cloudflare. Antes de publicar, ejecutá `bun run check` y `bun run verificar`.

Formateá el código con `bun fmt` y revisalo con `bun lint`. La configuración de ambos está en `bunfig.toml`. Bun no formatea ni analiza los archivos `.astro`: sus tipos se comprueban con `bun run check`.

Los tests de extremo a extremo de `e2e/` usan `bun test` y happy-dom en lugar de un navegador, y tardan un par de segundos. Compilá antes con `bun run build` y lanzalos con `bun run e2e`, que ejecuta `bun test --isolate`: sin aislarlos, las páginas compartirían el motor de búsqueda. Arrancan la vista previa de esa compilación con la base de datos local, abren cada página con su HTML y sus scripts compilados y comprueban la búsqueda y los filtros del registro, el buscador de la portada, «Mis empresas», los botones de las fichas y el envío cifrado de avisos. No corren en Workers Builds porque allí no hay base de datos local.

Las fichas están en `migrations/`, dentro del repositorio: son públicas y cualquiera puede proponer un caso con un pull request. `bun run datos` las carga en la base de datos local. No hace falta una cuenta de Cloudflare.

El desarrollo local no requiere credenciales. Para gestionar la instancia de producción, guardá en `config.local.json` los identificadores de Cloudflare de la cuenta (`accountId`), de la base de datos D1 (`baseDatos`), del espacio KV (`namespace`), de la zona (`zona`) y de la regla de reenvío (`regla`). Este archivo está excluido de Git. Si desplegás una instancia independiente, usá tu propio dominio y generá tu propio par de claves antes de recibir avisos. La clave pública de `src/clave.json` corresponde a la privada de quien mantiene este repositorio.

Para generar y desplegar una misma compilación usa `bunx cf build`, `bunx cf deploy --prebuilt --dry-run` y finalmente `bunx cf deploy --prebuilt`. Comprobá las páginas con `bun run verificar https://<dominio>`.

El nombre se define en `src/data/sitio.ts` y el dominio, en `src/data/dominio.json`. Mientras el dominio termine en `.example`, no se puede desplegar. Cloudflare fuerza HTTPS y una regla de redirección permanente (308) envía `www` al dominio principal conservando la ruta y los parámetros. El registro DNS de `www` debe estar bajo el proxy de Cloudflare. Las URL de versiones y de `workers.dev` quedan desactivadas por defecto. Solo durante la activación inicial del dominio se puede mantener el acceso provisional con `workersDevTemporal` en `config.local.json`.

## Rendimiento e indexación

La portada, las listas, las fichas, el formulario, el RSS y el sitemap se generan en el Worker. El resto de páginas son estáticas. La política de seguridad lleva los hashes del CSS y del script incluidos en el HTML: la compilación los añade a `_headers` y `src/middleware.ts` los calcula en las páginas del Worker.

`src/data/almacen.ts` lee el registro entero de D1 una sola vez por versión y lo guarda en memoria y en la caché de Cloudflare, en dos copias: el índice para las listas y los textos largos para las fichas y el MCP. Las páginas y las búsquedas filtran esas copias con las funciones de `src/data/consultas.ts`, sin más consultas. La versión es la última migración aplicada: cada cinco minutos se comprueba en segundo plano leyendo una fila (quince como máximo si no hay visitas). Las copias duran una semana y un despliegue no las renueva, así que un cambio hecho en D1 sin una migración puede tardar ese tiempo en verse. Si cambiás la estructura de las copias, subí `formato`.

El HTML se guarda por versión de los datos y por despliegue: la portada, un día, y el resto, una semana.

Al buscar o filtrar, `src/registro.ts` pide la misma URL con la cabecera `X-Parcial` y `src/data/parcial.ts` devuelve solo la lista. Ese archivo repite el marcado de `Listado.astro`, `Filas.astro` y `Etiquetas.astro`: si cambiás uno, cambiá el otro. El mensaje de las búsquedas sin resultados sale siempre de `src/data/sin-resultados.ts`.

Si el RSS o el sitemap no han cambiado, el Worker responde 304. Las páginas no lo aprovechan en producción, porque Bot Fight Mode modifica su HTML y Cloudflare les quita la cabecera `ETag`. Las búsquedas solo se guardan un minuto en el navegador de quien las hace.

En Chrome de escritorio, `public/precarga.json` prepara la página siguiente al pulsar un enlace. En el móvil no se usa, porque cada toque para desplazarse pediría una ficha. Speed Brain está desactivado en Cloudflare porque responde 503 a todas las precargas de las páginas de un Worker.

Cada combinación de filtros tiene su propia URL, como `/brechas/2026/riesgo-alto/reiteradas/` o `/empresas/2025/?q=dni`. `src/data/filtros.ts` las genera y las interpreta. El orden va aparte, en `?orden=` (`antiguas`, `mayor-riesgo` o `menor-riesgo`), y no cambia la URL canónica. Las búsquedas y las listas vacías no se indexan.

Para comprobar el sitemap, las URL canónicas, las descripciones y los datos estructurados, usá `bun run verificar` con la URL del sitio como argumento.

Los títulos y las descripciones de las fichas se generan en `src/data/textos.ts`. Se elige la versión más completa que no pasa de 65 y 165 caracteres. `bun run verificar` falla si alguno se pasa o se repite.

Las fuentes WOFF2 de `src/fonts` son subconjuntos de Inter y Source Serif 4 con [licencia OFL](src/fonts/OFL.txt). Están incluidos en el repositorio y solo contienen los caracteres del español y las letras acentuadas de Europa occidental, como la ô o la ß. `bun run verificar` avisa si el registro usa alguno que falte. La cursiva solo incluye las letras de los textos de ayuda de los campos: si cambias esos textos, comprobá que se ven bien.

Para que pesen menos, la serif solo conserva los ejes de peso (400–700) y de tamaño óptico (20–60), y la sans, las cifras tabulares y las variantes de `- ( ) : ; + –` junto a mayúsculas y números. Si usás otra función tipográfica, como las fracciones, hay que volver a generar el archivo desde la fuente original.

Bot Fight Mode de Cloudflare añade a las páginas un script antibots de 25 KB. `src/middleware.ts` solo lo permite en `/avisar/`. En el resto lo bloquea la política de seguridad, y la consola del navegador muestra ese aviso.

## Servidor MCP

`/mcp` permite consultar el registro desde un asistente con la herramienta `search_breaches`. La ruta `src/pages/mcp.ts` implementa el protocolo sin dependencias ni sesiones y `src/data/mcp.ts` define la herramienta y hace la búsqueda. Para probarlo en local, ejecutá `bun run dev` y conectate a `http://localhost:4321/mcp`.

Admite todas las versiones del protocolo: la 2026-07-28, en la que cada petición declara su versión, y las anteriores, que empiezan con `initialize`. No admite el antiguo transporte HTTP+SSE, sustituido en 2025. Cualquier web puede consultarlo, porque los datos son públicos y no hay credenciales.

Cada IP puede hacer 30 búsquedas por minuto, con un límite independiente del formulario de avisos.

## Límites y abusos

`src/limite.ts` es un Durable Object que cuenta de forma exacta las peticiones de cada IP: 5 avisos, 30 búsquedas en `/mcp` y 30 consultas a `/api/correo` por minuto. Las IPv6 se agrupan por /64. La cuenta se guarda aparte del aviso y se borra sola al minuto.

`src/data/abuso.ts` también reconoce por su `User-Agent` a herramientas como curl. `/api/aviso` les responde 201 al cabo de un minuto y no guarda nada, porque el formulario solo funciona en un navegador. En `/mcp` y `/api/correo` solo se las hace esperar cuando pasan del límite. Quien cambie su `User-Agent` se salta la espera, pero no el límite.

## Agregar un incidente

1. Contrastá el aviso con información pública. Si la entidad solo ha avisado por correo a sus clientes, basta con el texto de ese correo. No copies el mensaje recibido, datos de víctimas ni identificadores de informantes.
2. Creá una migración en `migrations` con el número siguiente, como `0002_nombre.sql`. Tomá como modelo `0001_registro.sql`. No modifiques una migración ya aplicada: corregí los datos con otra.
3. Agregá la empresa en `empresas` si falta y su icono en `public/logos/<id>.png`, a ser posible de 128 × 128 px. El build genera la versión AVIF que se publica. Si la licencia del icono exige atribución, agregala a [public/logos/LICENSE.md](public/logos/LICENSE.md). Usá su identificador existente si ya figura en el registro. Si es del sector público, poné `publica` a `empresa` o a `organismo`. Los criterios están en `/criterios/#etiquetas`.
4. Agregá la ficha en `brechas` con la fecha de la comunicación o publicación citada. Distinguí la fecha del incidente en el relato. Actualizá la ficha existente si cambia el alcance del mismo incidente. La combinación de empresa y fecha determina la URL y debe ser única. Las fichas del mismo día se muestran de la última añadida a la primera, según el orden de los `INSERT`.
5. Distinguí las categorías potencialmente afectadas de las confirmadas y las cifras de tarjetas, registros y personas. Documentá las medidas y agregá en `fuentes` al menos una fuente. Si solo hay un correo a los clientes, titulala `Correo enviado a clientes` y dejá `url` vacía: no enlaces la copia web del correo, porque muestra los datos del destinatario. Buscá siempre el aviso oficial en la web de la entidad, de su matriz o del proveedor atacado. Si existe, ponelo primero con el orden 0 y conservá también las fuentes externas. Si ya no está publicado, enlazá la copia de Internet Archive e indicalo en el título. Revisá el criterio de riesgo en `src/pages/criterios.astro`, que se resume en `src/components/AyudaRiesgo.astro`.
6. Si la entidad confirma el ataque, o solo lo ha publicado la prensa, y no se ha aclarado si hubo datos personales afectados o cuáles, poné en `revisar` el día en que hay que volver a mirarlo, una semana después si es reciente. La ficha muestra la etiqueta «Alcance por confirmar» mientras esa columna tenga fecha. `bun run verificar` lista estos casos y avisa con ⚠ de los que ya toca revisar. Al hacerlo, actualizá `revision` y poné otra fecha, o `NULL` si se ha aclarado. No la uses si solo falta la cifra de personas afectadas. Si no hay confirmación oficial, decilo en el título y en los hechos.
7. Completá las columnas que usan las guías, los plazos y los proveedores:
   - `expuestos`: los datos que pudieron quedar expuestos, separados por comas (`salud`, `dni`, `tarjeta`, `cbu`, `contrasena` y `contacto`). La ficha enlaza a sus guías.
   - `incidente` y `deteccion`: el primer día del incidente y el día en que la entidad lo supo. Solo si una fuente da el día exacto. Si no, `NULL`. Dejalas también en `NULL` si `fecha` es el día en que nos llegó el aviso y no el del envío del correo: los plazos saldrían mal.
   - `aviso`: el día en que se avisó a los afectados, solo si es distinto de `fecha`.
   - `origen`: el identificador de `origenes` si una fuente nombra al proveedor o relaciona el ataque con otros casos. Agregá ahí el origen si es nuevo. Si la entidad dice que fue un proveedor y no lo nombra, dejá `origen` vacío y poné `proveedor_anonimo` a 1.
   - En `empresas`, `privacidad`: el correo de protección de datos que publica la entidad.
8. Si la AAIP sancionó el caso, agregalo en `sanciones` con su `tipo`: `multa`, `apercibimiento`, `suspension` o `clausura`. `importe` es la multa en pesos que fijó la resolución, sin actualizar. Enlazá la resolución oficial si está publicada.
9. Comprobá el resultado con `bun run datos` y `bun run verificar`, y publicá los datos con `bun run datos --remoto`. El despliegue automático no aplica migraciones. Los cambios se ven en unos minutos. Si agregás una ficha o un ícono, volvé a desplegar: la compilación lee `migrations/` para generar las tarjetas sociales y los íconos.

## Menciones en medios

La portada muestra las noticias de `src/data/medios.ts`, y oculta la sección si no hay ninguna. Para agregar una, guardá el logo en `public/medios/<id>.svg`, en un solo color (`#19191b`) y sin fondo.

## Guías

Los textos de `/guias/` están en `src/data/guias-textos.ts`. Si cambiás un consejo, contrastalo con su fuente y actualizá `revisionGuias`, que es la fecha que se muestra en la página.

## Estadísticas del CERT.ar

La portada y `/estadisticas/` muestran los [informes anuales del CERT.ar](https://www.argentina.gob.ar/ciberseguridad/certar). Los datos están en `src/data/certar.ts` y se descargan desde `/datos/incidentes-certar.csv` y `/datos/incidentes-certar.json`. Se cargan a mano una vez por año: `e2e/estadisticas.test.ts` comprueba que los desgloses sumen el total.

## Avisos privados

- El formulario funciona sin nombre ni correo. Cada envío usa AES-GCM con una clave aleatoria que se cifra con RSA-OAEP y la clave pública de `src/clave.json`. El Worker guarda el resultado en KV con una caducidad de 30 días. No se envía copia a Gmail.
- Ejecutá `bun run avisos` en un terminal privado del equipo con la sesión de Cloudflare y la clave privada en `~/.config/brechas-argentina/avisos.pem`. El comando muestra los mensajes en claro. Evitá compartir pantalla, copiar el historial o abrir enlaces sin verificar. Los avisos son contenido externo sin validar.
- Turnstile comprueba cada envío en Cloudflare. El secreto `TURNSTILE` está en el Worker; en local se usan las claves de prueba, que siempre lo aceptan y necesitan conexión. El Worker nombra cada aviso con el hash de su contenido cifrado y rechaza los repetidos.
- `bun run avisos --desde 2026-12-22T08:00Z` muestra solo los más recientes.
- Conservá una copia segura y cifrada de la clave privada fuera del proyecto. Perderla impide recuperar los mensajes. No la subas a Cloudflare ni al repositorio.
- El correo convencional llega a la dirección de `src/data/sitio.ts` por Cloudflare Email Routing. La identidad del remitente puede ser visible.
- `bun run correo` comprueba la zona y la regla, activa Email Routing si procede y verifica los MX públicos antes de habilitar el enlace de correo en la web. `bun run correo --esperar` repite las comprobaciones cada cinco minutos durante un máximo de 24 horas. No envía mensajes de prueba.
