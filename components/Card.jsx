"use client";
import Link from "next/link";
import { CAT1, NEWF, art, dropPct, eur, medidas, placeOf } from "@/lib/catalog";
import { useApp } from "./Providers";

export const HEART = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>;
export const PIN = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>;

export function Price({ it }){
  return <>{eur(it.preco)}{it.antes > it.preco && <> <s className="was">{eur(it.antes)}</s></>}</>;
}
export function Art({ it }){
  return <span style={{display:"contents"}} dangerouslySetInnerHTML={{ __html: art(it) }} />;
}
export function FavButton({ it, className = "fav" }){
  const { favs, toggleFav, t } = useApp();
  if (it.example) return null;
  return <button type="button" className={className} aria-pressed={favs.has(it.id)} aria-label={t("Guardar nos favoritos")} onClick={e => { e.preventDefault(); toggleFav(it.id); }}>{HEART}</button>;
}

export default function Card({ it, onHover }){
  const { t, usedFor } = useApp();
  const d = dropPct(it);
  const sub = NEWF[it.cat] ? NEWF[it.cat].map(k => t(it[k])).filter(Boolean).join(", ") : "";
  return (
    <article className="card" onMouseEnter={() => onHover?.(it.id)} onMouseLeave={() => onHover?.(null)}>
      <Link className="open" href={`/anuncio/${it.id}`}>
        <div className="art"><Art it={it} /><span className={"tag" + (it.example ? " ex" : "")}>{it.example ? t("Exemplo") : t(CAT1[it.cat])}</span>{d > 0 && <span className="drop">{t("Baixou")} {Math.round(d * 100)}%</span>}</div>
        <div className="body">
          <span className="price"><Price it={it} /></span>
          <span className="title">{it.titulo}</span>
          {sub && <span className="dims sub">{sub}</span>}
          {it.len ? <span className="dims">{medidas(it)}{it.vol ? ` · ${String(it.vol).replace(".", ",")} L` : ""}</span> : null}
          <span className="meta"><span className="loc">{PIN}{placeOf(it)}</span><span>{it.estado === "Novo" ? t("Novo") : usedFor(it.anos)}</span></span>
        </div>
      </Link>
      <FavButton it={it} />
    </article>
  );
}
