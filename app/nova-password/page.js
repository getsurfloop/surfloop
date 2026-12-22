"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/Providers";
import PasswordInput from "@/components/PasswordInput";

export default function Page(){
  const { sb, t } = useApp();
  const router = useRouter();
  const [pass, setPass] = useState(""), [err, setErr] = useState("");
  async function save(e){
    e.preventDefault();
    if (pass.length < 6) return setErr("A palavra-passe tem de ter pelo menos 6 caracteres.");
    const { error } = await sb.auth.updateUser({ password: pass });
    if (error) return setErr(error.message);
    const next = new URLSearchParams(location.search).get("next");
    router.push(next === "/anunciar" ? next : "/menu");
  }
  return (
    <div className="authbox"><form className="dlg" style={{ padding: 0 }} onSubmit={save}>
      <h2>{t("Nova palavra-passe")}</h2>
      <label className="field">{t("Palavra-passe nova")}<PasswordInput autoComplete="new-password" value={pass} onChange={e => setPass(e.target.value)} /></label>
      <p className="err">{t(err)}</p>
      <button className="btn btn-sea" type="submit">{t("Guardar")}</button>
    </form></div>
  );
}
