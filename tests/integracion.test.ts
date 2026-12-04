import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { ServicioInstrumentos } from "../src/servidor/servicios/servicioInstrumentos.ts";
import { ServicioEnvios } from "../src/servidor/servicios/servicioEnvios.ts";
import { GeneradorARINC429 } from "../src/servidor/servicios/generadorARINC429.ts";
import { ServicioTension } from "../src/servidor/servicios/servicioTension.ts";

test("flujo integrado instrumento-envio-palabra-tension", () => {
  const baseDatos = new DatabaseSync(":memory:");
  baseDatos.exec(`
    CREATE TABLE instrumentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL, descripcion TEXT NOT NULL DEFAULT '',
      valor_minimo REAL NOT NULL, valor_maximo REAL NOT NULL,
      unidad_medida TEXT NOT NULL, label_octal TEXT NOT NULL,
      sdi INTEGER NOT NULL, tipo_codificacion TEXT NOT NULL,
      configuracion_datos TEXT NOT NULL, ssm INTEGER NOT NULL,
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

  const instrumento = new ServicioInstrumentos(baseDatos).crear({
    nombre: "Altitud integrada",
    descripcion: "",
    valorMinimo: 0,
    valorMaximo: 100,
    unidadMedida: "porcentaje",
    labelOctal: "203",
    sdi: 0,
    tipoCodificacion: "BNR",
    configuracionDatos: { bitsDato: 19, resolucion: 1, permiteNegativos: false },
    ssm: 0,
    activo: true
  });

  const envio = new ServicioEnvios(baseDatos).crear({
    instrumentoId: instrumento.id,
    valorEnviado: 50
  });
  const palabra = new GeneradorARINC429().generar(instrumento, envio.valorEnviado);
  const tension = new ServicioTension().calcular(50, 0, 100);

  assert.equal(envio.estadoValidacion, "valido");
  assert.equal(palabra.binario.length, 32);
  assert.equal(palabra.campos.label, 0o203);
  assert.equal(tension.tensionConsignaMilivoltios, 8500);
});
