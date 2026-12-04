import type { Request, Response } from "express";
import { ErrorSerial, ServicioSerial } from "../servicios/servicioSerial.ts";

export class ControladorSerial {
  private readonly servicio: ServicioSerial;

  constructor(servicio: ServicioSerial) {
    this.servicio = servicio;
  }

  puertos = async (_solicitud: Request, respuesta: Response) => {
    try {
      return respuesta.json(await this.servicio.listarPuertos());
    } catch (error) {
      return this.error(error, respuesta);
    }
  };

  estado = (_solicitud: Request, respuesta: Response) => respuesta.json(this.servicio.estado());

  configurar = async (solicitud: Request, respuesta: Response) => {
    try {
      await this.servicio.configurar(
        solicitud.body.puerto,
        Number(solicitud.body.velocidad),
        solicitud.body.modo
      );
      return respuesta.json(this.servicio.estado());
    } catch (error) {
      return this.error(error, respuesta);
    }
  };

  conectar = async (_solicitud: Request, respuesta: Response) => {
    try {
      await this.servicio.conectar();
      return respuesta.json(this.servicio.estado());
    } catch (error) {
      return this.error(error, respuesta);
    }
  };

  desconectar = async (_solicitud: Request, respuesta: Response) => {
    try {
      await this.servicio.desconectar();
      return respuesta.json(this.servicio.estado());
    } catch (error) {
      return this.error(error, respuesta);
    }
  };

  enviarPalabra = async (solicitud: Request, respuesta: Response) => {
    try {
      return respuesta.json(await this.servicio.enviarPalabra(solicitud.body.palabra));
    } catch (error) {
      return this.error(error, respuesta);
    }
  };

  enviarTension = async (solicitud: Request, respuesta: Response) => {
    try {
      return respuesta.json(await this.servicio.enviarConsignaTension(Number(solicitud.body.milivoltios)));
    } catch (error) {
      return this.error(error, respuesta);
    }
  };

  private error(error: unknown, respuesta: Response) {
    if (error instanceof ErrorSerial) {
      return respuesta.status(400).json({ codigo: error.codigo, error: error.message });
    }
    console.error(error);
    return respuesta.status(500).json({ error: "Error interno del servidor." });
  }
}
