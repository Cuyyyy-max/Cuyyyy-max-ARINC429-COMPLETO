import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";

export function crearBaseDatos(rutaPersonalizada?: string): DatabaseSync {
  const ruta = path.resolve(rutaPersonalizada ?? "./datos/arinc429.db");
  fs.mkdirSync(path.dirname(ruta), { recursive: true });
  const baseDatos = new DatabaseSync(ruta);

  baseDatos.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS instrumentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      descripcion TEXT NOT NULL DEFAULT '',
      valor_minimo REAL NOT NULL,
      valor_maximo REAL NOT NULL,
      unidad_medida TEXT NOT NULL,
      label_octal TEXT NOT NULL,
      sdi INTEGER NOT NULL,
      tipo_codificacion TEXT NOT NULL,
      configuracion_datos TEXT NOT NULL,
      ssm INTEGER NOT NULL,
      activo INTEGER NOT NULL DEFAULT 1,
      creado_el TEXT NOT NULL DEFAULT (datetime('now')),
      actualizado_el TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS envios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      instrumento_id INTEGER NOT NULL,
      valor_enviado REAL NOT NULL,
      fecha_hora TEXT NOT NULL DEFAULT (datetime('now')),
      estado_validacion TEXT NOT NULL,
      palabra_arinc TEXT,
      estado_transmision TEXT NOT NULL DEFAULT 'pendiente',
      motivo_rechazo TEXT,
      FOREIGN KEY (instrumento_id) REFERENCES instrumentos(id)
    );
    CREATE TABLE IF NOT EXISTS configuracion_serial (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      puerto TEXT,
      velocidad INTEGER NOT NULL DEFAULT 9600,
      modo TEXT NOT NULL DEFAULT 'simulacion',
      actualizado_el TEXT NOT NULL DEFAULT (datetime('now'))
    );
    INSERT OR IGNORE INTO configuracion_serial (id, puerto, velocidad, modo)
    VALUES (1, NULL, 9600, 'simulacion');
  `);

  return baseDatos;
}
