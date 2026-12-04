export type TipoCodificacion = "BNR" | "BCD" | "DISCRETA";

export interface ConfiguracionDatos {
  bitsDato?: number;
  resolucion?: number;
  permiteNegativos?: boolean;
  digitos?: number;
  mascara?: number;
  [clave: string]: unknown;
}

export interface Instrumento {
  id: number;
  nombre: string;
  descripcion: string;
  valorMinimo: number;
  valorMaximo: number;
  unidadMedida: string;
  labelOctal: string;
  sdi: number;
  tipoCodificacion: TipoCodificacion;
  configuracionDatos: ConfiguracionDatos;
  ssm: number;
  activo: boolean;
  creadoEl: string;
  actualizadoEl: string;
}

export interface DatosInstrumento {
  nombre: string;
  descripcion?: string;
  valorMinimo: number;
  valorMaximo: number;
  unidadMedida: string;
  labelOctal: string;
  sdi: number;
  tipoCodificacion: TipoCodificacion;
  configuracionDatos: ConfiguracionDatos;
  ssm: number;
  activo?: boolean;
}
