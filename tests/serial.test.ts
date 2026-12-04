import test from "node:test";
import assert from "node:assert/strict";
import { ServicioSerial, ErrorSerial } from "../src/servidor/servicios/servicioSerial.ts";

test("rechaza palabra que no tiene 32 bits", async () => {
  const servicio = new ServicioSerial();
  await assert.rejects(
    () => servicio.enviarPalabra("1010"),
    (error: unknown) => error instanceof ErrorSerial && error.codigo === "PALABRA_INVALIDA"
  );
});

test("simula envio de palabra en modo laboratorio", async () => {
  const servicio = new ServicioSerial();
  await servicio.configurar("COM1", 9600, "simulacion");
  const resultado = await servicio.enviarPalabra("1".repeat(32));

  assert.equal(resultado.enviado, true);
  assert.equal(resultado.modo, "simulacion");
  assert.equal(resultado.instruccion, "A:FFFFFFFF");
});

test("rechaza tension fuera del rango", async () => {
  const servicio = new ServicioSerial();
  await assert.rejects(
    () => servicio.enviarConsignaTension(4000),
    (error: unknown) => error instanceof ErrorSerial && error.codigo === "TENSION_INVALIDA"
  );
});
