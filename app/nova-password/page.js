"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/Providers";

export default function Page(){
  const { sb } = useApp();
  const router = useRouter();
  const [pass, setPass] = useState(""), [err, setErr] = useState("");
  async function save(e){
    e.preventDefault();
    if (pass.length < 6) return setErr("A palavra-passe tem de ter pelo menos 6 caracteres.");
    const { error } = await sb.auth.updateUser({ password: pass });
    if (error) return setErr(error.message);
    router.push("/menu");
  }
  return (
    <div className="authbox"><form className="dlg" style={{ padding: 0 }} onSubmit={save}>
      <h2>Nova palavra-passe</h2>
      <label className="field">Palavra-passe nova<input type="password" autoComplete="new-password" value={pass} onChange={e => setPass(e.target.value)} /></label>
      <p className="err">{err}</p>
      <button className="btn btn-sea" type="submit">Guardar</button>
    </form></div>
  );
}
