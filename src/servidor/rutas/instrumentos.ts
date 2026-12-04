import { Router } from "express";
import type { DatabaseSync } from "node:sqlite";
import { ControladorInstrumentos } from "../controladores/controladorInstrumentos.ts";

export function crearRutasInstrumentos(baseDatos: DatabaseSync): Router {
  const rutas = Router();
  const controlador = new ControladorInstrumentos(baseDatos);

  rutas.get("/", controlador.listar);
  rutas.post("/", controlador.crear);
  rutas.get("/:id", controlador.obtener);
  rutas.put("/:id", controlador.actualizar);
  rutas.delete("/:id", controlador.eliminar);

  return rutas;
}
