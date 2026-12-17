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
