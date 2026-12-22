import { readdirSync, readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'

const consultas = [
  'SELECT b.*, e.nombre FROM brechas b JOIN empresas e ON e.id = b.empresa ORDER BY b.fecha DESC, b.rowid DESC',
  'SELECT id, nombre, sector, publica, privacidad FROM empresas ORDER BY id',
  'SELECT empresa, fecha, titulo, url FROM fuentes ORDER BY empresa, fecha, orden',
  'SELECT id, nombre, descripcion FROM origenes ORDER BY id',
  'SELECT * FROM sanciones ORDER BY fecha DESC, empresa',
]

/** Aplica en memoria las migraciones, en orden, y lee el registro. */
export function leerRegistro() {
  const db = new DatabaseSync(':memory:')
  try {
    for (const archivo of readdirSync('migrations')
      .filter((nombre) => nombre.endsWith('.sql'))
      .sort())
      db.exec(readFileSync('migrations/' + archivo, 'utf8'))
    const [brechas, empresas, fuentes, origenes, sanciones] = consultas.map((sql) =>
      db.prepare(sql).all(),
    )
    return {
      brechas,
      empresas,
      fuentes,
      origenes,
      sanciones,
      historial: Map.groupBy(brechas, (b) => b.empresa),
    }
  } finally {
    db.close()
  }
}
