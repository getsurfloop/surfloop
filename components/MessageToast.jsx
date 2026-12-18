"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "./Providers";

// Aviso de mensagem nova: aparece em qualquer página (menos na própria conversa)
// e, se a app estiver em segundo plano e o utilizador deixou, também como notificação do telemóvel/computador.
export default function MessageToast(){
  const { sb, incoming, setIncoming, t } = useApp();
  const path = usePathname();
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!incoming || !sb) return;
    const url = `/chat/${incoming.conversation_id}`;
    if (path === url && !document.hidden) { setIncoming(null); return; }
    let cancelled = false;
    (async () => {
      const [{ data: p }, { data: c }] = await Promise.all([
        sb.from("profiles").select("name").eq("id", incoming.sender_id).maybeSingle(),
        sb.from("conversations").select("listings(titulo)").eq("id", incoming.conversation_id).maybeSingle()
      ]);
      if (cancelled) return;
      const who = p?.name || t("Utilizador");
      const what = c?.listings?.titulo || "";
      const body = incoming.body.length > 140 ? incoming.body.slice(0, 140) + "…" : incoming.body;
      if (path !== url) setToast({ id: incoming.id, url, who, what, body });
      if (document.hidden && "Notification" in window && Notification.permission === "granted") {
        const title = `${t("Nova mensagem de")} ${who}`;
        const opts = { body: what ? `${what}\n${body}` : body, icon: "/icons/icon-192.png", badge: "/icons/icon-192.png", tag: url, data: { url } };
        try {
          const reg = await navigator.serviceWorker?.getRegistration();
          if (reg) await reg.showNotification(title, opts);
          else { const n = new Notification(title, opts); n.onclick = () => { window.focus(); window.location.href = url; }; }
        } catch {}
      }
    })();
    return () => { cancelled = true; };
  }, [incoming]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (toast && path === toast.url) setToast(null); }, [path, toast]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 12000);
    return () => clearTimeout(id);
  }, [toast]);

  if (!toast) return null;
  return (
    <div className="msg-toast" role="status" aria-live="polite">
      <Link href={toast.url} className="msg-toast-body" onClick={() => setToast(null)}>
        <span className="msg-toast-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg></span>
        <span className="grow">
          <strong>{t("Nova mensagem de")} {toast.who}</strong>
          {toast.what && <small>{toast.what}</small>}
          <span className="msg-toast-text">{toast.body}</span>
        </span>
      </Link>
      <button type="button" className="msg-toast-x" aria-label={t("Fechar")} onClick={() => setToast(null)}>×</button>
    </div>
  );
}
