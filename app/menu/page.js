"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/Providers";
import NeedLogin from "@/components/NeedLogin";
import { clearDraft } from "@/lib/rascunho";
import { eur, fromRow } from "@/lib/catalog";

export default function Page(){
  const { sb, user, ready, name, setProfile, t } = useApp();
  const router = useRouter();
  const [mine, setMine] = useState(null);
  const [nm, setNm] = useState("");
  const [msg, setMsg] = useState("");
  useEffect(() => { setNm(name || ""); }, [name]);
  useEffect(() => {
    if (!user) return;
    sb.from("listings").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).then(({ data }) => setMine((data || []).map(fromRow)));
  }, [sb, user]);
  if (ready && !user) return <NeedLogin title="Menu" text="Entra para veres os teus anúncios e o teu perfil." next="/menu" />;
  async function saveName(){
    const { data, error } = await sb.from("profiles").update({ name: nm.trim() }).eq("id", user.id).select().single();
    if (!error) { setProfile(data); setMsg(t("Nome guardado.")); setTimeout(() => setMsg(""), 2000); }
  }
  async function logout(){
    await sb.auth.signOut({ scope: "local" }); // sai só neste dispositivo
    await clearDraft(); router.push("/"); router.refresh();
  }
  return (
    <div className="page"><h2>{t("Menu")}</h2>
      <div className="profile">
        <div className="avatar">{(name || "?")[0].toUpperCase()}</div>
        <div className="grow"><strong>{name}</strong><br /><span className="hint">{user?.email}</span></div>
        <div className="acts"><button className="btn btn-ghost" onClick={logout}>{t("Sair")}</button></div>
      </div>
      <div className="profile" style={{ alignItems: "end" }}>
        <label className="field grow" style={{ textTransform: "none", letterSpacing: 0 }}>{t("Nome público")}<input type="text" value={nm} onChange={e => setNm(e.target.value)} /></label>
        <button className="btn btn-sea" onClick={saveName} disabled={!nm.trim()}>{t("Guardar")}</button>{msg && <span className="okmsg">{msg}</span>}
      </div>
      <h3>{t("Os meus anúncios")}</h3>
      <div className="list">
        <Link className="row-item" href="/anunciar"><strong className="grow">{t("+ Publicar um anúncio")}</strong></Link>
        {mine === null ? <p className="hint">{t("A carregar…")}</p> : mine.map(it => (
          <Link key={it.id} className="row-item" href={`/anuncio/${it.id}`}>
            <span className="grow"><strong>{it.titulo}</strong><small>{eur(it.preco)} · {t(it.status === "vendido" ? "Vendido" : "À venda")} · {it.zona}</small></span>
            <span aria-hidden="true">›</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
