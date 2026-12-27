"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp, KNOWN } from "./Providers";
import PasswordInput from "./PasswordInput";

const ERR = {
  "Invalid login credentials": "Email ou palavra-passe errados.",
  "User already registered": "Já existe uma conta com este email. Usa Entrar.",
  "Email not confirmed": "Ainda não confirmaste o email. Vê a tua caixa de correio.",
};
const tr = m => ERR[m] || (/Password should be/.test(m) ? "A palavra-passe tem de ter pelo menos 6 caracteres." : m);

// embedded: último passo de publicar um anúncio, dentro do formulário. Em vez de mudar de página, chama onDone(utilizador).
export default function AuthForm({ embedded = false, nome = "", next: nextProp, onDone, onCancel }){
  const { sb, t } = useApp();
  const router = useRouter();
  const p = useSearchParams();
  const next = nextProp || (p.get("next") && p.get("next").startsWith("/") ? p.get("next") : "/");
  const [mode, setMode] = useState(embedded ? "signup" : "login");
  const [f, setF] = useState({ nome, email: "", pass: "" });
  const [err, setErr] = useState(!embedded && p.get("erro") ? "Não foi possível entrar. Tenta outra vez." : "");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);
  const set = o => setF(x => ({ ...x, ...o }));
  // Quem já entrou neste dispositivo tem conta: mostra logo "Entrar".
  useEffect(() => { try { if (embedded && localStorage.getItem(KNOWN)) setMode("login"); } catch {} }, [embedded]);
  const enter = user => { if (onDone) return onDone(user); router.push(next); router.refresh(); };
  if (!sb) return <div className="authbox"><p className="note">{t("O site ainda não está ligado à base de dados.")}</p></div>;

  async function submit(e){
    e.preventDefault(); setErr(""); setOk("");
    if (!/\S+@\S+\.\S+/.test(f.email)) return setErr("Escreve um email válido.");
    if (f.pass.length < 6) return setErr("A palavra-passe tem de ter pelo menos 6 caracteres.");
    if (mode === "signup" && !f.nome.trim()) return setErr("Escreve o teu nome.");
    setBusy(true);
    if (mode === "login") {
      const { data, error } = await sb.auth.signInWithPassword({ email: f.email, password: f.pass });
      setBusy(false);
      if (error) return setErr(tr(error.message));
      enter(data.user);
    } else {
      const { data, error } = await sb.auth.signUp({ email: f.email, password: f.pass, options: { data: { name: f.nome.trim() }, emailRedirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}` } });
      setBusy(false);
      if (error) return setErr(tr(error.message));
      if (data.session) enter(data.user);
      else setOk(embedded ? "Conta criada. Confirma o endereço no email que te enviámos e volta aqui para publicar. O anúncio fica guardado neste dispositivo." : "Conta criada. Enviámos-te um email para confirmares o endereço.");
    }
  }
  async function google(){
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}` } });
    if (error) setErr(tr(error.message));
  }
  async function forgot(){
    setErr(""); setOk("");
    if (!/\S+@\S+\.\S+/.test(f.email)) return setErr("Escreve primeiro o teu email.");
    const { error } = await sb.auth.resetPasswordForEmail(f.email, { redirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent("/nova-password" + (embedded ? "?next=" + next : ""))}` });
    if (error) setErr(tr(error.message)); else setOk("Se existir uma conta com este email, vais receber um link para mudar a palavra-passe.");
  }

  return (
    <div className="authbox">
      <form className="dlg" style={{ padding: 0 }} onSubmit={submit} noValidate>
        <h2>{t(embedded ? "Último passo" : mode === "login" ? "Entrar" : "Criar conta")}</h2>
        {embedded && <p className="note">{t(mode === "login" ? "O teu anúncio está pronto. Entra na tua conta para o publicar." : "O teu anúncio está pronto. Escolhe uma palavra-passe e ficas já com conta, para responderes a quem te escrever.")}</p>}
        {!embedded && next !== "/" && <p className="note">{t("Para continuar, entra ou cria conta. É grátis.")}</p>}
        <div className="seg" role="group">
          <button type="button" className="chip" aria-pressed={mode === "login"} onClick={() => setMode("login")}>{t(embedded ? "Já tenho conta" : "Entrar")}</button>
          <button type="button" className="chip" aria-pressed={mode === "signup"} onClick={() => setMode("signup")}>{t("Criar conta")}</button>
        </div>
        {process.env.NEXT_PUBLIC_GOOGLE_AUTH === "true" && <>
          <div className="social"><button type="button" className="btn btn-ghost" onClick={google}>{t("Continuar com Google")}</button></div>
          <div className="or"><span>{t("ou com email")}</span></div>
        </>}
        {mode === "signup" && <label className="field">{t("Nome")}<input type="text" autoComplete="name" value={f.nome} onChange={e => set({ nome: e.target.value })} /></label>}
        <label className="field">{t("Email")}<input type="email" autoComplete="email" value={f.email} onChange={e => set({ email: e.target.value })} /></label>
        <label className="field">{t("Palavra-passe")}<PasswordInput autoComplete={mode === "login" ? "current-password" : "new-password"} value={f.pass} onChange={e => set({ pass: e.target.value })} /></label>
        <p className="err">{t(err)}</p>
        {ok && <p className="okmsg">{t(ok)}</p>}
        <button type="submit" className="btn btn-sea" disabled={busy}>{t(busy ? "Um momento…" : embedded ? (mode === "login" ? "Entrar e publicar" : "Criar conta e publicar") : mode === "login" ? "Entrar" : "Criar conta")}</button>
        {mode === "login" && <button type="button" className="linkbtn" onClick={forgot}>{t("Esqueci-me da palavra-passe")}</button>}
        {onCancel && <button type="button" className="linkbtn" onClick={onCancel}>{t("Voltar ao anúncio")}</button>}
      </form>
    </div>
  );
}
