export type EstadoValidacion = "valido" | "rechazado";
export type EstadoTransmision = "pendiente" | "transmitido" | "error";

export interface Envio {
  id: number;
  instrumentoId: number;
  nombreInstrumento: string;
  valorEnviado: number;
  fechaHora: string;
  estadoValidacion: EstadoValidacion;
  palabraArinc: string | null;
  estadoTransmision: EstadoTransmision;
  motivoRechazo: string | null;
}

export interface DatosEnvio {
  instrumentoId: number;
  valorEnviado: number;
}
