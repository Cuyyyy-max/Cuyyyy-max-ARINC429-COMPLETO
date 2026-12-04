import test from "node:test";
import assert from "node:assert/strict";
import { GeneradorARINC429 } from "../src/servidor/servicios/generadorARINC429.ts";
import type { Instrumento } from "../src/servidor/modelos/instrumento.ts";

function instrumento(overrides: Partial<Instrumento> = {}): Instrumento {
  return {
    id: 1,
    nombre: "Prueba",
    descripcion: "",
    valorMinimo: -100,
    valorMaximo: 100,
    unidadMedida: "u",
    labelOctal: "203",
    sdi: 2,
    tipoCodificacion: "BNR",
    configuracionDatos: { bitsDato: 19, resolucion: 1, permiteNegativos: true },
    ssm: 1,
    activo: true,
    creadoEl: "",
    actualizadoEl: "",
    ...overrides
  };
}

test("genera una palabra de 32 bits con todos los campos", () => {
  const generador = new GeneradorARINC429();
  const resultado = generador.generar(instrumento(), 42);
  const palabra = BigInt(`0b${resultado.binario}`);
  const campos = generador.extraerCampos(palabra);

  assert.equal(resultado.binario.length, 32);
  assert.equal(campos.label, 0o203);
  assert.equal(campos.sdi, 2);
  assert.equal(campos.ssm, 1);
  assert.equal(campos.paridad, resultado.campos.paridad);
  assert.equal(generador.validarParidadImpar(palabra), true);
});

test("calcula paridad impar", () => {
  const generador = new GeneradorARINC429();
  const resultado = generador.generar(instrumento(), 0);
  const palabra = BigInt(`0b${resultado.binario}`);
  assert.equal(generador.validarParidadImpar(palabra), true);
});

test("codifica valores negativos BNR en complemento de dos", () => {
  const generador = new GeneradorARINC429();
  const resultado = generador.generar(instrumento({ valorMinimo: -100 }), -1);
  const campos = generador.extraerCampos(BigInt(`0b${resultado.binario}`));
  assert.equal(campos.datos, 524287);
});

test("codifica BCD y datos discretos", () => {
  const generador = new GeneradorARINC429();
  const bcd = generador.generar(instrumento({
    tipoCodificacion: "BCD",
    configuracionDatos: { digitos: 3 },
    valorMinimo: 0,
    valorMaximo: 999
  }), 123);
  const datosBcd = generador.extraerCampos(BigInt(`0b${bcd.binario}`)).datos;
  assert.equal(datosBcd, 0x123);

  const discreta = generador.generar(instrumento({
    tipoCodificacion: "DISCRETA",
    configuracionDatos: { mascara: 0xff },
    valorMinimo: 0,
    valorMaximo: 255
  }), 165);
  const datosDiscretos = generador.extraerCampos(BigInt(`0b${discreta.binario}`)).datos;
  assert.equal(datosDiscretos, 165);
});

test("rechaza valor fuera de rango", () => {
  const generador = new GeneradorARINC429();
  assert.throws(
    () => generador.generar(instrumento(), 101),
    (error: unknown) => error instanceof Error && "codigo" in error
  );
});
