import type { DatabaseSync } from "node:sqlite";
import type { DatosInstrumento, TipoCodificacion } from "../modelos/instrumento.ts";
import { RepositorioInstrumentos } from "../datos/repositorioInstrumentos.ts";

export class ErrorInstrumento extends Error {
  readonly codigo: string;

  constructor(codigo: string, mensaje: string) {
    super(mensaje);
    this.codigo = codigo;
  }
}

export class ServicioInstrumentos {
  readonly repositorio: RepositorioInstrumentos;
  private readonly baseDatos: DatabaseSync;

  constructor(baseDatos: DatabaseSync) {
    this.baseDatos = baseDatos;
    this.repositorio = new RepositorioInstrumentos(baseDatos);
  }

  listar() {
    return this.repositorio.listar();
  }

  obtener(id: number) {
    return this.repositorio.obtenerPorId(id);
  }

  crear(datos: DatosInstrumento) {
    this.validar(datos);
    return this.repositorio.crear(datos);
  }

  actualizar(id: number, datos: DatosInstrumento) {
    this.validar(datos);
    return this.repositorio.actualizar(id, datos);
  }

  eliminar(id: number, confirmado = false) {
    const instrumento = this.repositorio.obtenerPorId(id);
    if (!instrumento) return false;
    const fila = this.baseDatos.prepare(
      "SELECT COUNT(*) AS cantidad FROM envios WHERE instrumento_id = ?"
    ).get(id) as { cantidad: number };
    if (fila.cantidad > 0 && !confirmado) {
      throw new ErrorInstrumento(
        "INSTRUMENTO_CON_ENVIOS",
        "El instrumento tiene envios asociados. Confirme su eliminacion."
      );
    }
    if (fila.cantidad > 0) {
      this.baseDatos.prepare("DELETE FROM envios WHERE instrumento_id = ?").run(id);
    }
    return this.repositorio.eliminar(id);
  }

  private validar(datos: DatosInstrumento): void {
    if (!datos.nombre?.trim()) throw new ErrorInstrumento("NOMBRE_VACIO", "El nombre no puede estar vacio.");
    if (!datos.unidadMedida?.trim()) throw new ErrorInstrumento("UNIDAD_VACIA", "La unidad de medida es obligatoria.");
    if (!Number.isFinite(datos.valorMinimo) || !Number.isFinite(datos.valorMaximo)) {
      throw new ErrorInstrumento("RANGO_INVALIDO", "Los valores minimo y maximo deben ser numericos.");
    }
    if (datos.valorMinimo > datos.valorMaximo) {
      throw new ErrorInstrumento("RANGO_INVERTIDO", "El valor minimo no puede ser mayor que el maximo.");
    }
    if (!/^[0-7]{3}$/.test(datos.labelOctal)) {
      throw new ErrorInstrumento("LABEL_INVALIDO", "El LABEL debe tener 3 digitos octales (000-377).");
    }
    if (!Number.isInteger(datos.sdi) || datos.sdi < 0 || datos.sdi > 3) {
      throw new ErrorInstrumento("SDI_INVALIDO", "El SDI debe ser un valor entero entre 0 y 3.");
    }
    if (!Number.isInteger(datos.ssm) || datos.ssm < 0 || datos.ssm > 3) {
      throw new ErrorInstrumento("SSM_INVALIDO", "El SSM debe ser un valor entero entre 0 y 3.");
    }
    const tipos: TipoCodificacion[] = ["BNR", "BCD", "DISCRETA"];
    if (!tipos.includes(datos.tipoCodificacion)) {
      throw new ErrorInstrumento("CODIFICACION_INVALIDA", "La codificacion debe ser BNR, BCD o DISCRETA.");
    }
    if (!datos.configuracionDatos || typeof datos.configuracionDatos !== "object" || Array.isArray(datos.configuracionDatos)) {
      throw new ErrorInstrumento("CONFIGURACION_INCOMPLETA", "La configuracion de datos es obligatoria.");
    }

    if (datos.tipoCodificacion === "BNR") {
      const { bitsDato, resolucion, permiteNegativos } = datos.configuracionDatos;
      if (!Number.isInteger(bitsDato) || Number(bitsDato) < 1 || Number(bitsDato) > 19) {
        throw new ErrorInstrumento("CONFIGURACION_INCOMPLETA", "BNR requiere bitsDato entre 1 y 19.");
      }
      if (!Number.isFinite(resolucion) || Number(resolucion) <= 0) {
        throw new ErrorInstrumento("CONFIGURACION_INCOMPLETA", "BNR requiere una resolucion positiva.");
      }
      if (typeof permiteNegativos !== "boolean") {
        throw new ErrorInstrumento("CONFIGURACION_INCOMPLETA", "BNR requiere permiteNegativos.");
      }
    }
    if (datos.tipoCodificacion === "BCD") {
      const digitos = datos.configuracionDatos.digitos;
      if (!Number.isInteger(digitos) || Number(digitos) < 1 || Number(digitos) > 5) {
        throw new ErrorInstrumento("CONFIGURACION_INCOMPLETA", "BCD requiere entre 1 y 5 digitos.");
      }
    }
    if (datos.tipoCodificacion === "DISCRETA" && typeof datos.configuracionDatos.mascara !== "number") {
      throw new ErrorInstrumento("CONFIGURACION_INCOMPLETA", "DISCRETA requiere una mascara numerica.");
    }
  }
}
