import type { Request, Response } from "express";
import type { DatabaseSync } from "node:sqlite";
import { ErrorEnvio, ServicioEnvios } from "../servicios/servicioEnvios.ts";

export class ControladorEnvios {
  private readonly servicio: ServicioEnvios;

  constructor(baseDatos: DatabaseSync) {
    this.servicio = new ServicioEnvios(baseDatos);
  }

  listar = (_solicitud: Request, respuesta: Response) => respuesta.json(this.servicio.listar());

  obtener = (solicitud: Request, respuesta: Response) => {
    const envio = this.servicio.obtener(Number(solicitud.params.id));
    if (!envio) return respuesta.status(404).json({ error: "Envio no encontrado." });
    return respuesta.json(envio);
  };

  crear = (solicitud: Request, respuesta: Response) => {
    try {
      const envio = this.servicio.crear(solicitud.body);
      return respuesta.status(201).json(envio);
    } catch (error) {
      if (error instanceof ErrorEnvio) {
        return respuesta.status(400).json({ codigo: error.codigo, error: error.message });
      }
      console.error(error);
      return respuesta.status(500).json({ error: "Error interno del servidor." });
    }
  };

  eliminar = (solicitud: Request, respuesta: Response) => {
    if (!this.servicio.eliminar(Number(solicitud.params.id))) {
      return respuesta.status(404).json({ error: "Envio no encontrado." });
    }
    return respuesta.status(204).send();
  };
}
