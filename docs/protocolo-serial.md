# Protocolo serial

Modo predeterminado: simulacion.

| Instruccion | Ejemplo | Respuesta |
|---|---|---|
| PING | `PING\n` | `ACK:PONG\n` |
| Palabra ARINC | `A:A000AA83\n` | `ACK:A:A000AA83\n` |
| Tension | `V:8500\n` | `ACK:V:8500\n` |

- Velocidad predeterminada: 9600 baudios.
- El servidor debe estar en modo hardware antes de abrir el puerto.
- No operar equipos aeronauticos reales.
- La palabra ARINC anterior es hexadecimal de 32 bits y no es una salida diferencial ARINC 429 electrica.
