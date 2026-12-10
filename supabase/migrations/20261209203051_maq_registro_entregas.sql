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
