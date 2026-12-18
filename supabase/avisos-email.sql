-- Surfloop: e-mail a avisar quem recebe uma mensagem no chat.
-- Correr uma vez no Supabase (SQL Editor). Pode ser corrido mais de uma vez.
-- Antes de correr, troca TROCAR_PELA_SENHA pela mesma senha que puseres no Vercel em NOTIFY_SECRET.
-- Só manda um e-mail por conversa até a pessoa ler: se já houver mensagens por ler do mesmo remetente, não repete.

create extension if not exists pg_net;

create or replace function public.avisar_mensagem_por_email() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  c record;
  destinatario uuid;
  email_dest text;
  nome text;
  titulo text;
begin
  select * into c from public.conversations where id = new.conversation_id;
  if not found then return new; end if;
  destinatario := case when new.sender_id = c.buyer_id then c.seller_id else c.buyer_id end;

  -- já há mensagens deste remetente por ler nesta conversa: não manda outro e-mail
  if exists (select 1 from public.messages m
             where m.conversation_id = new.conversation_id and m.sender_id = new.sender_id
               and m.id <> new.id and m.read_at is null) then
    return new;
  end if;

  select email into email_dest from auth.users where id = destinatario;
  if email_dest is null then return new; end if;
  select name into nome from public.profiles where id = new.sender_id;
  select l.titulo into titulo from public.listings l where l.id = c.listing_id;

  perform net.http_post(
    url := 'https://surfloop.vercel.app/api/aviso-mensagem',
    body := jsonb_build_object(
      'to', email_dest,
      'sender_name', coalesce(nullif(nome, ''), 'Alguém'),
      'listing_title', titulo,
      'body', new.body,
      'conversation_id', new.conversation_id,
      'recipient_is_seller', destinatario = c.seller_id
    ),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-surfloop-secret', 'TROCAR_PELA_SENHA'),
    timeout_milliseconds := 15000
  );
  return new;
exception when others then
  -- um problema no e-mail nunca pode impedir a mensagem de ser enviada
  return new;
end $$;

revoke execute on function public.avisar_mensagem_por_email() from public, anon, authenticated;

drop trigger if exists messages_email on public.messages;
create trigger messages_email after insert on public.messages
  for each row execute function public.avisar_mensagem_por_email();
