import { Router } from "express";
import type { DatabaseSync } from "node:sqlite";
import { RepositorioInstrumentos } from "../datos/repositorioInstrumentos.ts";
import { GeneradorARINC429, ErrorCodificacionARINC } from "../servicios/generadorARINC429.ts";

export function crearRutasGenerador(baseDatos: DatabaseSync): Router {
  const rutas = Router();
  const repositorio = new RepositorioInstrumentos(baseDatos);
  const generador = new GeneradorARINC429();

  rutas.post("/", (solicitud, respuesta) => {
    const instrumentoId = Number(solicitud.body.instrumentoId);
    const valor = Number(solicitud.body.valor);
    const instrumento = repositorio.obtenerPorId(instrumentoId);
    if (!instrumento) {
      return respuesta.status(404).json({ error: "Instrumento no encontrado." });
    }
    try {
      return respuesta.json(generador.generar(instrumento, valor));
    } catch (error) {
      if (error instanceof ErrorCodificacionARINC) {
        return respuesta.status(400).json({ codigo: error.codigo, error: error.message });
      }
      return respuesta.status(500).json({ error: "Error interno del servidor." });
    }
  });

  return rutas;
}
