# Proposal

## Why

Hoy lo que Jarol y Victor se llevan cada día se registra en una hoja de Excel con una columna por día y persona. Es difícil de llenar y tiene errores de fórmulas (`#REF!`, totales que apuntan a otra fila). La app reemplaza ese registro.

## What Changes

- Inicio de sesión con las cuentas de Supabase Auth ya existentes, limitado a usuarios autorizados. Sin registro público ni lectura anónima.
- Catálogo de productos: precio de venta, costo unitario y unidades por caja.
- Registro diario de cajas por persona y producto. Lo registra solo el dueño; Jarol y Victor no inician sesión.
- Resumen de unidades, venta esperada, costo y ganancia por rango de fechas, persona y producto.
- Importación única de productos e historial desde la hoja `Inventario`. `Sheet1` se ignora.
- El Excel deja de estar en `public/`.

## Capabilities

### New Capabilities

- `acceso-usuarios`: quién puede entrar y leer o escribir los datos.
- `catalogo-productos`: mantenimiento de productos, precios y costos.
- `registro-entregas`: registro diario de cajas por persona y producto, incluido el historial importado.
- `resumen-entregas`: totales en unidades y dinero.

### Modified Capabilities

Ninguna.

## Impact

- Base de datos Supabase compartida: tablas nuevas con prefijo `maq_`; no se tocan las de otras apps.
- Código: `src/` (hoy solo la plantilla inicial de Next.js 16).
- Dependencias nuevas: `@supabase/supabase-js`, `@supabase/ssr`.
- La conexión MCP es de solo lectura: la migración y la importación se ejecutan desde el editor SQL de Supabase.
