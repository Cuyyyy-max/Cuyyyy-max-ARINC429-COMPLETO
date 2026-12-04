import { Router } from "express";
import type { DatabaseSync } from "node:sqlite";
import { ControladorEnvios } from "../controladores/controladorEnvios.ts";

export function crearRutasEnvios(baseDatos: DatabaseSync): Router {
  const rutas = Router();
  const controlador = new ControladorEnvios(baseDatos);
  rutas.get("/", controlador.listar);
  rutas.post("/", controlador.crear);
  rutas.get("/:id", controlador.obtener);
  rutas.delete("/:id", controlador.eliminar);
  return rutas;
}
