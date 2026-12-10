-- Borrado blando de productos que llevan 30 días inactivos.

alter table public.maq_productos
  add column desactivado_en timestamptz,
  add column borrado_en timestamptz;

-- La fecha de desactivación la lleva la base de datos, venga de donde venga el cambio.
create function public.maq_marcar_desactivado() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.activo is distinct from old.activo then
    new.desactivado_en := case when new.activo then null else now() end;
  end if;
  return new;
end $$;
revoke execute on function public.maq_marcar_desactivado() from public, anon, authenticated;

create trigger maq_productos_marcar_desactivado
before update on public.maq_productos
for each row execute function public.maq_marcar_desactivado();

-- La app no puede escribir las fechas: solo las ponen el trigger y la tarea diaria.
revoke update on public.maq_productos from authenticated;
grant update (nombre, precio_venta, costo_unitario, unidades_por_caja, activo)
  on public.maq_productos to authenticated;

-- El nombre de un producto borrado queda libre.
alter table public.maq_productos drop constraint maq_productos_nombre_key;
create unique index maq_productos_nombre_vigente
  on public.maq_productos (nombre) where borrado_en is null;

-- La ejecuta pg_cron cada día; devuelve cuántos productos marcó.
create function public.maq_borrar_inactivos() returns integer
language sql set search_path = '' as $$
  with borrados as (
    update public.maq_productos
       set borrado_en = now()
     where not activo and borrado_en is null
       and desactivado_en <= now() - interval '30 days'
    returning 1
  )
  select count(*)::integer from borrados;
$$;
revoke execute on function public.maq_borrar_inactivos() from public, anon, authenticated;
