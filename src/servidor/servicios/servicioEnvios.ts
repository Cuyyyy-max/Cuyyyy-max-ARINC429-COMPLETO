import type { DatabaseSync } from "node:sqlite";
import type { DatosEnvio } from "../modelos/envio.ts";
import { RepositorioInstrumentos } from "../datos/repositorioInstrumentos.ts";
import { RepositorioEnvios } from "../datos/repositorioEnvios.ts";
import { GeneradorARINC429 } from "../servicios/generadorARINC429.ts";

export class ErrorEnvio extends Error {
  readonly codigo: string;

  constructor(codigo: string, mensaje: string) {
    super(mensaje);
    this.codigo = codigo;
  }
}

export class ServicioEnvios {
  readonly repositorioEnvios: RepositorioEnvios;
  readonly repositorioInstrumentos: RepositorioInstrumentos;
  private readonly generador: GeneradorARINC429;

  constructor(baseDatos: DatabaseSync) {
    this.repositorioEnvios = new RepositorioEnvios(baseDatos);
    this.repositorioInstrumentos = new RepositorioInstrumentos(baseDatos);
    this.generador = new GeneradorARINC429();
  }

  listar() {
    return this.repositorioEnvios.listar();
  }

  obtener(id: number) {
    return this.repositorioEnvios.obtenerPorId(id);
  }

  crear(datos: DatosEnvio) {
    if (!Number.isInteger(datos.instrumentoId)) {
      throw new ErrorEnvio("INSTRUMENTO_INVALIDO", "Debe seleccionar un instrumento valido.");
    }
    if (typeof datos.valorEnviado !== "number" || !Number.isFinite(datos.valorEnviado)) {
      throw new ErrorEnvio("VALOR_INVALIDO", "El valor enviado debe ser numerico.");
    }

    const instrumento = this.repositorioInstrumentos.obtenerPorId(datos.instrumentoId);
    if (!instrumento) {
      throw new ErrorEnvio("INSTRUMENTO_INEXISTENTE", "El instrumento seleccionado no existe.");
    }
    if (!instrumento.activo) {
      throw new ErrorEnvio("INSTRUMENTO_INACTIVO", "El instrumento seleccionado esta inactivo.");
    }
    if (datos.valorEnviado < instrumento.valorMinimo) {
      throw new ErrorEnvio("VALOR_BAJO", `El valor no puede ser menor que ${instrumento.valorMinimo}.`);
    }
    if (datos.valorEnviado > instrumento.valorMaximo) {
      throw new ErrorEnvio("VALOR_ALTO", `El valor no puede ser mayor que ${instrumento.valorMaximo}.`);
    }

    const palabra = this.generador.generar(instrumento, datos.valorEnviado);

    return this.repositorioEnvios.crear({
      instrumentoId: datos.instrumentoId,
      valorEnviado: datos.valorEnviado,
      estadoValidacion: "valido",
      palabraArinc: palabra.binario,
      estadoTransmision: "pendiente",
      motivoRechazo: null
    });
  }

  eliminar(id: number) {
    return this.repositorioEnvios.eliminar(id);
  }
}
