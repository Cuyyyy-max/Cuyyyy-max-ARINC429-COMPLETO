import type { DatabaseSync } from "node:sqlite";
import type { Envio } from "../modelos/envio.ts";

type FilaEnvio = {
  id: number;
  instrumento_id: number;
  nombre_instrumento: string;
  valor_enviado: number;
  fecha_hora: string;
  estado_validacion: Envio["estadoValidacion"];
  palabra_arinc: string | null;
  estado_transmision: Envio["estadoTransmision"];
  motivo_rechazo: string | null;
};

function convertirFila(fila: FilaEnvio): Envio {
  return {
    id: fila.id,
    instrumentoId: fila.instrumento_id,
    nombreInstrumento: fila.nombre_instrumento,
    valorEnviado: fila.valor_enviado,
    fechaHora: fila.fecha_hora,
    estadoValidacion: fila.estado_validacion,
    palabraArinc: fila.palabra_arinc,
    estadoTransmision: fila.estado_transmision,
    motivoRechazo: fila.motivo_rechazo
  };
}

export class RepositorioEnvios {
  private readonly baseDatos: DatabaseSync;

  constructor(baseDatos: DatabaseSync) {
    this.baseDatos = baseDatos;
  }

  listar(): Envio[] {
    const filas = this.baseDatos.prepare(`
      SELECT e.*, i.nombre AS nombre_instrumento
      FROM envios e
      JOIN instrumentos i ON i.id = e.instrumento_id
      ORDER BY e.id DESC
    `).all() as FilaEnvio[];
    return filas.map(convertirFila);
  }

  obtenerPorId(id: number): Envio | undefined {
    const fila = this.baseDatos.prepare(`
      SELECT e.*, i.nombre AS nombre_instrumento
      FROM envios e
      JOIN instrumentos i ON i.id = e.instrumento_id
      WHERE e.id = ?
    `).get(id) as FilaEnvio | undefined;
    return fila ? convertirFila(fila) : undefined;
  }

  crear(envio: Omit<Envio, "id" | "nombreInstrumento" | "fechaHora">): Envio {
    const resultado = this.baseDatos.prepare(`
      INSERT INTO envios (
        instrumento_id, valor_enviado, estado_validacion,
        palabra_arinc, estado_transmision, motivo_rechazo
      ) VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      envio.instrumentoId,
      envio.valorEnviado,
      envio.estadoValidacion,
      envio.palabraArinc,
      envio.estadoTransmision,
      envio.motivoRechazo
    );
    return this.obtenerPorId(Number(resultado.lastInsertRowid))!;
  }

  actualizar(id: number, palabraArinc: string, estadoTransmision: Envio["estadoTransmision"]): Envio | undefined {
    this.baseDatos.prepare(`
      UPDATE envios
      SET palabra_arinc = ?, estado_transmision = ?
      WHERE id = ?
    `).run(palabraArinc, estadoTransmision, id);
    return this.obtenerPorId(id);
  }

  eliminar(id: number): boolean {
    const resultado = this.baseDatos.prepare("DELETE FROM envios WHERE id = ?").run(id);
    return resultado.changes > 0;
  }

  contarPorInstrumento(instrumentoId: number): number {
    const fila = this.baseDatos.prepare(
      "SELECT COUNT(*) AS cantidad FROM envios WHERE instrumento_id = ?"
    ).get(instrumentoId) as { cantidad: number };
    return fila.cantidad;
  }
}
