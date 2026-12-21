# brechas.ar

Registro público de brechas de seguridad y exposición de datos personales en Argentina. Cada ficha recoge la entidad u organismo, la fecha, los datos afectados, el nivel de riesgo y las fuentes públicas del caso.

Iniciativa comunitaria inspirada en [brechas.es](https://github.com/midudev/brechas.es).

## Qué incluye

- **Registro:** brechas y empresas con buscador y filtros por año y riesgo. Los criterios explican cómo se verifican los casos.
- **Fuentes verificadas:** resoluciones de la AAIP, reportes de CERT.ar, comunicados oficiales de las entidades y coberturas periodísticas documentadas.
- **Avisos privados:** un formulario que cifra el mensaje en el navegador con cifrado de conocimiento cero (AES-GCM + RSA-OAEP) y funciona sin nombre ni correo.

## MCP

La herramienta `search_breaches` permite consultar el registro público de brechas.ar. Busca por empresa u organismo, fecha del aviso, nivel de riesgo o datos afectados y devuelve las fichas con sus fuentes.

### Codex

```bash
codex mcp add brechas-ar --url https://brechas.ar/mcp
```

### Claude Code

```bash
claude mcp add --transport http brechas-ar https://brechas.ar/mcp
```

## Colaborar

Puedes abrir una propuesta de cambio con una corrección, una mejora o un incidente **ya público**. Incluye la fuente. Las incidencias y las propuestas de cambio de GitHub son públicas. Para información confidencial consulta [SECURITY.md](.github/SECURITY.md).

Para instalar el proyecto, añadir un incidente o ejecutar en desarrollo local, sigue [DEVELOPMENT.md](DEVELOPMENT.md).

## Licencia

El código se distribuye bajo la [licencia MIT](LICENSE). Los nombres y logotipos de las empresas pertenecen a sus titulares y se utilizan para identificar las fichas del registro. Los iconos que requieren atribución figuran en [public/logos/LICENSE.md](public/logos/LICENSE.md).
