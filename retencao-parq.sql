-- ============================================================
-- PAR-Q e autorização dos pais · respostas guardadas com proteção
-- Rodar no Supabase do APP PLANNER (xpvedihpejivnkssryhc), SQL Editor.
-- NÃO rodar no Supabase das plataformas.
-- Pode rodar mais de uma vez.
--
-- Quem responde pelo link: só consegue GRAVAR (nunca ler).
-- Gestor e consultoras logados na Área do Treinador: leem só as
-- respostas da própria academia. Só o gestor pode excluir.
-- ============================================================

create table if not exists public.parq_respostas (
  id          uuid primary key default gen_random_uuid(),
  marca       text not null,                 -- palavra da academia (ex.: 'cave'), a mesma da MARCA_CHAVE
  codigo      text,
  tipo        text not null check (tipo in ('menor','adulto')),
  aluno_nome  text,
  tem_sim     boolean default false,
  dados       jsonb not null,
  assinatura  text check (assinatura is null or char_length(assinatura) < 400000),
  criado_em   timestamptz not null default now()
);
create index if not exists parq_respostas_marca_idx on public.parq_respostas (marca, criado_em desc);

alter table public.parq_respostas enable row level security;

-- Academias do usuário logado (gestor ou consultor)
create or replace function public.parq_pode_ver(p_marca text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from academias a
    where a.id in (
      select academia_id from gestores   where user_id = auth.uid()
      union
      select academia_id from consultores where user_id = auth.uid()
    )
    and lower(a.nome) like '%' || lower(p_marca) || '%'
  );
$$;

create or replace function public.parq_eh_gestor(p_marca text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from academias a
    join gestores g on g.academia_id = a.id
    where g.user_id = auth.uid()
      and lower(a.nome) like '%' || lower(p_marca) || '%'
  );
$$;

drop policy if exists "parq: qualquer um grava" on public.parq_respostas;
create policy "parq: qualquer um grava" on public.parq_respostas
  for insert to anon, authenticated
  with check (char_length(marca) between 2 and 40 and tipo in ('menor','adulto'));

drop policy if exists "parq: equipe da academia le" on public.parq_respostas;
create policy "parq: equipe da academia le" on public.parq_respostas
  for select to authenticated
  using (public.parq_pode_ver(marca));

drop policy if exists "parq: gestor exclui" on public.parq_respostas;
create policy "parq: gestor exclui" on public.parq_respostas
  for delete to authenticated
  using (public.parq_eh_gestor(marca));

-- Sem leitura nem alteração para quem não está logado
revoke select, update, delete on public.parq_respostas from anon;
revoke update on public.parq_respostas from authenticated;
grant insert on public.parq_respostas to anon, authenticated;
grant select, delete on public.parq_respostas to authenticated;

notify pgrst, 'reload schema';
