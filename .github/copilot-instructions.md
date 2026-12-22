# Idioma

- Commits, documentación y textos del sitio en español rioplatense, con voseo.

# Tests

- Si un PR no tiene tests, agregá uno antes de que se apruebe.
- Escribí los tests en e2e/*.test.ts con bun:test. Nada de dependencias nuevas.
- Si la lógica que hay que probar está en un .astro, sacala a una función en src/data/ y que la página la use.
