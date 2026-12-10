# Máquinas

Registro diario de las cajas que se llevan Jarol y Victor.

## Configuración

Crea `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://<proyecto>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

En un hosting hay que definir las mismas variables.

```
pnpm install
pnpm dev
pnpm test
```

## Base de datos

Las migraciones están en `supabase/migrations/`. Todo usa el prefijo `maq_` porque el proyecto se comparte con otras apps.
Para autorizar una cuenta: `insert into public.maq_usuarios (user_id) values ('<id de auth.users>');`

## Importar el Excel

Deja el archivo en `data/Diciembre.xlsx` (no se sube al repositorio) y ejecuta:

```
node scripts/importar-excel.mjs
```

Genera `data/importacion.sql` y muestra los totales para verificar. Se puede ejecutar más de una vez sin duplicar,
pero vuelve a crear los registros importados que se hayan borrado desde la app.
