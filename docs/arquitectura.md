# Arquitectura

## Flujo general

```text
Navegador
   |
   v
Cliente web
   |
   v
API Express
   |
   +--> Controladores
   +--> Servicios
   +--> Modelos
   +--> Acceso SQLite
   +--> Comunicacion serial
            |
            v
         Arduino
            |
            +--> Salida ARINC 429 via hardware
            +--> DAC/PWM filtrado/amplificado
```

## Separacion por modulos

- **cliente/** contiene HTML, CSS y JavaScript de interfaz.
- **controladores/** reciben solicitudes HTTP y controlan respuestas.
- **servicios/** contienen validaciones y reglas de negocio.
- **modelos/** representan instrumentos y envios.
- **datos/** encapsula SQLite y evita SQL disperso.
- **rutas/** declara endpoints y no contiene logica de negocio.
- **arduino/** contiene firmware de recepcion y salida.
- **circuito/** contiene esquematicos y notas electricas.

## Flujo de datos

1. El cliente crea o consulta instrumentos y envios.
2. El controlador delega la operacion al servicio correspondiente.
3. El servicio valida reglas y solicita datos a la capa de persistencia.
4. El generador ARINC transforma el valor segun la configuracion del instrumento.
5. El servicio serial formatea y envia el mensaje al Arduino.
6. El Arduino valida el protocolo y opera las interfaces de hardware.

## Estado persistente

SQLite conservara instrumentos, envios y configuracion serial. El archivo inicial sera `datos/arinc429.db`.

## Modos de operacion

- **simulacion**: permite probar CRUD, codificacion y API sin hardware.
- **hardware**: habilita puerto serial y hardware asociado solo despues de configuracion explicita.
