-- Controle de OS · TECSAÚDE — estrutura do banco
-- Cole tudo no Supabase: SQL Editor → New query → Run. Pode rodar de novo sem problema.
-- Acesso: um login único da equipe (criado em Authentication → Users). Só quem está logado lê ou grava.

-- Nomes da equipe (para o "Quem está usando?" e para saber quem registrou cada OS)
create table if not exists public.equipe (
  nome text primary key
);

-- OS do relatório do Neovero (substituído a cada importação)
create table if not exists public.os_rel (
  os text primary key,
  data jsonb not null
);

-- Dados da última importação e histórico
create table if not exists public.rel_meta (
  id int primary key default 1,
  data jsonb not null
);

-- Registros da equipe (andamento, lançamento, corretiva, motivo da pendência, observação)
create table if not exists public.os_ctl (
  os text primary key,
  data jsonb not null,
  updated_by uuid,
  updated_at timestamptz not null default now()
);

alter table public.equipe   enable row level security;
alter table public.os_rel   enable row level security;
alter table public.rel_meta enable row level security;
alter table public.os_ctl   enable row level security;

-- Somente usuários logados (o login da equipe) leem e gravam. Visitantes sem login não veem nada.
do $$ declare t text; begin
  foreach t in array array['equipe','os_rel','rel_meta','os_ctl'] loop
    execute format('drop policy if exists "equipe logada" on public.%I', t);
    execute format('create policy "equipe logada" on public.%I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- Permissões da API (só para usuários logados; visitantes não acessam nada)
revoke all on public.equipe, public.os_rel, public.rel_meta, public.os_ctl from anon;
grant select, insert, update, delete on public.equipe, public.os_rel, public.rel_meta, public.os_ctl to authenticated;

-- Atualização em tempo real entre os computadores
do $$ begin
  begin alter publication supabase_realtime add table public.os_ctl; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.rel_meta; exception when duplicate_object then null; end;
end $$;
