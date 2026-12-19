-- Ciudad o barrio, opcional: el detalle que `ubicacion` (lista cerrada) no da.
-- Va antes de 20261218120000_ubicacion_lista_cerrada.sql, que pisa el texto
-- libre del que se rescata el barrio. Se puede correr más de una vez.

alter table public.avisos add column if not exists ciudad_barrio text;

alter table public.avisos drop constraint if exists avisos_ciudad_barrio_largo;
alter table public.avisos add constraint avisos_ciudad_barrio_largo
  check (ciudad_barrio is null or char_length(ciudad_barrio) between 2 and 80);

-- "CABA, Villa Crespo" / "Villa Crespo, CABA" → "Villa Crespo"
update public.avisos
set ciudad_barrio = trim(regexp_replace(ubicacion, '^\s*caba\s*,|,\s*caba\s*$', '', 'i'))
where ciudad_barrio is null
  and ubicacion ~* '^\s*caba\s*,\s*\S{2,}|\S{2,}\s*,\s*caba\s*$'
  and char_length(ubicacion) <= 80;
