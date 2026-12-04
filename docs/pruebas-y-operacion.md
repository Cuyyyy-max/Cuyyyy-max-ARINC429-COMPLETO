# Pruebas y operacion

## Compilacion

```powershell
npm run build
```

## Pruebas

```powershell
npm test
```

Las pruebas cubren instrumentos, envios, generacion ARINC, paridad, serializacion, tension e integracion.

## Ejecucion

```powershell
npm run dev
```

La interfaz queda disponible en `http://localhost:3000`.

## Modos

- Simulacion: predeterminado; no abre hardware.
- Hardware: requiere puerto y Arduino configurados, y solo debe usarse en laboratorio.

## Persistencia

Los datos se guardan en `datos/arinc429.db`. Para reiniciar los datos, detenga el servidor y elimine solo ese archivo.
