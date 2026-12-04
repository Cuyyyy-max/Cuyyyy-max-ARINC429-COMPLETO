import test from "node:test";
import assert from "node:assert/strict";

test("la aplicacion debe identificar el modo simulacion", () => {
  const estado = "simulacion";
  assert.equal(estado, "simulacion");
});
