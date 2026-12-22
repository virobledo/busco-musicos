-- Normaliza las ubicaciones de texto libre a la lista cerrada de
-- `LOCATION_GROUPS` (src/features/posts/constants.ts): CABA, GBA Norte/Oeste/Sur
-- y una entrada por provincia.
--
-- Es best-effort: lo que no matchea ningún patrón queda como está, y al editar
-- ese aviso el formulario pide elegir una ubicación de la lista.
-- Se puede correr más de una vez.

with normalizada as (
  select
    id,
    lower(translate(ubicacion, 'áéíóúÁÉÍÓÚ', 'aeiouAEIOU')) as u
  from public.avisos
  where ubicacion not in (
    'CABA', 'GBA Norte', 'GBA Oeste', 'GBA Sur', 'Buenos Aires',
    'Catamarca', 'Chaco', 'Chubut', 'Córdoba', 'Corrientes', 'Entre Ríos',
    'Formosa', 'Jujuy', 'La Pampa', 'La Rioja', 'Mendoza', 'Misiones',
    'Neuquén', 'Río Negro', 'Salta', 'San Juan', 'San Luis', 'Santa Cruz',
    'Santa Fe', 'Santiago del Estero', 'Tierra del Fuego', 'Tucumán'
  )
),
mapeo as (
  select
    id,
    case
      -- Buenos Aires primero: "Zona Norte, Buenos Aires" no tiene que caer en CABA.
      when u ~ '(zona|gba) ?norte'                     then 'GBA Norte'
      when u ~ '(zona|gba) ?oeste'                     then 'GBA Oeste'
      when u ~ '(zona|gba) ?sur'                       then 'GBA Sur'
      when u ~ '(caba|capital federal|ciudad de buenos aires)' then 'CABA'
      when u ~ '(buenos aires|bs\.? ?as|provincia de bs)' then 'Buenos Aires'
      when u like '%santiago del estero%'              then 'Santiago del Estero'
      when u like '%tierra del fuego%'                 then 'Tierra del Fuego'
      when u like '%entre rios%'                       then 'Entre Ríos'
      when u like '%rio negro%'                        then 'Río Negro'
      when u like '%la pampa%'                         then 'La Pampa'
      when u like '%la rioja%'                         then 'La Rioja'
      when u like '%san juan%'                         then 'San Juan'
      when u like '%san luis%'                         then 'San Luis'
      when u like '%santa cruz%'                       then 'Santa Cruz'
      when u like '%santa fe%' or u like '%rosario%'   then 'Santa Fe'
      when u like '%cordoba%'                          then 'Córdoba'
      when u like '%corrientes%'                       then 'Corrientes'
      when u like '%catamarca%'                        then 'Catamarca'
      when u like '%chaco%'                            then 'Chaco'
      when u like '%chubut%'                           then 'Chubut'
      when u like '%formosa%'                          then 'Formosa'
      when u like '%jujuy%'                            then 'Jujuy'
      when u like '%mendoza%'                          then 'Mendoza'
      when u like '%misiones%'                         then 'Misiones'
      when u like '%neuquen%'                          then 'Neuquén'
      when u like '%salta%'                            then 'Salta'
      when u like '%tucuman%'                          then 'Tucumán'
    end as nueva
  from normalizada
)
update public.avisos a
set ubicacion = m.nueva
from mapeo m
where a.id = m.id
  and m.nueva is not null;
