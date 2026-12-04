import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { ServicioInstrumentos, ErrorInstrumento } from "../src/servidor/servicios/servicioInstrumentos.ts";

function crearBasePrueba() {
  const baseDatos = new DatabaseSync(":memory:");
  baseDatos.exec(`
    CREATE TABLE instrumentos (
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
      creado_el TEXT NOT NULL DEFAULT '2026-01-01',
      actualizado_el TEXT NOT NULL DEFAULT '2026-01-01'
    );
  `);
  return baseDatos;
}

function datosValidos() {
  return {
    nombre: "Altitud",
    descripcion: "Altitud barometrica",
    valorMinimo: -1000,
    valorMaximo: 50000,
    unidadMedida: "pies",
    labelOctal: "203",
    sdi: 0,
    tipoCodificacion: "BNR" as const,
    configuracionDatos: { bitsDato: 19, resolucion: 4, permiteNegativos: true },
    ssm: 0,
    activo: true
  };
}

test("crear, listar y actualizar instrumentos", () => {
  const servicio = new ServicioInstrumentos(crearBasePrueba());
  const creado = servicio.crear(datosValidos());

  assert.equal(creado.nombre, "Altitud");
  assert.equal(creado.activo, true);
  assert.equal(servicio.listar().length, 1);

  const actualizado = servicio.actualizar(creado.id, { ...datosValidos(), nombre: "Altitud corregida" });
  assert.equal(actualizado?.nombre, "Altitud corregida");
});

test("rechazar nombre vacio y rango invertido", () => {
  const servicio = new ServicioInstrumentos(crearBasePrueba());

  assert.throws(
    () => servicio.crear({ ...datosValidos(), nombre: " " }),
    (error: unknown) => error instanceof ErrorInstrumento && error.codigo === "NOMBRE_VACIO"
  );
  assert.throws(
    () => servicio.crear({ ...datosValidos(), valorMinimo: 20, valorMaximo: 10 }),
    (error: unknown) => error instanceof ErrorInstrumento && error.codigo === "RANGO_INVERTIDO"
  );
});

test("rechazar label, sdi y configuracion invalidos", () => {
  const servicio = new ServicioInstrumentos(crearBasePrueba());

  assert.throws(
    () => servicio.crear({ ...datosValidos(), labelOctal: "399" }),
    (error: unknown) => error instanceof ErrorInstrumento && error.codigo === "LABEL_INVALIDO"
  );
  assert.throws(
    () => servicio.crear({ ...datosValidos(), sdi: 4 }),
    (error: unknown) => error instanceof ErrorInstrumento && error.codigo === "SDI_INVALIDO"
  );
  assert.throws(
    () => servicio.crear({ ...datosValidos(), tipoCodificacion: "BCD", configuracionDatos: {} }),
    (error: unknown) => error instanceof ErrorInstrumento && error.codigo === "CONFIGURACION_INCOMPLETA"
  );
});
