revoke all on sequence public.maq_entregas_id_seq, public.maq_personas_id_seq, public.maq_productos_id_seq from anon;
revoke execute on function public.maq_copiar_precios() from public, anon, authenticated;
