import { Router } from "express";
import type { DatabaseSync } from "node:sqlite";
import { RepositorioInstrumentos } from "../datos/repositorioInstrumentos.ts";
import { ServicioTension, ErrorTension } from "../servicios/servicioTension.ts";
import type { ServicioSerial } from "../servicios/servicioSerial.ts";

export function crearRutasTension(baseDatos: DatabaseSync, servicioSerial: ServicioSerial): Router {
  const rutas = Router();
  const repositorio = new RepositorioInstrumentos(baseDatos);
  const servicio = new ServicioTension();

  rutas.post("/calcular", (solicitud, respuesta) => {
    const instrumento = repositorio.obtenerPorId(Number(solicitud.body.instrumentoId));
    if (!instrumento) return respuesta.status(404).json({ error: "Instrumento no encontrado." });

    try {
      const estadoSerial = servicioSerial.estado();
      const resultado = servicio.calcular(
        Number(solicitud.body.valor),
        instrumento.valorMinimo,
        instrumento.valorMaximo,
        Number(solicitud.body.tensionMinimaMilivoltios ?? 5000),
        Number(solicitud.body.tensionMaximaMilivoltios ?? 12000),
        estadoSerial.conectado ? "hardware" : estadoSerial.modo === "simulacion" ? "laboratorio" : "no_habilitada"
      );
      return respuesta.json(resultado);
    } catch (error) {
      if (error instanceof ErrorTension) {
        return respuesta.status(400).json({ codigo: error.codigo, error: error.message });
      }
      return respuesta.status(500).json({ error: "Error interno del servidor." });
    }
  });

  return rutas;
}
