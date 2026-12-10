-- Tarea diaria a las 08:00 UTC (03:00 en Colombia).
create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'maq-borrar-inactivos',
  '0 8 * * *',
  'select public.maq_borrar_inactivos()'
);
