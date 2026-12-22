-- URLs amigables: /avisos/banda-de-rock-busca-baterista en vez del UUID.
--
-- El slug lo arma la base al insertar, a partir del título, y no cambia al
-- editar (los links compartidos siguen andando). Si ya existe, se le agrega
-- -2, -3… Se puede correr más de una vez.

alter table public.avisos add column if not exists slug text;

-- "Banda de Rock: ¡busca baterista!" → "banda-de-rock-busca-baterista"
create or replace function public.avisos_slug_base(p_titulo text)
returns text
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    nullif(
      trim(both '-' from left(
        regexp_replace(
          lower(translate(p_titulo, 'áéíóúüñÁÉÍÓÚÜÑ', 'aeiouunAEIOUUN')),
          '[^a-z0-9]+', '-', 'g'
        ),
        80
      )),
      ''
    ),
    'aviso'
  );
$$;

-- security definer: tiene que ver TODOS los avisos para detectar choques,
-- también los pausados o cerrados de otros usuarios, que RLS le oculta a quien
-- inserta. Por eso no se puede llamar desde la API (revoke de abajo).
create or replace function public.avisos_generar_slug(p_titulo text, p_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_base text := public.avisos_slug_base(p_titulo);
  v_candidato text := v_base;
  v_n integer := 1;
begin
  -- "nuevo" choca con la ruta /avisos/nuevo.
  while v_candidato = 'nuevo' or exists (
    select 1 from public.avisos
    where slug = v_candidato and id is distinct from p_id
  ) loop
    v_n := v_n + 1;
    v_candidato := v_base || '-' || v_n;
  end loop;

  return v_candidato;
end;
$$;

revoke execute on function public.avisos_generar_slug(text, uuid)
  from public, anon, authenticated;

create or replace function public.avisos_asignar_slug()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.slug is null or new.slug = '' then
    new.slug := public.avisos_generar_slug(new.titulo, new.id);
  end if;
  return new;
end;
$$;

drop trigger if exists avisos_asignar_slug on public.avisos;
create trigger avisos_asignar_slug
  before insert on public.avisos
  for each row
  execute function public.avisos_asignar_slug();

-- Backfill de a uno, del más viejo al más nuevo: en un solo UPDATE los títulos
-- repetidos no se verían entre sí y saldrían slugs duplicados.
do $$
declare
  r record;
begin
  for r in
    select id, titulo from public.avisos
    where slug is null
    order by created_at
  loop
    update public.avisos
    set slug = public.avisos_generar_slug(r.titulo, r.id)
    where id = r.id;
  end loop;
end;
$$;

alter table public.avisos alter column slug set not null;

alter table public.avisos drop constraint if exists avisos_slug_unico;
alter table public.avisos add constraint avisos_slug_unico unique (slug);
