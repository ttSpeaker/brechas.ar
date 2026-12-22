![Portada de Brechas Argentina con los últimos casos del registro y los incidentes de 2025 según el CERT.ar](.github/portada.png)

# Brechas Argentina

Registro público de brechas de seguridad y exposición de datos personales en Argentina. Cada ficha recoge la organización, la fecha, los datos afectados, el nivel de riesgo y las fuentes públicas del caso.

[Casos](migrations/0001_registro.sql) · [Agregar un incidente](DEVELOPMENT.md#agregar-un-incidente) · [Seguridad](.github/SECURITY.md)

> **En construcción.** El nombre y el dominio son provisorios. El sitio todavía no está publicado.

Es un fork de [brechas.es](https://github.com/midudev/brechas.es), de Miguel Ángel Durán (midudev).

## Qué incluye

- **Registro:** brechas y organizaciones con buscador y filtros por año, sector y riesgo.
- **Guías:** qué hacer si se filtró tu DNI, CBU, tarjeta, contraseña, teléfono o datos de salud, con los trámites del BCRA, la AAIP y la UFECI.
- **Estadísticas:** los incidentes que informa cada año el CERT.ar, con descarga en CSV y JSON.
- **Avisos privados:** un formulario que cifra el mensaje en el navegador y funciona sin nombre ni correo.

## MCP

La herramienta `search_breaches` permite consultar el registro desde un asistente. Busca por empresa u organismo, fecha del aviso, nivel de riesgo o datos afectados y devuelve las fichas con sus fuentes.

Mientras el sitio no esté publicado, funciona en local: arrancá el proyecto con `bun run dev` y agregá el servidor.

### Codex

```bash
codex mcp add brechas-argentina --url http://localhost:4321/mcp
```

### Claude Code

```bash
claude mcp add --transport http brechas-argentina http://localhost:4321/mcp
```

## Colaborar

Podés abrir un pull request con una corrección, una mejora o un incidente **ya público**. Incluí la fuente: los pasos están en [DEVELOPMENT.md](DEVELOPMENT.md#agregar-un-incidente). Los issues y los pull requests son públicos: para información confidencial leé [SECURITY.md](.github/SECURITY.md).

Para instalar el proyecto, seguí [DEVELOPMENT.md](DEVELOPMENT.md).

## Licencia

El código se distribuye bajo la [licencia MIT](LICENSE). Los nombres y logotipos de las organizaciones pertenecen a sus titulares y se usan para identificar las fichas. Los íconos que requieren atribución figuran en [public/logos/LICENSE.md](public/logos/LICENSE.md).
