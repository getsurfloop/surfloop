"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useApp } from "./Providers";

// Botão "Feedback" sempre visível. As mensagens vão para a tabela "feedback" no Supabase.
export default function Feedback(){
  const { t, sb, user, lang } = useApp();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState("");  // "", "busy", "ok", erro

  useEffect(() => { if (user?.email && !email) setEmail(user.email); }, [user]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return;
    const k = e => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k);
  }, [open]);

  async function send(e){
    e.preventDefault();
    if (msg.trim().length < 2) return setState(t("Escreve a tua mensagem."));
    if (!sb) return setState(t("Não foi possível enviar. Tenta outra vez."));
    setState("busy");
    const { error } = await sb.from("feedback").insert({ mensagem: msg.trim(), email: email.trim() || null, pagina: path, lingua: lang });
    if (error) return setState(t("Não foi possível enviar. Tenta outra vez."));
    setMsg(""); setState("ok");
  }
  function close(){ setOpen(false); if (state === "ok") setState(""); }

  if (path?.startsWith("/chat/")) return null;
  return (
    <>
      <button type="button" className="fbbtn" onClick={() => setOpen(true)} aria-label={t("Dar feedback")}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/><path d="M8.5 10.5h7M8.5 13.5h4"/></svg>
        <span>{t("Feedback")}</span>
      </button>
      {open && (
        <div className="dlg-wrap" onClick={e => { if (e.target === e.currentTarget) close(); }}>
          <form className="sheet dlg fbdlg" role="dialog" aria-modal="true" aria-labelledby="fbTitle" onSubmit={send}>
            <div className="top"><h2 id="fbTitle">{t("Feedback")}</h2><button type="button" className="icon-btn" onClick={close} aria-label={t("Fechar")}>×</button></div>
            {state === "ok" ? <>
              <p>{t("Obrigado! A tua mensagem chegou. 🤙")}</p>
              <button type="button" className="btn btn-sea" onClick={close}>{t("Fechar")}</button>
            </> : <>
              <p className="hint">{t("O Surfloop ainda está a começar. Diz-nos o que falta, o que não funciona ou o que podia ser melhor.")}</p>
              <label className="field">{t("Mensagem")}<textarea rows={5} maxLength={4000} value={msg} onChange={e => setMsg(e.target.value)} autoFocus placeholder={t("Ex.: faltava poder filtrar por…")} /></label>
              <label className="field">{t("Email (opcional, se quiseres resposta)")}<input type="email" maxLength={200} value={email} onChange={e => setEmail(e.target.value)} /></label>
              {state && state !== "busy" && <p className="err">{state}</p>}
              <button type="submit" className="btn btn-sea" disabled={state === "busy"}>{state === "busy" ? t("A enviar…") : t("Enviar")}</button>
            </>}
          </form>
        </div>
      )}
    </>
  );
}
