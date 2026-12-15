"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/Providers";
import NeedLogin from "@/components/NeedLogin";
import { DEFAULT, describe, encodeS } from "@/lib/filters";

export default function Page(){
  const { sb, user, ready, t, loc } = useApp();
  const [list, setList] = useState(null);
  const load = () => sb.from("saved_searches").select("*").order("created_at", { ascending: false }).then(({ data }) => setList(data || []));
  useEffect(() => { if (user) load(); }, [user]); // eslint-disable-line react-hooks/exhaustive-deps
  if (ready && !user) return <NeedLogin title="Pesquisas guardadas" text="Guarda uma pesquisa para voltares a ela num toque." next="/pesquisas" />;
  async function del(id){ await sb.from("saved_searches").delete().eq("id", id); load(); }
  return (
    <div className="page"><h2>{t("Pesquisas guardadas")}</h2>
      <div className="list">
        {list === null ? <p className="hint">{t("A carregar…")}</p> : list.length ? list.map(s => (
          <div key={s.id} className="row-item">
            <Link className="plain grow" href={"/?s=" + encodeS({ ...DEFAULT, ...s.query })}><strong>{s.name || describe({ ...DEFAULT, ...s.query })}</strong><small>{t("Guardada a ")}{new Date(s.created_at).toLocaleDateString(loc)}</small></Link>
            <button className="icon-btn" aria-label={t("Apagar pesquisa")} onClick={() => del(s.id)}>×</button>
          </div>
        )) : <div className="empty-state">{t("Ainda não guardaste nenhuma pesquisa. Na página inicial, escolhe os filtros e toca em \"+ Guardar pesquisa\".")}</div>}
      </div>
    </div>
  );
}
