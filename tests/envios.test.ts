import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { ServicioEnvios, ErrorEnvio } from "../src/servidor/servicios/servicioEnvios.ts";
import { ServicioInstrumentos } from "../src/servidor/servicios/servicioInstrumentos.ts";

function crearBaseDatosPrueba() {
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
    CREATE TABLE envios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      instrumento_id INTEGER NOT NULL,
      valor_enviado REAL NOT NULL,
      fecha_hora TEXT NOT NULL DEFAULT '2026-01-01',
      estado_validacion TEXT NOT NULL,
      palabra_arinc TEXT,
      estado_transmision TEXT NOT NULL,
      motivo_rechazo TEXT
    );
  `);
  return baseDatos;
}

function crearInstrumento(baseDatos: DatabaseSync, activo = true) {
  return new ServicioInstrumentos(baseDatos).crear({
    nombre: "Velocidad",
    descripcion: "",
    valorMinimo: 0,
    valorMaximo: 100,
    unidadMedida: "nudos",
    labelOctal: "310",
    sdi: 0,
    tipoCodificacion: "BNR",
    configuracionDatos: { bitsDato: 19, resolucion: 1, permiteNegativos: false },
    ssm: 0,
    activo
  });
}

test("crear envio dentro del rango", () => {
  const baseDatos = crearBaseDatosPrueba();
  const instrumento = crearInstrumento(baseDatos);
  const envio = new ServicioEnvios(baseDatos).crear({
    instrumentoId: instrumento.id,
    valorEnviado: 75
  });

  assert.equal(envio.estadoValidacion, "valido");
  assert.equal(envio.valorEnviado, 75);
  assert.equal(envio.estadoTransmision, "pendiente");
});

test("rechazar valores fuera del rango", () => {
  const baseDatos = crearBaseDatosPrueba();
  const instrumento = crearInstrumento(baseDatos);
  const servicio = new ServicioEnvios(baseDatos);

  assert.throws(
    () => servicio.crear({ instrumentoId: instrumento.id, valorEnviado: -1 }),
    (error: unknown) => error instanceof ErrorEnvio && error.codigo === "VALOR_BAJO"
  );
  assert.throws(
    () => servicio.crear({ instrumentoId: instrumento.id, valorEnviado: 101 }),
    (error: unknown) => error instanceof ErrorEnvio && error.codigo === "VALOR_ALTO"
  );
});

test("rechazar instrumento inexistente o inactivo", () => {
  const baseDatos = crearBaseDatosPrueba();
  const inactivo = crearInstrumento(baseDatos, false);
  const servicio = new ServicioEnvios(baseDatos);

  assert.throws(
    () => servicio.crear({ instrumentoId: 999, valorEnviado: 50 }),
    (error: unknown) => error instanceof ErrorEnvio && error.codigo === "INSTRUMENTO_INEXISTENTE"
  );
  assert.throws(
    () => servicio.crear({ instrumentoId: inactivo.id, valorEnviado: 50 }),
    (error: unknown) => error instanceof ErrorEnvio && error.codigo === "INSTRUMENTO_INACTIVO"
  );
});

test("bloquear eliminacion de instrumento con envios asociados", () => {
  const baseDatos = crearBaseDatosPrueba();
  const instrumento = crearInstrumento(baseDatos);
  new ServicioEnvios(baseDatos).crear({ instrumentoId: instrumento.id, valorEnviado: 50 });
  const servicioInstrumentos = new ServicioInstrumentos(baseDatos);

  assert.throws(
    () => servicioInstrumentos.eliminar(instrumento.id),
    (error: unknown) => error instanceof Error && "codigo" in error
      && (error as { codigo: string }).codigo === "INSTRUMENTO_CON_ENVIOS"
  );
  assert.equal(servicioInstrumentos.eliminar(instrumento.id, true), true);
});
