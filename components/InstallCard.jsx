"use client";
import { useEffect, useState } from "react";
import { useApp } from "./Providers";

const SHARE = <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="Partilhar"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>;
const PLUS = <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>;

// "Pôr o Surfloop no ecrã do telemóvel": botão no Android, instruções no iPhone.
export default function InstallCard(){
  const { t } = useApp();
  const [env, setEnv] = useState(null);   // null = ainda não sabemos / não mostrar
  const [bip, setBip] = useState(null);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    if (standalone || localStorage.getItem("installDismissed")) return;
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const android = /Android/.test(ua);
    if (!ios && !android) return;
    setEnv(ios ? "ios" : "android");
    const upd = () => setBip(window.__bip || null);
    upd(); window.addEventListener("surfloop-bip", upd);
    return () => window.removeEventListener("surfloop-bip", upd);
  }, []);

  if (!env) return null;
  async function install(){
    if (bip) { bip.prompt(); const r = await bip.userChoice.catch(() => null); if (r?.outcome === "accepted") setEnv(null); window.__bip = null; setBip(null); }
    else setHelp(h => !h);
  }
  function dismiss(){ localStorage.setItem("installDismissed", "1"); setEnv(null); }

  return (
    <div className="installcard">
      <img src="/icons/icon-192.png" alt="" width="44" height="44" />
      <div className="grow">
        <strong>{t("Põe o Surfloop no teu telemóvel")}</strong>
        <span>{t("Fica com o ícone no ecrã, como uma app. É grátis e não ocupa espaço.")}</span>
        {(env === "ios" || help) && (
          env === "ios"
            ? <ol><li>{t("Toca em")} {SHARE} <b>{t("Partilhar")}</b> {t("(em baixo no Safari, ou em cima no Chrome)")}</li><li>{t("Escolhe")} {PLUS} <b>{t("Adicionar ao ecrã principal")}</b></li></ol>
            : <ol><li>{t("Toca no menu")} <b>⋮</b> {t("do browser")}</li><li>{t("Escolhe")} <b>{t("Instalar app")}</b> {t("ou")} <b>{t("Adicionar ao ecrã principal")}</b></li></ol>
        )}
      </div>
      <div className="acts">
        {env === "android" && <button type="button" className="btn btn-sea" onClick={install}>{t("Instalar")}</button>}
        <button type="button" className="icon-btn" onClick={dismiss} aria-label={t("Fechar")}>×</button>
      </div>
    </div>
  );
}
