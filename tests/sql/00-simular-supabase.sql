-- Simula lo mínimo de Supabase (roles anon/authenticated, esquema auth, auth.uid()) y una tabla «antigua» con datos reales.
do $$ begin create role anon nologin; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated nologin; exception when duplicate_object then null; end $$;
create schema auth; grant usage on schema auth to anon, authenticated; grant usage on schema public to anon, authenticated;
create table auth.users(id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$
 select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
insert into auth.users values ('11111111-1111-1111-1111-111111111111','a@x'),('22222222-2222-2222-2222-222222222222','b@x');
-- tabla "antigua" simulada, con datos reales que NO deben perderse
create table public.ads360_records(user_id uuid not null references auth.users(id) on delete cascade, kind text not null, rid text not null, data jsonb, deleted boolean default false, client_ts bigint default 0, device text, updated_at timestamptz default now(), primary key(user_id,kind,rid));
insert into public.ads360_records(user_id,kind,rid,data,client_ts,device) values ('11111111-1111-1111-1111-111111111111','jor','j1','{"id":"j1","sd":"2026-12-01"}',1000,'dA');
