-- =====================================================================
--  ADS 360 PRO · Base de datos en Supabase · versión 2027.3.0
--  Creador: Adama D. S. · «Cada kilómetro cuenta»
--
--  CÓMO USARLO
--    Supabase → SQL Editor → New query → pega TODO este archivo → Run.
--
--  ES SEGURO EJECUTARLO VARIAS VECES y sobre la tabla que ya existe:
--    · no borra ninguna fila ni ninguna columna;
--    · solo añade lo que falte (columnas, índices, permisos, reglas).
--
--  QUÉ HACE
--    1. Tabla ads360_records: un registro de la app por fila
--       (jornada, movimiento, repostaje, viaje, noche, vehículo…).
--    2. Seguridad por filas (RLS): cada usuario SOLO ve y modifica sus filas.
--       El rol anónimo (sin sesión) no tiene ningún acceso.
--    3. Reglas en el servidor contra pérdidas y duplicados:
--       · una sola fila por (usuario, tipo, id) → no hay duplicados;
--       · un dispositivo con datos más antiguos nunca pisa un cambio más nuevo;
--       · relojes adelantados se corrigen con la hora del servidor;
--       · el borrado deja una «lápida» (deleted = true) para que llegue
--         a todos los dispositivos.
--    4. Historial de versiones (90 días): cada cambio o borrado guarda
--       la versión anterior en ads360_records_history para poder recuperarla.
--    5. delete_my_account(): el usuario puede borrar su cuenta y todos sus
--       datos desde la app (derecho de supresión del RGPD).
-- =====================================================================

-- ---------- 1. Tabla principal ----------
create table if not exists public.ads360_records (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  kind       text        not null,
  rid        text        not null,
  data       jsonb,
  deleted    boolean     not null default false,
  client_ts  bigint      not null default 0,
  device     text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Columnas que pudieran faltar en una tabla creada con una guía anterior
alter table public.ads360_records add column if not exists data       jsonb;
alter table public.ads360_records add column if not exists deleted    boolean     not null default false;
alter table public.ads360_records add column if not exists client_ts  bigint      not null default 0;
alter table public.ads360_records add column if not exists device     text;
alter table public.ads360_records add column if not exists updated_at timestamptz not null default now();
alter table public.ads360_records add column if not exists created_at timestamptz not null default now();
alter table public.ads360_records alter column user_id set default auth.uid();

-- Una sola fila por usuario + tipo + id (la app usa on_conflict=user_id,kind,rid)
create unique index if not exists ads360_records_user_kind_rid_key
  on public.ads360_records (user_id, kind, rid);
-- Descarga incremental rápida («dame lo que ha cambiado desde…»)
create index if not exists ads360_records_user_updated_idx
  on public.ads360_records (user_id, updated_at);

-- Límites de tamaño (evitan abusos). NOT VALID: no se comprueban las filas antiguas.
do $$ begin
  alter table public.ads360_records add constraint ads360_records_kind_chk
    check (char_length(kind) between 1 and 20) not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.ads360_records add constraint ads360_records_rid_chk
    check (char_length(rid) between 1 and 120) not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.ads360_records add constraint ads360_records_size_chk
    check (data is null or pg_column_size(data) < 2000000) not valid;
exception when duplicate_object then null; end $$;

-- ---------- 2. Historial de versiones ----------
create table if not exists public.ads360_records_history (
  id          bigint generated always as identity primary key,
  user_id     uuid        not null references auth.users (id) on delete cascade,
  kind        text        not null,
  rid         text        not null,
  data        jsonb,
  deleted     boolean     not null default false,
  client_ts   bigint      not null default 0,
  device      text,
  archived_at timestamptz not null default now()
);
create index if not exists ads360_records_history_lookup_idx
  on public.ads360_records_history (user_id, kind, rid, archived_at desc);

-- ---------- 3. Reglas del servidor ----------
create or replace function public.ads360_records_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  server_ms bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
begin
  -- Un reloj de móvil adelantado no puede «ganar» para siempre: máximo 10 min por delante del servidor.
  if new.client_ts > server_ms + 600000 then
    new.client_ts := server_ms;
  end if;

  if tg_op = 'INSERT' then
    -- La fila siempre pertenece a quien la envía (además de la RLS).
    if auth.uid() is not null then new.user_id := auth.uid(); end if;
    new.created_at := clock_timestamp();
    new.updated_at := clock_timestamp();
    return new;
  end if;

  -- UPDATE: nunca se cambia de dueño ni de identidad.
  new.user_id := old.user_id;
  new.kind := old.kind;
  new.rid := old.rid;
  new.created_at := old.created_at;

  -- Gana el cambio más reciente. Si llega uno más antiguo, se conserva la fila actual
  -- (la app recibe la versión buena en la respuesta y la aplica).
  if new.client_ts < old.client_ts
     or (new.client_ts = old.client_ts and coalesce(new.device, '') < coalesce(old.device, '')) then
    return old;
  end if;

  -- Nada ha cambiado: no se toca (evita bucles de sincronización).
  if new.data is not distinct from old.data and new.deleted = old.deleted and new.client_ts = old.client_ts then
    return old;
  end if;

  -- Guarda la versión anterior (recuperable durante 90 días).
  insert into public.ads360_records_history (user_id, kind, rid, data, deleted, client_ts, device)
  values (old.user_id, old.kind, old.rid, old.data, old.deleted, old.client_ts, old.device);
  delete from public.ads360_records_history
   where user_id = old.user_id and kind = old.kind and rid = old.rid
     and archived_at < clock_timestamp() - interval '90 days';

  new.updated_at := clock_timestamp();
  return new;
end;
$$;

drop trigger if exists ads360_records_guard on public.ads360_records;
create trigger ads360_records_guard
  before insert or update on public.ads360_records
  for each row execute function public.ads360_records_guard();

-- ---------- 4. Seguridad por filas (RLS) ----------
alter table public.ads360_records enable row level security;
alter table public.ads360_records_history enable row level security;

-- Se eliminan las reglas antiguas de esta tabla y se crean de nuevo, limpias.
do $$ declare p record; begin
  for p in select policyname, tablename from pg_policies
           where schemaname = 'public' and tablename in ('ads360_records', 'ads360_records_history') loop
    execute format('drop policy if exists %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

create policy "ads360: leer solo mis filas"      on public.ads360_records for select to authenticated using ((select auth.uid()) = user_id);
create policy "ads360: crear solo mis filas"     on public.ads360_records for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "ads360: modificar solo mis filas" on public.ads360_records for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "ads360: borrar solo mis filas"    on public.ads360_records for delete to authenticated using ((select auth.uid()) = user_id);
create policy "ads360: leer mi historial"        on public.ads360_records_history for select to authenticated using ((select auth.uid()) = user_id);

-- Permisos: el rol anónimo no puede hacer nada; el autenticado, solo lo que permite la RLS.
revoke all on public.ads360_records, public.ads360_records_history from anon, public;
revoke all on public.ads360_records_history from authenticated;
grant select, insert, update, delete on public.ads360_records to authenticated;
grant select on public.ads360_records_history to authenticated;

-- ---------- 5. Borrar mi cuenta (RGPD, art. 17) ----------
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'No hay sesión' using errcode = '42501';
  end if;
  delete from public.ads360_records_history where user_id = uid;
  delete from public.ads360_records where user_id = uid;
  delete from auth.users where id = uid;
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

revoke all on function public.ads360_records_guard() from public, anon, authenticated;

-- ---------- 6. Comprobación final ----------
-- Debe devolver: rls_activada = true y 5 reglas.
select c.relname as tabla,
       c.relrowsecurity as rls_activada,
       (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) as reglas
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'public' and c.relname in ('ads360_records', 'ads360_records_history');
