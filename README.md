# ARINC-429-completo

Sistema completo de gestion y simulacion de instrumentos aeronauticos que utilizan el protocolo ARINC 429.

## Estado

Etapas completadas: 1-9. Incluye base, instrumentos, envios, generador ARINC 429, serial, tension, interfaz, integracion y documentacion.

## Tecnologias propuestas

- Servidor: Node.js 22.18 o superior y TypeScript.
- API web: Express.
- Base de datos: SQLite mediante `node:sqlite`.
- Cliente: HTML, CSS y JavaScript sin framework.
- Firmware: C++ para Arduino.
- Pruebas: `node:test`.
- Hardware: modo laboratorio/simulacion separado del modo hardware.

## Estructura

```text
ARINC-429-completo/
├── cliente/                 Interfaz web
├── src/
│   ├── servidor/
│   │   ├── controladores/
│   │   ├── servicios/
│   │   ├── modelos/
│   │   ├── datos/
│   │   ├── rutas/
│   │   └── index.ts
│   └── compartido/
│       └── tipos/
├── arduino/
├── circuito/
├── datos/
├── pruebas/
├── docs/
└── tests/
```

## Instalacion

1. Instalar Node.js 22.18 o superior.
2. Ejecutar `npm install`.
3. Ejecutar `npm run dev`.
4. Abrir `http://localhost:3000`.

## Scripts

- `npm run dev`: inicia el servidor en modo desarrollo.
- `npm run build`: compila TypeScript.
- `npm start`: inicia la version compilada.
- `npm test`: ejecuta las pruebas.

## Seguridad de laboratorio

No conectar directamente Arduino, circuitos experimentales ni este software a equipos aeronauticos reales. El proyecto debe comenzar en modo simulacion.

## Probar el proyecto

```powershell
npm install
npm run build
npm test
npm run dev
```

Abra `http://localhost:3000`.

## Flujo de uso

1. Cree un instrumento con su rango y configuracion ARINC.
2. Cree un envio dentro del rango.
3. Genere la palabra ARINC y revise sus campos.
4. Configure el puerto serial solo despues de seleccionar modo hardware.
5. Use la salida de tension como consigna de laboratorio.
