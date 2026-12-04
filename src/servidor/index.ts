import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { crearBaseDatos } from "./datos/baseDatos.ts";
import { crearRutasInstrumentos } from "./rutas/instrumentos.ts";
import { crearRutasEnvios } from "./rutas/envios.ts";
import { crearRutasGenerador } from "./rutas/generador.ts";
import { crearRutasSerial } from "./rutas/serial.ts";
import { crearRutasTension } from "./rutas/tension.ts";

const app = express();
const puerto = Number(process.env.PUERTO_HTTP ?? 3000);
const directorioActual = path.dirname(fileURLToPath(import.meta.url));
const directorioCliente = path.resolve(directorioActual, "../../cliente");
const baseDatos = crearBaseDatos();
const rutasSerial = crearRutasSerial();

app.use(express.json());
app.use(express.static(directorioCliente));

app.use("/api/instrumentos", crearRutasInstrumentos(baseDatos));
app.use("/api/envios", crearRutasEnvios(baseDatos));
app.use("/api/generador", crearRutasGenerador(baseDatos));
app.use("/api/serial", rutasSerial.rutas);
app.use("/api/tension", crearRutasTension(baseDatos, rutasSerial.servicio));

app.get("/api/sistema/estado", (_solicitud, respuesta) => {
  respuesta.json({
    estado: "operativo",
    modo: "simulacion",
    mensaje: "Etapa 1 inicializada"
  });
});

app.get("/api/sistema/dashboard", (_solicitud, respuesta) => {
  const totalInstrumentos = (baseDatos.prepare("SELECT COUNT(*) AS cantidad FROM instrumentos").get() as { cantidad: number }).cantidad;
  const totalEnvios = (baseDatos.prepare("SELECT COUNT(*) AS cantidad FROM envios").get() as { cantidad: number }).cantidad;
  const ultimosEnvios = baseDatos.prepare(`
    SELECT e.id, i.nombre AS nombre_instrumento, e.valor_enviado,
           e.fecha_hora, e.estado_validacion, e.estado_transmision
    FROM envios e
    JOIN instrumentos i ON i.id = e.instrumento_id
    ORDER BY e.id DESC
    LIMIT 5
  `).all();
  respuesta.json({
    totalInstrumentos,
    totalEnvios,
    ultimosEnvios,
    estadoSerial: rutasSerial.servicio.estado(),
    estadoSistema: "operativo",
    modo: "simulacion"
  });
});

app.listen(puerto, () => {
  console.log(`ARINC-429-completo disponible en http://localhost:${puerto}`);
});
