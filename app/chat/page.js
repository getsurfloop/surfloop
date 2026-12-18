"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/Providers";
import NeedLogin from "@/components/NeedLogin";

export default function Page(){
  const { sb, user, ready, unread, t } = useApp();
  const [list, setList] = useState(null);
  const [perm, setPerm] = useState("unsupported");
  useEffect(() => { if (typeof window !== "undefined" && "Notification" in window) setPerm(Notification.permission); }, []);
  async function askNotif(){ try { setPerm(await Notification.requestPermission()); } catch {} }
  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: convs } = await sb.from("conversations").select("id,listing_id,buyer_id,seller_id,last_message_at,listings(titulo,preco,photos)").order("last_message_at", { ascending: false });
      const ids = [...new Set((convs || []).flatMap(c => [c.buyer_id, c.seller_id]))];
      const { data: profs } = ids.length ? await sb.from("profiles").select("id,name").in("id", ids) : { data: [] };
      const { data: un } = await sb.from("messages").select("conversation_id").is("read_at", null).neq("sender_id", user.id);
      const nm = Object.fromEntries((profs || []).map(p => [p.id, p.name]));
      const cnt = {}; (un || []).forEach(m => cnt[m.conversation_id] = (cnt[m.conversation_id] || 0) + 1);
      setList((convs || []).map(c => ({ ...c, other: nm[c.buyer_id === user.id ? c.seller_id : c.buyer_id] || "Utilizador", unread: cnt[c.id] || 0, selling: c.seller_id === user.id })));
    })();
  }, [sb, user, unread]);
  if (ready && !user) return <NeedLogin title="Chat" text="Fala com quem vende ou com quem quer comprar o teu material." next="/chat" />;
  return (
    <div className="page"><h2>{t("Chat")}</h2>
      {perm === "default" && <div className="notif-card"><p>{t("Queres um aviso no telemóvel ou no computador quando te mandam mensagem?")}</p><button type="button" className="btn btn-sea" onClick={askNotif}>{t("Ativar avisos")}</button></div>}
      <div className="list">
        {list === null ? <p className="hint">{t("A carregar…")}</p> : list.length ? list.map(c => (
          <Link key={c.id} className="row-item" href={`/chat/${c.id}`}>
            <div className="avatar">{c.other[0]?.toUpperCase()}</div>
            <span className="grow"><strong>{t(c.other)}</strong><small>{t(c.selling ? "Quer comprar: " : "Vende: ")}{c.listings?.titulo || t("Anúncio apagado")}</small></span>
            {c.unread > 0 && <span className="badge">{c.unread}</span>}
          </Link>
        )) : <div className="empty-state">{t("Ainda não tens conversas. Abre um anúncio e toca em \"Enviar mensagem\".")}</div>}
      </div>
    </div>
  );
}
