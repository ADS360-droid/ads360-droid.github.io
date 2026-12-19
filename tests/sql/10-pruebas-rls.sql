-- ADS 360 PRO · Pruebas de la base de datos (se ejecutan DESPUÉS de supabase/ads360_supabase.sql, dos veces)
-- Cualquier fallo detiene la ejecución con un error.
\set ON_ERROR_STOP 1
do $$ begin
  if (select count(*) from public.ads360_records) <> 1 then raise exception 'Se han perdido filas antiguas'; end if;
end $$;

-- Usuario A
set role authenticated;
set request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111"}';
insert into ads360_records(user_id,kind,rid,data,client_ts,device) values ('11111111-1111-1111-1111-111111111111','fin','f1','{"amt":100}',2000,'dA');
-- Intento de escribir a nombre de B: la fila queda a nombre de A (nunca de B)
insert into ads360_records(user_id,kind,rid,data,client_ts,device) values ('22222222-2222-2222-2222-222222222222','fin','intruso','{}',1,'dA');
-- Dato más antiguo no pisa
insert into ads360_records(user_id,kind,rid,data,client_ts,device) values ('11111111-1111-1111-1111-111111111111','jor','j1','{"old":true}',500,'dB')
  on conflict(user_id,kind,rid) do update set data=excluded.data,client_ts=excluded.client_ts,device=excluded.device,deleted=excluded.deleted;
do $$ begin if (select data->>'old' from ads360_records where rid='j1') is not null then raise exception 'Un dato antiguo ha pisado uno nuevo'; end if; end $$;
-- Dato más nuevo gana y archiva la versión anterior
insert into ads360_records(user_id,kind,rid,data,client_ts,device) values ('11111111-1111-1111-1111-111111111111','jor','j1','{"new":true}',3000,'dB')
  on conflict(user_id,kind,rid) do update set data=excluded.data,client_ts=excluded.client_ts,device=excluded.device,deleted=excluded.deleted;
do $$ begin
  if (select data->>'new' from ads360_records where rid='j1') is null then raise exception 'El dato nuevo no se ha guardado'; end if;
  if (select count(*) from ads360_records_history) <> 1 then raise exception 'No se ha guardado el historial'; end if;
end $$;
-- Reloj adelantado se corrige
insert into ads360_records(user_id,kind,rid,data,client_ts,device) values ('11111111-1111-1111-1111-111111111111','fin','f2','{}',(extract(epoch from now())*1000)::bigint+31536000000,'dA');
do $$ begin if (select client_ts from ads360_records where rid='f2') > (extract(epoch from now())*1000)::bigint+600000 then raise exception 'Reloj adelantado no corregido'; end if; end $$;

-- Usuario B: no ve ni modifica nada de A
set request.jwt.claims = '{"sub":"22222222-2222-2222-2222-222222222222"}';
do $$ begin
  if (select count(*) from ads360_records) <> 0 then raise exception 'B ve filas de A'; end if;
  if (select count(*) from ads360_records_history) <> 0 then raise exception 'B ve el historial de A'; end if;
end $$;
update ads360_records set data='{"pwn":1}';
delete from ads360_records;
reset role;
do $$ begin
  if (select count(*) from ads360_records where user_id='22222222-2222-2222-2222-222222222222') <> 0 then raise exception 'Hay filas a nombre de B'; end if;
  if (select count(*) from ads360_records where user_id='11111111-1111-1111-1111-111111111111') <> 4 then raise exception 'B ha modificado o borrado filas de A'; end if;
  if exists (select 1 from ads360_records where data ? 'pwn') then raise exception 'B ha modificado datos de A'; end if;
end $$;

-- Anónimo: sin acceso
set role anon;
do $$ begin
  begin perform 1 from public.ads360_records; raise exception 'anon puede leer la tabla';
  exception when insufficient_privilege then null; end;
  begin perform public.delete_my_account(); raise exception 'anon puede borrar cuentas';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

-- A elimina su cuenta: desaparece todo lo suyo
set role authenticated;
set request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111"}';
select public.delete_my_account();
reset role;
do $$ begin
  if exists (select 1 from auth.users where id='11111111-1111-1111-1111-111111111111') then raise exception 'La cuenta no se ha borrado'; end if;
  if (select count(*) from ads360_records) + (select count(*) from ads360_records_history) <> 0 then raise exception 'Quedan datos tras borrar la cuenta'; end if;
  if not exists (select 1 from auth.users where id='22222222-2222-2222-2222-222222222222') then raise exception 'Se ha borrado otra cuenta'; end if;
end $$;
\echo TODO CORRECTO
