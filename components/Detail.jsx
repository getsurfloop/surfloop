"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { art, attrPairs, placeOf } from "@/lib/catalog";
import { Price, FavButton } from "./Card";
import { useApp } from "./Providers";
import { RatingLine } from "./Stars";

export default function Detail({ it, rating }){
  const { sb, user, requireLogin, t, usedFor } = useApp();
  const router = useRouter();
  const params = useSearchParams();
  const [pic, setPic] = useState(0);
  const [big, setBig] = useState(false);
  const photos = it.photos || [];
  const go = d => setPic(p => (p + d + photos.length) % photos.length);
  // Deslizar com o dedo para mudar de foto
  const sw = useRef(null);
  const swipe = {
    onTouchStart: e => { const t = e.touches[0]; sw.current = { x: t.clientX, y: t.clientY }; },
    onTouchEnd: e => {
      const s0 = sw.current; sw.current = null; if (!s0 || photos.length < 2) return;
      const t = e.changedTouches[0], dx = t.clientX - s0.x, dy = t.clientY - s0.y;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) { e.preventDefault(); go(dx < 0 ? 1 : -1); }
    }
  };
  useEffect(() => {
    if (!big) return;
    const k = e => { if (e.key === "Escape") setBig(false); if (e.key === "ArrowRight") setPic(p => (p + 1) % photos.length); if (e.key === "ArrowLeft") setPic(p => (p - 1 + photos.length) % photos.length); };
    document.addEventListener("keydown", k); document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [big, photos.length]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [price, setPrice] = useState(String(it.preco));
  const mine = user && it.user_id === user.id;

  async function message(){
    if (it.example) return setErr(t("Este é um anúncio de exemplo. Os anúncios reais têm chat com o vendedor."));
    if (!requireLogin(`/anuncio/${it.id}`)) return;
    setBusy(true); setErr("");
    let { data: conv } = await sb.from("conversations").select("id").eq("listing_id", it.id).eq("buyer_id", user.id).maybeSingle();
    if (!conv) {
      const r = await sb.from("conversations").insert({ listing_id: it.id, seller_id: it.user_id }).select("id").single();
      if (r.error) { setBusy(false); return setErr(t("Não foi possível abrir a conversa. Tenta outra vez.")); }
      conv = r.data;
    }
    router.push(`/chat/${conv.id}`);
  }
  async function share(){
    const url = window.location.origin + window.location.pathname, text = `${it.titulo} no Surfloop`;
    if (navigator.share) { try { await navigator.share({ title: text, url }); } catch {} }
    else window.open(`https://wa.me/?text=${encodeURIComponent(text + " " + url)}`, "_blank");
  }
  async function update(patch){
    setBusy(true); setErr("");
    const { error } = await sb.from("listings").update(patch).eq("id", it.id);
    setBusy(false);
    if (error) return setErr(t("Não foi possível guardar. ") + error.message);
    router.refresh();
  }
  async function remove(){
    if (!window.confirm(t("Apagar este anúncio? Não dá para desfazer."))) return;
    setBusy(true);
    const paths = photos.map(u => u.split("/photos/")[1]).filter(Boolean);
    if (paths.length) await sb.storage.from("photos").remove(paths);
    const { error } = await sb.from("listings").delete().eq("id", it.id);
    if (error) { setBusy(false); return setErr(t("Não foi possível apagar.")); }
    router.push("/menu"); router.refresh();
  }

  return (
    <div className="detail">
      <Link className="back" href="/">{t("‹ Voltar aos anúncios")}</Link>
      {mine && params.get("publicado") && it.status === "ativo" && (
        <div className="published" role="status">
          <strong>{t("O teu anúncio está publicado!")}</strong>
          <span>{t("Já está visível para toda a gente, sem esperar por aprovação. Encontras sempre os teus anúncios no Menu.")}</span>
          <div className="mine-actions">
            <button type="button" className="btn btn-sea" onClick={share}>{t("Partilhar")}</button>
            <Link className="btn btn-ghost" href="/#browse">{t("Ver na lista de anúncios")}</Link>
            <Link className="btn btn-ghost" href="/menu">{t("Os meus anúncios")}</Link>
          </div>
        </div>
      )}
      {mine && params.get("guardado") && <div className="published" role="status"><strong>{t("Alterações guardadas.")}</strong></div>}
      <div className="top">
        <div><h1>{it.titulo}</h1><span className="price"><Price it={it} /></span>{it.status === "vendido" && <span className="tag" style={{ position: "static", marginLeft: 10 }}>{t("Vendido")}</span>}</div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="icon-btn" onClick={share} aria-label={t("Partilhar")}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg></button>
          <FavButton it={it} className="fav detail-fav" />
        </div>
      </div>
      <div className="gallery">
        <div className={"main" + (photos.length ? "" : " noimg")} {...swipe}>{photos.length ? <button type="button" className="zoom" onClick={() => setBig(true)} aria-label={t("Ver foto em grande")}><img className="pblur" src={photos[pic]} alt="" aria-hidden="true" /><img className="pfit" src={photos[pic]} alt={it.titulo} /></button> : <span style={{display:"contents"}} dangerouslySetInnerHTML={{ __html: art(it) }} />}
          {photos.length > 1 && <>
            <button type="button" className="gnav prev" onClick={() => go(-1)} aria-label="‹">‹</button>
            <button type="button" className="gnav next" onClick={() => go(1)} aria-label="›">›</button>
            <span className="gdots" aria-hidden="true">{photos.map((_, i) => <i key={i} className={i === pic ? "on" : ""} />)}</span>
          </>}
        </div>
        {photos.length > 1 && <div className="thumbs">{photos.map((p, i) => <button key={p} type="button" aria-pressed={i === pic} onClick={() => setPic(i)}><img src={(it.thumbs && it.thumbs[i]) || p} alt="" loading="lazy" /></button>)}</div>}
      </div>
      {big && photos.length > 0 && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setBig(false)} {...swipe}>
          <img src={photos[pic]} alt={it.titulo} onClick={e => e.stopPropagation()} />
          <button type="button" className="lb-close" onClick={() => setBig(false)} aria-label={t("Fechar")}>✕</button>
          {photos.length > 1 && <>
            <button type="button" className="lb-nav prev" onClick={e => { e.stopPropagation(); setPic((pic - 1 + photos.length) % photos.length); }} aria-label="‹">‹</button>
            <button type="button" className="lb-nav next" onClick={e => { e.stopPropagation(); setPic((pic + 1) % photos.length); }} aria-label="›">›</button>
            <span className="lb-count">{pic + 1} / {photos.length}</span>
          </>}
        </div>
      )}
      {it.example && <p className="note">{t("Este é um anúncio de exemplo, para mostrar como o Surfloop funciona.")}</p>}
      {it.desc && <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{it.desc}</p>}
      <dl className="specs">{attrPairs(it).map(([k, v]) => <div key={k + v}><dt>{t(k)}</dt><dd>{v === it.marca || v === it.modelo ? v : String(v).startsWith("Usado, ") ? usedFor(it.anos) : String(v).split(" + ").map(t).join(" + ")}</dd></div>)}</dl>
      {!mine && (
        <div className="seller">
          <div className="avatar">{(it.vendedor || "?")[0].toUpperCase()}</div>
          <div className="seller-info">
            {it.example ? <strong>{it.vendedor || t("Vendedor")}</strong> : <Link className="seller-name" href={`/utilizador/${it.user_id}`}>{it.vendedor || t("Vendedor")}</Link>}
            {!it.example && <RatingLine rating={rating} />}
            <span className="hint">{t("Vende em")} {placeOf(it)}{it.distrito && it.distrito !== it.zona ? `, ${it.distrito}` : ""}</span>
          </div>
          <button className="btn btn-sea" style={{ marginLeft: "auto" }} onClick={message} disabled={busy}>{t("Enviar mensagem")}</button>
        </div>
      )}
      {mine && (
        <div className="profile" style={{ flexDirection: "column", alignItems: "stretch" }}>
          <strong>{t("O teu anúncio")} · {t(it.status === "ativo" ? "À venda" : "Vendido")}</strong>
          <div className="mine-actions" style={{ alignItems: "end" }}>
            <label className="field" style={{ textTransform: "none", letterSpacing: 0 }}>{t("Preço (€)")}<input type="number" min="1" value={price} onChange={e => setPrice(e.target.value)} style={{ width: 120 }} /></label>
            <button className="btn btn-sea" disabled={busy || !(+price > 0) || +price === it.preco} onClick={() => update({ preco: +price })}>{t("Mudar preço")}</button>
            <Link className="btn btn-ghost" href={`/anunciar?edit=${it.id}`}>{t("Editar")}</Link>
            {it.status === "ativo" ? <button className="btn btn-ghost" disabled={busy} onClick={() => update({ status: "vendido" })}>{t("Marcar como vendido")}</button>
              : <button className="btn btn-ghost" disabled={busy} onClick={() => update({ status: "ativo" })}>{t("Voltar a pôr à venda")}</button>}
            <button className="btn btn-ghost" disabled={busy} onClick={remove}>{t("Apagar")}</button>
          </div>
          <span className="hint">{t("Se baixares o preço, o anúncio mostra \"Baixou x%\" e aparece primeiro em \"Baixaram mais primeiro\".")}</span>
        </div>
      )}
      <p className="err">{err}</p>
      <p className="hint">{t("Dica de segurança: vê o material ao vivo antes de pagar e desconfia de quem pede pagamentos adiantados por transferência.")}</p>
    </div>
  );
}
