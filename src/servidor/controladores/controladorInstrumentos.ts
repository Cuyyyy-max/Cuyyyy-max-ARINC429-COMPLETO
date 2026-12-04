import type { Request, Response } from "express";
import type { DatabaseSync } from "node:sqlite";
import { ErrorInstrumento, ServicioInstrumentos } from "../servicios/servicioInstrumentos.ts";

export class ControladorInstrumentos {
  private readonly servicio: ServicioInstrumentos;

  constructor(baseDatos: DatabaseSync) {
    this.servicio = new ServicioInstrumentos(baseDatos);
  }

  listar = (_solicitud: Request, respuesta: Response) => {
    respuesta.json(this.servicio.listar());
  };

  obtener = (solicitud: Request, respuesta: Response) => {
    const instrumento = this.servicio.obtener(Number(solicitud.params.id));
    if (!instrumento) return respuesta.status(404).json({ error: "Instrumento no encontrado." });
    return respuesta.json(instrumento);
  };

  crear = (solicitud: Request, respuesta: Response) => {
    try {
      const instrumento = this.servicio.crear(solicitud.body);
      return respuesta.status(201).json(instrumento);
    } catch (error) {
      return this.responderError(error, respuesta);
    }
  };

  actualizar = (solicitud: Request, respuesta: Response) => {
    try {
      const instrumento = this.servicio.actualizar(Number(solicitud.params.id), solicitud.body);
      if (!instrumento) return respuesta.status(404).json({ error: "Instrumento no encontrado." });
      return respuesta.json(instrumento);
    } catch (error) {
      return this.responderError(error, respuesta);
    }
  };

  eliminar = (solicitud: Request, respuesta: Response) => {
    try {
      const confirmado = solicitud.query.confirmar === "true";
      const eliminado = this.servicio.eliminar(Number(solicitud.params.id), confirmado);
      if (!eliminado) return respuesta.status(404).json({ error: "Instrumento no encontrado." });
      return respuesta.status(204).send();
    } catch (error) {
      return this.responderError(error, respuesta);
    }
  };

  private responderError(error: unknown, respuesta: Response) {
    if (error instanceof ErrorInstrumento) {
      return respuesta.status(400).json({ codigo: error.codigo, error: error.message });
    }
    console.error(error);
    return respuesta.status(500).json({ error: "Error interno del servidor." });
  }
}
