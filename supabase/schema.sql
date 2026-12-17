-- Surfloop: estrutura da base de dados.
-- Cola tudo isto no Supabase em SQL Editor > New query e carrega em Run.
-- Pode ser corrido mais de uma vez sem estragar nada.

-- Perfis (nome público de cada utilizador)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Anúncios
create table if not exists public.listings (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  cat text not null check (cat in ('prancha','bodyboard','sup','foil','windsurf','kite','skim','skate','fato','quilhas','acessorio')),
  titulo text not null check (char_length(titulo) between 3 and 120),
  preco numeric(10,2) not null check (preco > 0),
  antes numeric(10,2),
  marca text,
  modelo text,
  estado text not null default 'Usado' check (estado in ('Novo','Usado')),
  anos int not null default 0 check (anos between 0 and 60),
  zona text not null,
  distrito text,
  descricao text check (char_length(descricao) <= 4000),
  vendedor text,
  attrs jsonb not null default '{}'::jsonb,
  photos text[] not null default '{}',
  status text not null default 'ativo' check (status in ('ativo','vendido')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists listings_status_created on public.listings (status, created_at desc);
create index if not exists listings_user on public.listings (user_id);

-- Quando o preço desce, guarda o preço anterior (para "Baixou x%")
create or replace function public.listings_before_update() returns trigger
language plpgsql as $$
begin
  if new.preco < old.preco then
    new.antes := greatest(coalesce(old.antes, old.preco), old.preco);
  elsif new.preco >= coalesce(old.antes, 0) then
    new.antes := null;
  end if;
  new.user_id := old.user_id;
  new.created_at := old.created_at;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists listings_before_update on public.listings;
create trigger listings_before_update before update on public.listings
  for each row execute function public.listings_before_update();

-- Favoritos
create table if not exists public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  listing_id bigint not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

-- Pesquisas guardadas
create table if not exists public.saved_searches (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  name text not null,
  query jsonb not null,
  created_at timestamptz not null default now()
);

-- Conversas e mensagens
create table if not exists public.conversations (
  id bigint generated always as identity primary key,
  listing_id bigint not null references public.listings(id) on delete cascade,
  buyer_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (listing_id, buyer_id),
  check (buyer_id <> seller_id)
);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  conversation_id bigint not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists messages_conv on public.messages (conversation_id, created_at);

create or replace function public.touch_conversation() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.conversations set last_message_at = new.created_at where id = new.conversation_id;
  return new;
end $$;
drop trigger if exists messages_touch on public.messages;
create trigger messages_touch after insert on public.messages
  for each row execute function public.touch_conversation();

-- Segurança (Row Level Security)
alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.favorites enable row level security;
alter table public.saved_searches enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

drop policy if exists "perfis visíveis" on public.profiles;
create policy "perfis visíveis" on public.profiles for select using (true);
drop policy if exists "editar o meu perfil" on public.profiles;
create policy "editar o meu perfil" on public.profiles for update using (auth.uid() = id);

drop policy if exists "ver anúncios" on public.listings;
create policy "ver anúncios" on public.listings for select using (status = 'ativo' or auth.uid() = user_id);
drop policy if exists "criar anúncios" on public.listings;
create policy "criar anúncios" on public.listings for insert with check (auth.uid() = user_id);
drop policy if exists "editar os meus anúncios" on public.listings;
create policy "editar os meus anúncios" on public.listings for update using (auth.uid() = user_id);
drop policy if exists "apagar os meus anúncios" on public.listings;
create policy "apagar os meus anúncios" on public.listings for delete using (auth.uid() = user_id);

drop policy if exists "os meus favoritos" on public.favorites;
create policy "os meus favoritos" on public.favorites for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "as minhas pesquisas" on public.saved_searches;
create policy "as minhas pesquisas" on public.saved_searches for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "ver as minhas conversas" on public.conversations;
create policy "ver as minhas conversas" on public.conversations for select using (auth.uid() in (buyer_id, seller_id));
drop policy if exists "começar conversa" on public.conversations;
create policy "começar conversa" on public.conversations for insert with check (
  auth.uid() = buyer_id
  and exists (select 1 from public.listings l where l.id = listing_id and l.user_id = seller_id and l.status = 'ativo')
);

drop policy if exists "ler mensagens" on public.messages;
create policy "ler mensagens" on public.messages for select using (
  exists (select 1 from public.conversations c where c.id = conversation_id and auth.uid() in (c.buyer_id, c.seller_id))
);
drop policy if exists "enviar mensagens" on public.messages;
create policy "enviar mensagens" on public.messages for insert with check (
  auth.uid() = sender_id
  and exists (select 1 from public.conversations c where c.id = conversation_id and auth.uid() in (c.buyer_id, c.seller_id))
);
drop policy if exists "marcar como lida" on public.messages;
create policy "marcar como lida" on public.messages for update using (
  sender_id <> auth.uid()
  and exists (select 1 from public.conversations c where c.id = conversation_id and auth.uid() in (c.buyer_id, c.seller_id))
);

-- Acesso pela API (as regras de segurança acima continuam a mandar)
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.listings to anon;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.listings, public.favorites, public.saved_searches to authenticated;
grant select, insert on public.conversations, public.messages to authenticated;
grant usage, select on all sequences in schema public to authenticated;

revoke update on public.messages from authenticated, anon;
grant update (read_at) on public.messages to authenticated;

-- Mensagens em tempo real
do $$ begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null; when undefined_object then null; end $$;

-- Fotos dos anúncios (pasta pública "photos", cada utilizador só escreve na sua subpasta)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists "fotos: carregar" on storage.objects;
create policy "fotos: carregar" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "fotos: apagar" on storage.objects;
create policy "fotos: apagar" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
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
-- Surfloop: editar mensagens do chat (até 15 minutos depois de enviar).
-- Correr uma vez no Supabase (SQL Editor).
alter table public.messages add column if not exists edited_at timestamptz;

create or replace function public.messages_before_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.body is distinct from old.body then
    if old.sender_id <> auth.uid() or old.created_at < now() - interval '15 minutes' then
      raise exception 'Só podes editar as tuas mensagens nos primeiros 15 minutos.';
    end if;
    new.edited_at := now();
  else
    new.edited_at := old.edited_at;
  end if;
  -- quem enviou não marca a própria mensagem como lida
  if old.sender_id = auth.uid() then new.read_at := old.read_at; end if;
  return new;
end $$;

drop trigger if exists messages_before_update on public.messages;
create trigger messages_before_update before update on public.messages
  for each row execute function public.messages_before_update();

drop policy if exists "editar as minhas mensagens" on public.messages;
create policy "editar as minhas mensagens" on public.messages for update using (
  sender_id = auth.uid() and created_at > now() - interval '15 minutes'
);

grant update (body) on public.messages to authenticated;
