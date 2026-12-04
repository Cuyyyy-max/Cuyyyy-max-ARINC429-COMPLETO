import type { Instrumento } from "../modelos/instrumento.ts";

export interface PalabraARINC429 {
  binario: string;
  hexadecimal: string;
  octal: string;
  valor: number;
  campos: {
    label: number;
    sdi: number;
    datos: number;
    ssm: number;
    paridad: number;
  };
}

export class ErrorCodificacionARINC extends Error {
  readonly codigo: string;

  constructor(codigo: string, mensaje: string) {
    super(mensaje);
    this.codigo = codigo;
  }
}

export class GeneradorARINC429 {
  generar(instrumento: Instrumento, valor: number): PalabraARINC429 {
    if (!Number.isFinite(valor)) {
      throw new ErrorCodificacionARINC("VALOR_INVALIDO", "El valor debe ser numerico.");
    }
    if (valor < instrumento.valorMinimo || valor > instrumento.valorMaximo) {
      throw new ErrorCodificacionARINC("VALOR_FUERA_RANGO", "El valor esta fuera del rango del instrumento.");
    }

    const label = parseInt(instrumento.labelOctal, 8);
    const sdi = instrumento.sdi;
    const ssm = instrumento.ssm;
    let datos = this.codificarDatos(instrumento, valor);

    if (datos < 0 || datos > 0x7ffff) {
      throw new ErrorCodificacionARINC("DATOS_FUERA_DE_RANGO", "Los datos exceden 19 bits.");
    }

    let palabra = BigInt(label);
    palabra |= BigInt(sdi) << 8n;
    palabra |= BigInt(datos) << 10n;
    palabra |= BigInt(ssm) << 29n;

    const unos = this.contarUnos(palabra);
    const paridad = unos % 2 === 0 ? 1 : 0;
    palabra |= BigInt(paridad) << 31n;

    const binario = palabra.toString(2).padStart(32, "0");

    return {
      binario,
      hexadecimal: palabra.toString(16).toUpperCase().padStart(8, "0"),
      octal: palabra.toString(8).padStart(11, "0"),
      valor,
      campos: { label, sdi, datos, ssm, paridad }
    };
  }

  validarParidadImpar(palabra: bigint): boolean {
    return this.contarUnos(palabra) % 2 === 1;
  }

  extraerCampos(palabra: bigint) {
    return {
      label: Number(palabra & 0xffn),
      sdi: Number((palabra >> 8n) & 0x3n),
      datos: Number((palabra >> 10n) & 0x7ffffn),
      ssm: Number((palabra >> 29n) & 0x3n),
      paridad: Number((palabra >> 31n) & 0x1n)
    };
  }

  private codificarDatos(instrumento: Instrumento, valor: number): number {
    if (instrumento.tipoCodificacion === "BNR") {
      return this.codificarBNR(instrumento, valor);
    }
    if (instrumento.tipoCodificacion === "BCD") {
      return this.codificarBCD(instrumento, valor);
    }
    return this.codificarDiscreto(instrumento, valor);
  }

  private codificarBNR(instrumento: Instrumento, valor: number): number {
    const configuracion = instrumento.configuracionDatos;
    const resolucion = Number(configuracion.resolucion);
    const bitsDato = Number(configuracion.bitsDato);
    if (!Number.isFinite(resolucion) || resolucion <= 0) {
      throw new ErrorCodificacionARINC("CONFIGURACION_INCOMPLETA", "BNR requiere resolucion positiva.");
    }
    if (bitsDato !== 19) {
      throw new ErrorCodificacionARINC("BITS_BNR_INVALIDOS", "Esta implementacion utiliza 19 bits BNR.");
    }

    const magnitud = Math.round(valor / resolucion);
    if (!configuracion.permiteNegativos && magnitud < 0) {
      throw new ErrorCodificacionARINC("NEGATIVO_NO_PERMITIDO", "La configuracion BNR no permite negativos.");
    }

    if (configuracion.permiteNegativos) {
      if (magnitud < -262144 || magnitud > 262143) {
        throw new ErrorCodificacionARINC("DATOS_FUERA_DE_RANGO", "La magnitud excede el rango BNR de 19 bits.");
      }
      return ((magnitud % 524288) + 524288) % 524288;
    }
    if (magnitud < 0 || magnitud > 0x7ffff) {
      throw new ErrorCodificacionARINC("DATOS_FUERA_DE_RANGO", "La magnitud excede el rango BNR positivo de 19 bits.");
    }
    return magnitud;
  }

  private codificarBCD(instrumento: Instrumento, valor: number): number {
    const digitos = Number(instrumento.configuracionDatos.digitos);
    if (!Number.isInteger(digitos) || digitos < 1 || digitos > 5) {
      throw new ErrorCodificacionARINC("CONFIGURACION_INCOMPLETA", "BCD requiere entre 1 y 5 digitos.");
    }
    if (valor < 0) {
      throw new ErrorCodificacionARINC("NEGATIVO_NO_PERMITIDO", "BCD no admite valores negativos.");
    }
    if (!Number.isInteger(valor)) {
      throw new ErrorCodificacionARINC("BCD_REQUIERE_ENTERO", "BCD requiere un valor entero.");
    }

    const texto = String(valor);
    if (texto.length > digitos) {
      throw new ErrorCodificacionARINC("DATOS_FUERA_DE_RANGO", "El numero excede los digitos BCD configurados.");
    }

    let datos = 0;
    const textoCompleto = texto.padStart(digitos, "0");
    for (let indice = 0; indice < digitos; indice++) {
      datos = (datos << 4) | Number(textoCompleto[indice]);
    }
    return datos;
  }

  private codificarDiscreto(instrumento: Instrumento, valor: number): number {
    const mascara = Number(instrumento.configuracionDatos.mascara);
    if (!Number.isFinite(mascara) || mascara < 0) {
      throw new ErrorCodificacionARINC("CONFIGURACION_INCOMPLETA", "DISCRETA requiere una mascara numerica.");
    }
    if (!Number.isInteger(valor)) {
      throw new ErrorCodificacionARINC("DISCRETA_REQUIERE_ENTERO", "Los datos discretos requieren un entero.");
    }
    return (valor | 0) & mascara & 0x7ffff;
  }

  private contarUnos(valor: bigint): number {
    let cantidad = 0;
    let restante = valor;
    while (restante !== 0n) {
      restante &= restante - 1n;
      cantidad++;
    }
    return cantidad;
  }
}

