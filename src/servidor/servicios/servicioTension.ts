export interface ResultadoTension {
  valorOriginal: number;
  minimoInstrumento: number;
  maximoInstrumento: number;
  tensionMinimaMilivoltios: number;
  tensionMaximaMilivoltios: number;
  tensionConsignaMilivoltios: number;
  tensionConsignaVoltios: number;
  salidaFisica: "no_habilitada" | "laboratorio" | "hardware";
}

export class ErrorTension extends Error {
  readonly codigo: string;

  constructor(codigo: string, mensaje: string) {
    super(mensaje);
    this.codigo = codigo;
  }
}

export class ServicioTension {
  calcular(
    valorOriginal: number,
    minimoInstrumento: number,
    maximoInstrumento: number,
    tensionMinimaMilivoltios = 5000,
    tensionMaximaMilivoltios = 12000,
    salidaFisica: ResultadoTension["salidaFisica"] = "no_habilitada"
  ): ResultadoTension {
    if (!Number.isFinite(valorOriginal) || !Number.isFinite(minimoInstrumento) || !Number.isFinite(maximoInstrumento)) {
      throw new ErrorTension("VALORES_INVALIDOS", "Todos los valores deben ser numericos.");
    }
    if (minimoInstrumento >= maximoInstrumento) {
      throw new ErrorTension("RANGO_INVALIDO", "El rango del instrumento debe ser creciente.");
    }
    if (tensionMinimaMilivoltios < 5000 || tensionMaximaMilivoltios > 12000 ||
        tensionMinimaMilivoltios >= tensionMaximaMilivoltios) {
      throw new ErrorTension("RANGO_TENSION_INVALIDO", "La tension debe crecer dentro de 5000 a 12000 mV.");
    }
    if (valorOriginal < minimoInstrumento || valorOriginal > maximoInstrumento) {
      throw new ErrorTension("VALOR_FUERA_RANGO", "El valor original esta fuera del rango del instrumento.");
    }

    const proporcion = (valorOriginal - minimoInstrumento) / (maximoInstrumento - minimoInstrumento);
    const milivoltios = Math.round(
      tensionMinimaMilivoltios +
      proporcion * (tensionMaximaMilivoltios - tensionMinimaMilivoltios)
    );

    return {
      valorOriginal,
      minimoInstrumento,
      maximoInstrumento,
      tensionMinimaMilivoltios,
      tensionMaximaMilivoltios,
      tensionConsignaMilivoltios: milivoltios,
      tensionConsignaVoltios: milivoltios / 1000,
      salidaFisica
    };
  }
}
