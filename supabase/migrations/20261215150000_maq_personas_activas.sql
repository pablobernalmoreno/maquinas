-- Personas que se pueden agregar, renombrar y desactivar desde la app. Nunca se borran.
alter table public.maq_personas add column activo boolean not null default true;
alter table public.maq_personas add constraint maq_personas_nombre_no_vacio check (btrim(nombre) <> '');
-- "victor" y "Victor" son la misma persona.
create unique index maq_personas_nombre_unico on public.maq_personas (lower(btrim(nombre)));

-- Crear y editar, sin borrar.
grant insert, update on public.maq_personas to authenticated;
drop policy maq_personas_leer on public.maq_personas;
create policy maq_personas_autorizados on public.maq_personas
  for all to authenticated
  using (exists (select 1 from public.maq_usuarios where user_id = (select auth.uid())))
  with check (exists (select 1 from public.maq_usuarios where user_id = (select auth.uid())));
