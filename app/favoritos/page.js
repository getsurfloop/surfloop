"use client";
import { useEffect, useState } from "react";
import { useApp } from "@/components/Providers";
import Card from "@/components/Card";
import NeedLogin from "@/components/NeedLogin";
import { fromRow } from "@/lib/catalog";

export default function Page(){
  const { sb, user, ready, favs, t } = useApp();
  const [list, setList] = useState(null);
  useEffect(() => {
    if (!user) return;
    const ids = [...favs];
    if (!ids.length) return setList([]);
    sb.from("listings").select("*").in("id", ids).then(({ data }) => setList((data || []).map(fromRow)));
  }, [sb, user, favs]);
  if (ready && !user) return <NeedLogin title="Favoritos" text="Guarda anúncios com o coração para os veres aqui." next="/favoritos" />;
  return (
    <div className="page"><h2>{t("Favoritos")}</h2>
      <div className="grid">{list === null ? <p className="hint">{t("A carregar…")}</p> : list.length ? list.map(it => <Card key={it.id} it={it} />) : <div className="empty-state">{t("Ainda não tens favoritos. Toca no coração de um anúncio para o guardar.")}</div>}</div>
    </div>
  );
}
