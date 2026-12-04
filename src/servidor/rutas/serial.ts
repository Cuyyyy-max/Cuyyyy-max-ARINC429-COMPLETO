import { Router } from "express";
import { ControladorSerial } from "../controladores/controladorSerial.ts";
import { ServicioSerial } from "../servicios/servicioSerial.ts";

export function crearRutasSerial(): { rutas: Router; servicio: ServicioSerial } {
  const rutas = Router();
  const servicio = new ServicioSerial();
  const controlador = new ControladorSerial(servicio);

  rutas.get("/puertos", controlador.puertos);
  rutas.get("/estado", controlador.estado);
  rutas.post("/configurar", controlador.configurar);
  rutas.post("/conectar", controlador.conectar);
  rutas.post("/desconectar", controlador.desconectar);
  rutas.post("/palabra", controlador.enviarPalabra);
  rutas.post("/tension", controlador.enviarTension);

  return { rutas, servicio };
}
