# Design

## Context

- Repo: plantilla de Next.js 16.5.1 en JavaScript, App Router, con `cacheComponents`, `partialPrefetching` y React Compiler. Según `AGENTS.md`, leer `node_modules/next/dist/docs/` antes de escribir código.
- Proyecto de Supabase compartido con otras apps; un usuario de Auth (correo).
- Excel: 122 productos (filas 4-125), columnas G..CX en pares J/V, tres bloques de meses.

## Goals / Non-Goals

**Goals:** captura diaria rápida, también en móvil; totales calculados, no guardados.

**Non-Goals:** sitios y máquinas (`Sheet1`), inventario de bodega, ventas reales o devoluciones, acceso para Jarol y Victor, cambios en tablas de otras apps.

## Decisions

### Una fila por (fecha, persona, producto)
Se descarta replicar la matriz del Excel (una columna por día): no se puede consultar por rangos. Jarol y Victor son filas de `maq_personas`, no usuarios.

### Copia de precio, costo y unidades en cada registro
Un trigger las copia al insertar. La vista usa `coalesce(registro, producto)`, así que completar un dato que faltaba corrige también el historial. Alternativa descartada: tabla de precios con vigencias (más compleja de lo necesario).

### Autorización por lista, con RLS
`maq_usuarios` contiene los autorizados y solo se edita desde el editor SQL.

### Next.js
`@supabase/ssr` con cookies; `src/proxy.js` refresca la sesión y redirige; lecturas en Server Components dentro de `Suspense` sin `use cache` (datos privados); escrituras con Server Actions que validan sesión y entrada. Rutas: `/login`, `/` (registro), `/mes` (cuadrícula de consulta; se edita desde `/`), `/productos`, `/resumen`.

### Importación como SQL generado
`scripts/importar-excel.mjs` lee el Excel y escribe `data/importacion.sql`, que se ejecuta en el editor SQL. Evita usar la clave `service_role`. `data/` va en `.gitignore` porque contiene datos del negocio.

Fechas: bloque 1 (G..AX) = octubre 2026, bloque 2 (AY..CN) = noviembre 2026, bloque 3 (CO..CX) = diciembre 2026. Inferido porque los días omitidos coinciden con domingos y festivos de Colombia. La columna "7 y 8" se asigna al día 7. Los meses son un parámetro del script.

### SQL de la migración

Archivo `supabase/migrations/<timestamp>_maq_registro_entregas.sql`:

```sql
create table public.maq_usuarios (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table public.maq_personas (
  id bigint generated always as identity primary key,
  nombre text not null unique
);

create table public.maq_productos (
  id bigint generated always as identity primary key,
  nombre text not null unique check (btrim(nombre) <> ''),
  precio_venta numeric(12,2) check (precio_venta > 0),
  costo_unitario numeric(12,2) check (costo_unitario > 0),
  unidades_por_caja integer check (unidades_por_caja > 0),
  activo boolean not null default true
);

create table public.maq_entregas (
  id bigint generated always as identity primary key,
  fecha date not null,
  persona_id bigint not null references public.maq_personas (id),
  producto_id bigint not null references public.maq_productos (id),
  cajas numeric(8,2) not null check (cajas > 0),
  precio_venta numeric(12,2),
  costo_unitario numeric(12,2),
  unidades_por_caja integer,
  creado_en timestamptz not null default now(),
  unique (fecha, persona_id, producto_id)
);
create index maq_entregas_persona_idx on public.maq_entregas (persona_id);
create index maq_entregas_producto_idx on public.maq_entregas (producto_id);

create function public.maq_copiar_precios() returns trigger
language plpgsql set search_path = '' as $$
begin
  select p.precio_venta, p.costo_unitario, p.unidades_por_caja
    into new.precio_venta, new.costo_unitario, new.unidades_por_caja
    from public.maq_productos p where p.id = new.producto_id;
  return new;
end $$;

create trigger maq_entregas_copiar_precios
before insert on public.maq_entregas
for each row execute function public.maq_copiar_precios();

alter table public.maq_usuarios enable row level security;
alter table public.maq_personas enable row level security;
alter table public.maq_productos enable row level security;
alter table public.maq_entregas enable row level security;

revoke all on public.maq_usuarios, public.maq_personas,
  public.maq_productos, public.maq_entregas from anon, authenticated;
grant select on public.maq_usuarios, public.maq_personas to authenticated;
grant select, insert, update on public.maq_productos to authenticated;
grant select, insert, update, delete on public.maq_entregas to authenticated;

create policy maq_usuarios_propio on public.maq_usuarios
  for select to authenticated using (user_id = (select auth.uid()));
create policy maq_personas_leer on public.maq_personas
  for select to authenticated
  using (exists (select 1 from public.maq_usuarios where user_id = (select auth.uid())));
create policy maq_productos_autorizados on public.maq_productos
  for all to authenticated
  using (exists (select 1 from public.maq_usuarios where user_id = (select auth.uid())))
  with check (exists (select 1 from public.maq_usuarios where user_id = (select auth.uid())));
create policy maq_entregas_autorizados on public.maq_entregas
  for all to authenticated
  using (exists (select 1 from public.maq_usuarios where user_id = (select auth.uid())))
  with check (exists (select 1 from public.maq_usuarios where user_id = (select auth.uid())));

create view public.maq_entregas_detalle with (security_invoker = true) as
select e.id, e.fecha, e.persona_id, e.producto_id, e.cajas,
  e.cajas * v.unidades as unidades,
  e.cajas * v.unidades * v.precio as venta,
  e.cajas * v.unidades * v.costo as costo,
  e.cajas * v.unidades * (v.precio - v.costo) as ganancia
from public.maq_entregas e
join public.maq_productos p on p.id = e.producto_id
cross join lateral (select
  coalesce(e.unidades_por_caja, p.unidades_por_caja) as unidades,
  coalesce(e.precio_venta, p.precio_venta) as precio,
  coalesce(e.costo_unitario, p.costo_unitario) as costo) v;
revoke all on public.maq_entregas_detalle from anon, authenticated;
grant select on public.maq_entregas_detalle to authenticated;

insert into public.maq_personas (nombre) values ('Jarol'), ('Victor');

-- Autoriza al usuario actual solo si es el único del proyecto.
insert into public.maq_usuarios (user_id)
select id from auth.users where (select count(*) from auth.users) = 1;
```

## Risks / Trade-offs

- [Mes mal asignado en la importación] → confirmar los meses antes de ejecutar; comparar totales por mes.
- [El historial toma los precios actuales del Excel, no los de cada fecha] → aceptado; el archivo no guarda otros.
- [Proyecto compartido] → todo con prefijo `maq_`; la migración solo crea objetos nuevos.

## Migration Plan

Ejecutar la migración y luego la importación en el editor SQL. Reversa: eliminar la vista, las tablas `maq_` y la función.

## Open Questions

Ninguna. El usuario confirmó el 2026-12-09 que los bloques son octubre, noviembre y diciembre de 2026.
