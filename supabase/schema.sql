-- Reservas do chá de casa nova.
-- Rode este arquivo uma vez no SQL Editor do Supabase, depois rode seed-presentes.sql.
-- Pode rodar de novo sem medo: ele não apaga reservas.

create table if not exists public.presentes (
  id text primary key,
  quantidade integer not null check (quantidade > 0)
);

create table if not exists public.reservas (
  id bigint generated always as identity primary key,
  token uuid not null unique default gen_random_uuid(),
  presente_id text not null references public.presentes (id) on delete cascade,
  nome text not null check (char_length(nome) between 2 and 80),
  recado text check (recado is null or char_length(recado) <= 300),
  criado_em timestamptz not null default now()
);

create index if not exists reservas_presente_idx on public.reservas (presente_id);

-- Ninguém de fora lê ou escreve nas tabelas diretamente.
-- O site só conversa com as funções abaixo.
alter table public.presentes enable row level security;
alter table public.reservas enable row level security;
revoke all on public.presentes from anon, authenticated;
revoke all on public.reservas from anon, authenticated;

-- Quantas reservas cada presente já tem. Não expõe nomes nem recados.
create or replace function public.contagens()
returns table (presente_id text, reservados integer)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, count(r.id)::integer
  from public.presentes p
  left join public.reservas r on r.presente_id = p.id
  group by p.id;
$$;

-- Reserva um presente. Trava a linha do presente para duas pessoas
-- não pegarem a última unidade ao mesmo tempo.
create or replace function public.reservar(p_presente text, p_nome text, p_recado text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_qtd integer;
  v_usadas integer;
  v_nome text := btrim(coalesce(p_nome, ''));
  v_recado text := nullif(btrim(coalesce(p_recado, '')), '');
  v_token uuid;
begin
  if char_length(v_nome) < 2 or char_length(v_nome) > 80 then
    raise exception 'nome_invalido';
  end if;
  if v_recado is not null and char_length(v_recado) > 300 then
    v_recado := left(v_recado, 300);
  end if;

  select quantidade into v_qtd from public.presentes where id = p_presente for update;
  if not found then
    raise exception 'presente_inexistente';
  end if;

  select count(*) into v_usadas from public.reservas where presente_id = p_presente;
  if v_usadas >= v_qtd then
    raise exception 'esgotado';
  end if;

  insert into public.reservas (presente_id, nome, recado)
  values (p_presente, v_nome, v_recado)
  returning token into v_token;

  return v_token;
end;
$$;

-- Cancela uma reserva a partir do código guardado no aparelho de quem reservou.
create or replace function public.cancelar_reserva(p_token uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_linhas integer;
begin
  delete from public.reservas where token = p_token;
  get diagnostics v_linhas = row_count;
  return v_linhas > 0;
end;
$$;

revoke all on function public.contagens() from public;
revoke all on function public.reservar(text, text, text) from public;
revoke all on function public.cancelar_reserva(uuid) from public;
grant execute on function public.contagens() to anon, authenticated;
grant execute on function public.reservar(text, text, text) to anon, authenticated;
grant execute on function public.cancelar_reserva(uuid) to anon, authenticated;

-- Para ver quem reservou o quê (só você, no Supabase):
--   select p.id as presente, r.nome, r.recado, r.criado_em
--   from public.reservas r join public.presentes p on p.id = r.presente_id
--   order by r.criado_em desc;
