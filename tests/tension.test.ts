import test from "node:test";
import assert from "node:assert/strict";
import { ServicioTension } from "../src/servidor/servicios/servicioTension.ts";

test("calcula relacion lineal de 5 a 12 V", () => {
  const servicio = new ServicioTension();
  assert.equal(
    servicio.calcular(50, 0, 100).tensionConsignaMilivoltios,
    8500
  );
  assert.equal(
    servicio.calcular(0, 0, 100).tensionConsignaMilivoltios,
    5000
  );
  assert.equal(
    servicio.calcular(100, 0, 100).tensionConsignaMilivoltios,
    12000
  );
});

test("rechaza valor fuera del rango", () => {
  const servicio = new ServicioTension();
  assert.throws(
    () => servicio.calcular(101, 0, 100),
    (error: unknown) => error instanceof Error && "codigo" in error
  );
});
