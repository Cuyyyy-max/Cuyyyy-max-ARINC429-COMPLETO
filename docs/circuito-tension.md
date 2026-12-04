# Salida electrica de tension

El Arduino no puede entregar directamente una tension regulada de 5 a 12 V desde un pin digital.

Arquitectura recomendada:

```text
Valor / consigna V
  -> Arduino (DAC o PWM a 5 V logica)
  -> filtro RC o DAC
  -> buffer operacional
  -> etapa de amplificacion/convertidor DC-DC
  -> salida de 5 a 12 V limitada
```

## Opciones

1. DAC externo para 0-5 V, seguido de buffer y amplificador configurable.
2. PWM con frecuencia alta, filtro RC, buffer y etapa de ganancia.

## Elementos a definir con el hardware real

- Referencia de tierra y aislamiento.
- Alimentacion positiva de al menos 12 V y masa comun.
- Componentes del filtro segun frecuencia PWM.
- Ganancia y offset del amplificador operacional.
- Proteccion contra cortocircuito y polaridades.
- Limitacion final a 5-12 V.

No conectar la salida experimental a equipos aeronauticos reales.
