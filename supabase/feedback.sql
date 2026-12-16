-- Surfloop: mensagens de feedback dos utilizadores.
-- Correr uma vez no Supabase (SQL Editor). Lê-se em Table Editor → feedback.
create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  mensagem text not null check (char_length(mensagem) between 2 and 4000),
  email text check (email is null or char_length(email) <= 200),
  pagina text check (pagina is null or char_length(pagina) <= 300),
  lingua text check (lingua is null or char_length(lingua) <= 5),
  user_id uuid references auth.users(id) on delete set null default auth.uid()
);
alter table public.feedback enable row level security;
drop policy if exists "feedback: qualquer pessoa envia" on public.feedback;
create policy "feedback: qualquer pessoa envia" on public.feedback
  for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());
-- Ninguém lê pelo site: só tu, no painel do Supabase.
grant insert on public.feedback to anon, authenticated;
