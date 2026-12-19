"use client";
import { use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/Providers";
import NeedLogin from "@/components/NeedLogin";
import { StarPicker } from "@/components/Stars";
import { art, eur, fromRow } from "@/lib/catalog";

export default function Page({ params }){
  const { id } = use(params);
  const { sb, user, ready, loadUnread, t, loc } = useApp();
  const [conv, setConv] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [editing, setEditing] = useState(null);
  const end = useRef(null);
  // Avaliação desta pessoa (1 a 5 estrelas)
  const [myReview, setMyReview] = useState(null);
  const [rateOpen, setRateOpen] = useState(false);
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const [rateMsg, setRateMsg] = useState("");
  const [rateBusy, setRateBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    let ch;
    (async () => {
      const { data: c } = await sb.from("conversations").select("*, listings(*)").eq("id", id).maybeSingle();
      if (!c) return setErr(t("Conversa não encontrada."));
      const otherId = c.buyer_id === user.id ? c.seller_id : c.buyer_id;
      const { data: p } = await sb.from("profiles").select("name").eq("id", otherId).maybeSingle();
      setConv({ ...c, otherId, other: p?.name || "Utilizador", listing: c.listings ? fromRow(c.listings) : null });
      sb.from("reviews").select("id,stars,comentario").eq("rater_id", user.id).eq("rated_id", otherId).maybeSingle().then(({ data }) => setMyReview(data || null));
      const { data: m } = await sb.from("messages").select("*").eq("conversation_id", id).order("created_at");
      setMsgs(m || []);
      await sb.from("messages").update({ read_at: new Date().toISOString() }).eq("conversation_id", id).neq("sender_id", user.id).is("read_at", null);
      loadUnread();
      ch = sb.channel("conv-" + id).on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${id}` }, async ({ new: n }) => {
        setMsgs(x => x.some(y => y.id === n.id) ? x : [...x, n]);
        if (n.sender_id !== user.id) { await sb.from("messages").update({ read_at: new Date().toISOString() }).eq("id", n.id); loadUnread(); }
      }).on("postgres_changes", { event: "UPDATE", schema: "public", table: "messages", filter: `conversation_id=eq.${id}` }, ({ new: n }) => {
        setMsgs(x => x.map(y => y.id === n.id ? { ...y, ...n } : y));
      }).subscribe();
    })();
    return () => { if (ch) sb.removeChannel(ch); };
  }, [sb, user, id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs]);

  const EDIT_MIN = 15;
  const canEdit = m => m.sender_id === user?.id && Date.now() - new Date(m.created_at).getTime() < EDIT_MIN * 60000;
  function startEdit(m){ setEditing(m.id); setText(m.body); setErr(""); }
  function cancelEdit(){ setEditing(null); setText(""); }

  async function send(e){
    e.preventDefault();
    const body = text.trim(); if (!body) return;
    if (editing) {
      const old = msgs.find(m => m.id === editing);
      setEditing(null); setText("");
      if (!old || old.body === body) return;
      const { data, error } = await sb.from("messages").update({ body }).eq("id", old.id).select().single();
      if (error || !data) { setErr(t("Já não é possível editar esta mensagem.")); return; }
      setMsgs(x => x.map(y => y.id === data.id ? data : y));
      return;
    }
    setText("");
    const { data, error } = await sb.from("messages").insert({ conversation_id: +id, body }).select().single();
    if (error) { setErr(t("Não foi possível enviar.")); setText(body); return; }
    setMsgs(x => x.some(y => y.id === data.id) ? x : [...x, data]);
  }

  const bothWrote = conv && msgs.some(m => m.sender_id === user?.id) && msgs.some(m => m.sender_id === conv.otherId);
  function openRate(){
    setRateOpen(o => !o); setRateMsg("");
    setStars(myReview?.stars || 0); setComment(myReview?.comentario || "");
  }
  async function saveRate(e){
    e.preventDefault();
    if (!stars) return setRateMsg(t("Escolhe de 1 a 5 estrelas."));
    setRateBusy(true); setRateMsg("");
    const row = { stars, comentario: comment.trim() || null };
    const q = myReview ? sb.from("reviews").update(row).eq("id", myReview.id) : sb.from("reviews").insert({ ...row, rated_id: conv.otherId });
    const { data, error } = await q.select("id,stars,comentario").single();
    setRateBusy(false);
    if (error || !data) return setRateMsg(t("Não foi possível guardar a avaliação. Tenta outra vez."));
    setMyReview(data); setRateOpen(false);
  }
  async function deleteRate(){
    if (!myReview || !window.confirm(t("Apagar a tua avaliação?"))) return;
    setRateBusy(true);
    const { error } = await sb.from("reviews").delete().eq("id", myReview.id);
    setRateBusy(false);
    if (error) return setRateMsg(t("Não foi possível apagar."));
    setMyReview(null); setRateOpen(false);
  }

  if (ready && !user) return <NeedLogin title="Chat" text="Entra para veres esta conversa." next={`/chat/${id}`} />;
  const it = conv?.listing;
  return (
    <div className="chatpage">
      <div className="chathead">
        <Link className="icon-btn" href="/chat" aria-label={t("Voltar")}>‹</Link>
        {it && <Link href={`/anuncio/${it.id}`} className="thumb" dangerouslySetInnerHTML={{ __html: art(it) }} />}
        <div className="grow">{conv ? <Link href={`/utilizador/${conv.otherId}`}><strong>{t(conv.other)}</strong></Link> : <strong>…</strong>}<small style={{ display: "block", color: "var(--muted)" }}>{it ? `${it.titulo} · ${eur(it.preco)}` : ""}</small></div>
        {conv && <button type="button" className="btn btn-ghost ratebtn" onClick={openRate} aria-expanded={rateOpen}>{myReview ? `★ ${myReview.stars}/5` : `☆ ${t("Avaliar")}`}</button>}
      </div>
      {rateOpen && conv && (bothWrote || myReview ? (
        <form className="ratebox" onSubmit={saveRate}>
          <strong>{myReview ? t("A tua avaliação de") : t("Avaliar")} {t(conv.other)}</strong>
          <StarPicker value={stars} onChange={setStars} />
          <label className="field" style={{ textTransform: "none", letterSpacing: 0 }}>{t("Comentário (opcional)")}
            <textarea rows={2} maxLength={500} value={comment} onChange={e => setComment(e.target.value)} placeholder={t("Ex.: Tudo como combinado, prancha igual às fotos.")} />
          </label>
          <span className="hint">{t("A avaliação é pública e aparece no perfil desta pessoa.")}</span>
          <div className="mine-actions">
            <button className="btn btn-sea" type="submit" disabled={rateBusy}>{t("Guardar")}</button>
            {myReview && <button className="btn btn-ghost" type="button" disabled={rateBusy} onClick={deleteRate}>{t("Apagar")}</button>}
            <button className="linkbtn" type="button" onClick={() => setRateOpen(false)}>{t("Cancelar")}</button>
          </div>
          {rateMsg && <p className="err">{rateMsg}</p>}
        </form>
      ) : <p className="note ratebox">{t("Podes avaliar esta pessoa depois de os dois trocarem mensagens.")}</p>)}
      <div className="thread">
        {msgs.length === 0 && conv && <p className="note">{t("Diz olá e pergunta o que precisares. Combinem a entrega e o pagamento diretamente.")}</p>}
        {msgs.map(m => <div key={m.id} className={"bubble" + (m.sender_id === user?.id ? " me" : "") + (editing === m.id ? " editing" : "")}>{m.body}<small>{new Date(m.created_at).toLocaleString(loc, { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" })}{m.edited_at ? ` · ${t("editada")}` : ""}{canEdit(m) && editing !== m.id && <button type="button" className="editmsg" onClick={() => startEdit(m)}>{t("Editar")}</button>}</small></div>)}
        <div ref={end} />
      </div>
      <p className="err">{err}</p>
      {editing && <div className="editbar"><span>{t("A editar a mensagem")}</span><button type="button" className="linkbtn" onClick={cancelEdit}>{t("Cancelar")}</button></div>}
      <form className="composer" onSubmit={send}><input value={text} onChange={e => setText(e.target.value)} placeholder={t("Escreve uma mensagem…")} maxLength={2000} aria-label={t("Mensagem")} /><button className="btn btn-sea" type="submit">{editing ? t("Guardar") : t("Enviar")}</button></form>
    </div>
  );
}
