import type { DatabaseSync } from "node:sqlite";
import type { DatosInstrumento, Instrumento } from "../modelos/instrumento.ts";

type FilaInstrumento = {
  id: number;
  nombre: string;
  descripcion: string;
  valor_minimo: number;
  valor_maximo: number;
  unidad_medida: string;
  label_octal: string;
  sdi: number;
  tipo_codificacion: Instrumento["tipoCodificacion"];
  configuracion_datos: string;
  ssm: number;
  activo: number;
  creado_el: string;
  actualizado_el: string;
};

function convertirFila(fila: FilaInstrumento): Instrumento {
  return {
    id: fila.id,
    nombre: fila.nombre,
    descripcion: fila.descripcion,
    valorMinimo: fila.valor_minimo,
    valorMaximo: fila.valor_maximo,
    unidadMedida: fila.unidad_medida,
    labelOctal: fila.label_octal,
    sdi: fila.sdi,
    tipoCodificacion: fila.tipo_codificacion,
    configuracionDatos: JSON.parse(fila.configuracion_datos),
    ssm: fila.ssm,
    activo: Boolean(fila.activo),
    creadoEl: fila.creado_el,
    actualizadoEl: fila.actualizado_el
  };
}

export class RepositorioInstrumentos {
  private readonly baseDatos: DatabaseSync;

  constructor(baseDatos: DatabaseSync) {
    this.baseDatos = baseDatos;
  }

  listar(): Instrumento[] {
    const filas = this.baseDatos.prepare("SELECT * FROM instrumentos ORDER BY id").all() as FilaInstrumento[];
    return filas.map(convertirFila);
  }

  obtenerPorId(id: number): Instrumento | undefined {
    const fila = this.baseDatos.prepare("SELECT * FROM instrumentos WHERE id = ?").get(id) as FilaInstrumento | undefined;
    return fila ? convertirFila(fila) : undefined;
  }

  crear(datos: DatosInstrumento): Instrumento {
    const resultado = this.baseDatos.prepare(`
      INSERT INTO instrumentos (
        nombre, descripcion, valor_minimo, valor_maximo, unidad_medida,
        label_octal, sdi, tipo_codificacion, configuracion_datos, ssm, activo
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      datos.nombre,
      datos.descripcion ?? "",
      datos.valorMinimo,
      datos.valorMaximo,
      datos.unidadMedida,
      datos.labelOctal,
      datos.sdi,
      datos.tipoCodificacion,
      JSON.stringify(datos.configuracionDatos),
      datos.ssm,
      datos.activo === false ? 0 : 1
    );

    return this.obtenerPorId(Number(resultado.lastInsertRowid))!;
  }

  actualizar(id: number, datos: DatosInstrumento): Instrumento | undefined {
    const existente = this.obtenerPorId(id);
    if (!existente) return undefined;

    this.baseDatos.prepare(`
      UPDATE instrumentos SET
        nombre = ?, descripcion = ?, valor_minimo = ?, valor_maximo = ?, unidad_medida = ?,
        label_octal = ?, sdi = ?, tipo_codificacion = ?, configuracion_datos = ?, ssm = ?,
        activo = ?, actualizado_el = datetime('now')
      WHERE id = ?
    `).run(
      datos.nombre,
      datos.descripcion ?? "",
      datos.valorMinimo,
      datos.valorMaximo,
      datos.unidadMedida,
      datos.labelOctal,
      datos.sdi,
      datos.tipoCodificacion,
      JSON.stringify(datos.configuracionDatos),
      datos.ssm,
      datos.activo === false ? 0 : 1,
      id
    );

    return this.obtenerPorId(id);
  }

  eliminar(id: number): boolean {
    const resultado = this.baseDatos.prepare("DELETE FROM instrumentos WHERE id = ?").run(id);
    return resultado.changes > 0;
  }
}
