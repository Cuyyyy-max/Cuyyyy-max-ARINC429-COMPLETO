import { SerialPort } from "serialport";

export type EstadoSerial = {
  conectado: boolean;
  puerto: string | null;
  velocidad: number;
  modo: "simulacion" | "hardware";
  ultimoMensaje: string | null;
};

export class ErrorSerial extends Error {
  readonly codigo: string;

  constructor(codigo: string, mensaje: string) {
    super(mensaje);
    this.codigo = codigo;
  }
}

export class ServicioSerial {
  private puertoSerial: SerialPort | null = null;
  private puertoConfigurado: string | null = null;
  private velocidadConfigurada = 9600;
  private modo: "simulacion" | "hardware" = "simulacion";
  private ultimoMensaje: string | null = null;

  async listarPuertos() {
    return (await SerialPort.list()).map((puerto) => ({
      ruta: puerto.path,
      fabricante: puerto.manufacturer ?? null,
      producto: puerto.pnpId ?? null
    }));
  }

  estado(): EstadoSerial {
    return {
      conectado: this.puertoSerial?.isOpen ?? false,
      puerto: this.puertoConfigurado,
      velocidad: this.velocidadConfigurada,
      modo: this.modo,
      ultimoMensaje: this.ultimoMensaje
    };
  }

  async configurar(puerto: string, velocidad: number, modo: "simulacion" | "hardware") {
    if (modo !== "simulacion" && modo !== "hardware") {
      throw new ErrorSerial("MODO_INVALIDO", "El modo debe ser simulacion o hardware.");
    }
    if (!puerto?.trim()) {
      throw new ErrorSerial("PUERTO_INVALIDO", "Debe indicar un puerto serial.");
    }
    if (!Number.isInteger(velocidad) || velocidad < 1200) {
      throw new ErrorSerial("VELOCIDAD_INVALIDA", "La velocidad no es valida.");
    }

    if (this.puertoSerial?.isOpen) {
      await this.desconectar();
    }
    this.puertoConfigurado = puerto;
    this.velocidadConfigurada = velocidad;
    this.modo = modo;
  }

  async conectar() {
    if (!this.puertoConfigurado) {
      throw new ErrorSerial("PUERTO_NO_CONFIGURADO", "Configure un puerto antes de conectar.");
    }
    if (this.modo === "simulacion") {
      throw new ErrorSerial("MODO_SIMULACION", "La conexion fisica esta deshabilitada en modo simulacion.");
    }

    await new Promise<void>((resolve, reject) => {
      const puerto = new SerialPort({
        path: this.puertoConfigurado!,
        baudRate: this.velocidadConfigurada,
        autoOpen: true
      });
      puerto.once("open", () => resolve());
      puerto.once("error", (error) => reject(new ErrorSerial("ERROR_CONEXION", error.message)));
      puerto.on("data", (datos) => {
        this.ultimoMensaje = datos.toString("ascii").trim();
      });
      puerto.on("close", () => {
        if (this.puertoSerial === puerto) this.puertoSerial = null;
      });
      this.puertoSerial = puerto;
    });
  }

  async desconectar() {
    if (!this.puertoSerial?.isOpen) {
      this.puertoSerial = null;
      return;
    }
    await new Promise<void>((resolve, reject) => {
      this.puertoSerial!.close((error) => {
        if (error) reject(new ErrorSerial("ERROR_DESCONEXION", error.message));
        else {
          this.puertoSerial = null;
          resolve();
        }
      });
    });
  }

  async enviarPalabra(palabra32Bits: string) {
    if (!/^[01]{32}$/.test(palabra32Bits)) {
      throw new ErrorSerial("PALABRA_INVALIDA", "La palabra debe contener exactamente 32 bits.");
    }
    const hexadecimal = BigInt(`0b${palabra32Bits}`).toString(16).toUpperCase().padStart(8, "0");
    return this.enviarInstruccion(`A:${hexadecimal}`);
  }

  async enviarConsignaTension(milivoltios: number) {
    if (!Number.isInteger(milivoltios) || milivoltios < 5000 || milivoltios > 12000) {
      throw new ErrorSerial("TENSION_INVALIDA", "La consigna debe estar entre 5000 y 12000 mV.");
    }
    return this.enviarInstruccion(`V:${milivoltios}`);
  }

  private async enviarInstruccion(instruccion: string) {
    if (this.modo === "simulacion") {
      this.ultimoMensaje = `SIMULADO: ${instruccion}`;
      return { enviado: true, modo: "simulacion", instruccion };
    }
    if (!this.puertoSerial?.isOpen) {
      throw new ErrorSerial("NO_CONECTADO", "No hay una conexion serial activa.");
    }
    await new Promise<void>((resolve, reject) => {
      this.puertoSerial!.write(`${instruccion}\n`, "ascii", (error) => {
        if (error) reject(new ErrorSerial("ERROR_ENVIO", error.message));
        else resolve();
      });
    });
    this.ultimoMensaje = instruccion;
    return { enviado: true, modo: "hardware", instruccion };
  }
}
