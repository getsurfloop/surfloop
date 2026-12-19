-- Surfloop: avaliações entre utilizadores (1 a 5 estrelas, como no OLX).
-- Correr uma vez no Supabase (SQL Editor > New query > colar > Run).
-- Pode ser corrido mais de uma vez sem estragar nada.
--
-- Regras:
--  * Cada pessoa avalia outra no máximo uma vez (pode mudar a avaliação depois).
--  * Só pode avaliar quem teve uma conversa com essa pessoa em que os dois
--    escreveram pelo menos uma mensagem (evita avaliações falsas).
--  * As avaliações são públicas: qualquer visitante vê a média e os comentários.

create table if not exists public.reviews (
  id bigint generated always as identity primary key,
  rater_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  rated_id uuid not null references auth.users(id) on delete cascade,
  stars int not null check (stars between 1 and 5),
  comentario text check (comentario is null or char_length(comentario) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (rater_id, rated_id),
  check (rater_id <> rated_id)
);
create index if not exists reviews_rated on public.reviews (rated_id, created_at desc);

-- Pode o utilizador com sessão iniciada avaliar esta pessoa?
create or replace function public.pode_avaliar(outro uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.conversations c
    where ((c.buyer_id = auth.uid() and c.seller_id = outro)
        or (c.seller_id = auth.uid() and c.buyer_id = outro))
      and exists (select 1 from public.messages m where m.conversation_id = c.id and m.sender_id = auth.uid())
      and exists (select 1 from public.messages m where m.conversation_id = c.id and m.sender_id = outro)
  );
$$;

-- Ao mudar uma avaliação, não deixa trocar quem avalia nem quem é avaliado
create or replace function public.reviews_before_update() returns trigger
language plpgsql as $$
begin
  new.rater_id := old.rater_id;
  new.rated_id := old.rated_id;
  new.created_at := old.created_at;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists reviews_before_update on public.reviews;
create trigger reviews_before_update before update on public.reviews
  for each row execute function public.reviews_before_update();

-- Média e número de avaliações de cada utilizador
create or replace view public.review_stats with (security_invoker = on) as
  select rated_id as user_id, round(avg(stars)::numeric, 1) as media, count(*)::int as total
  from public.reviews group by rated_id;

-- Segurança
alter table public.reviews enable row level security;

drop policy if exists "avaliações visíveis" on public.reviews;
create policy "avaliações visíveis" on public.reviews for select using (true);
drop policy if exists "avaliar" on public.reviews;
create policy "avaliar" on public.reviews for insert to authenticated
  with check (rater_id = auth.uid() and public.pode_avaliar(rated_id));
drop policy if exists "mudar a minha avaliação" on public.reviews;
create policy "mudar a minha avaliação" on public.reviews for update to authenticated
  using (rater_id = auth.uid()) with check (rater_id = auth.uid());
drop policy if exists "apagar a minha avaliação" on public.reviews;
create policy "apagar a minha avaliação" on public.reviews for delete to authenticated
  using (rater_id = auth.uid());

grant select on public.reviews, public.review_stats to anon, authenticated;
grant insert, update, delete on public.reviews to authenticated;
grant execute on function public.pode_avaliar(uuid) to authenticated;
