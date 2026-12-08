-- Friends Stars: guardado en la nube. Pega esto en Supabase → SQL Editor → New query → Run.
-- Crea la tabla de partidas guardadas (una fila por jugador) y sus reglas de seguridad.

create table if not exists public.saves (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null check (octet_length(data::text) < 20000),
  progress   integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.saves enable row level security;
grant select, insert, update on public.saves to authenticated;

-- cada jugador (también los anónimos) solo puede ver y cambiar SU partida
drop policy if exists "leer mi partida" on public.saves;
drop policy if exists "crear mi partida" on public.saves;
drop policy if exists "cambiar mi partida" on public.saves;
create policy "leer mi partida"    on public.saves for select to authenticated using ((select auth.uid()) = user_id);
create policy "crear mi partida"   on public.saves for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "cambiar mi partida" on public.saves for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Guardar: solo acepta el guardado si tiene IGUAL o MÁS progreso que el de la nube.
-- Si la nube va por delante (otro móvil jugó más), devuelve ese guardado para que el juego lo cargue.
create or replace function public.fs_save(p_data jsonb, p_progress integer)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  newer jsonb;
begin
  if auth.uid() is null then
    raise exception 'sin sesión';
  end if;
  insert into public.saves (user_id, data, progress, updated_at)
  values (auth.uid(), p_data, p_progress, now())
  on conflict (user_id) do update
    set data = excluded.data, progress = excluded.progress, updated_at = now()
    where public.saves.progress <= excluded.progress;
  if found then
    return null;
  end if;
  select s.data into newer from public.saves s where s.user_id = auth.uid();
  return newer;
end;
$$;

revoke all on function public.fs_save(jsonb, integer) from public, anon;
grant execute on function public.fs_save(jsonb, integer) to authenticated;
