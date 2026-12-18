-- ============================================================
-- Campanhas: encerramento, pontos de atenção e histórico de contatos (03/12/2026)
-- Rodar no Supabase GeFit (irwvagffrguiljaxrzmd). Pode rodar mais de uma vez.
-- Nas cópias dos clientes, versão RG Cave (prefixo cave_).
-- ============================================================
alter table cave_campanhas add column if not exists fechamento jsonb;
alter table cave_campanhas add column if not exists encerrada_em bigint;
alter table cave_campanhas add column if not exists encerrada_por text;

alter table cave_campanha_cards add column if not exists origem_campanha_id text;
alter table cave_campanha_cards add column if not exists origem_campanha_nome text;
alter table cave_campanha_cards add column if not exists movido_em bigint;

alter table cave_campanha_interacoes add column if not exists registrado_por text;

notify pgrst, 'reload schema';
