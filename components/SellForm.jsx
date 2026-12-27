"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import * as C from "@/lib/catalog";
import { fromRow } from "@/lib/catalog";
import { useApp } from "./Providers";
import AuthForm from "./AuthForm";
import { shrink } from "@/lib/fotos";
import { saveDraft, loadDraft, clearDraft } from "@/lib/rascunho";

const { CATS, TIPOS, TAILS, MATS, FR16, TOWNS, DISTRITOS, NEWF, NEWLBL, tailSvg, brandsFor } = C;
const NA = "Não se aplica";
// Campos extra por categoria: [chave, rótulo, opções ou tipo de input]
const EXTRA = {
  fato: [["ftipo","Tipo de fato",C.FTIPOS],["fthick","Espessura",C.FTHICK],["fsize","Tamanho",C.FSIZES],["fcapuz","Capuz",C.FCAPUZ],["ffecho","Fecho",C.FFECHO],["fcost","Costuras",C.FCOST]],
  quilhas: [["qconf","Configuração",C.QCONF],["qsis","Sistema de encaixe",C.QSIS],["qmat","Material",C.QMAT],["qsize","Tamanho",["XS","S","M","L","XL","Único"]]],
  bodyboard: [["bblen","Comprimento",C.BBLEN],["bbcore","Núcleo",C.BBCORE],["bbtail","Tail",C.BBTAIL]],
  sup: [["supt","Tipo",C.SUPT],["supuso","Utilização",C.SUPUSO],["suplen","Comprimento",C.SUPLEN],["vol","Volume (litros)","number"]],
  windsurf: [["wpeca","Peça",C.WPECA],["wvela","Área da vela",[NA,...C.WVELA]],["wvol","Volume da prancha",[NA,...C.WVOL]]],
  kite: [["kpeca","Peça",C.KPECA],["ksize","Tamanho do kite",[NA,...C.KSIZE]]],
  skim: [["skml","Comprimento",C.SKML],["skmm","Material",C.SKMM],["skmu","Tipo",C.SKMU]],
  skate: [["sktipo","Tipo",C.SKTIPO],["sklen","Comprimento",C.SKLEN]],
  foil: [["fmod","Modalidade",C.FMOD],["fpeca","Peça",C.FPECA],["farea","Área da asa",C.FAREA]],
  acessorio: [["atipo","Tipo de acessório",C.ATIPOS],["detalhe","Detalhe (opcional)","text"]],
  leash: [["lcomp","Comprimento",C.LCOMP],["lesp","Espessura",C.LESP],["lcons","Construção",C.LCONS],["lfix","Fixação",C.LFIX]],
  barb: [["bfsize","Tamanho",C.BFSIZE]]
};
const r = (a, b, f) => { const o = []; for (let i = a; i <= b; i++) o.push([i, f(i)]); return o; };
const FRS = FR16.map((l, i) => [i / 16, l]);
const MAXPH = 8;

// Fotos guardadas em dois tamanhos: grande (página do anúncio) e pequena (listas e miniaturas), para o site carregar depressa.
const THUMB = 640;

const EMPTY = { cat: "prancha", titulo: "", marca: "", modelo: "", preco: "", estado: "Usado", anos: "", zona: "", distrito: "", bairro: "", descricao: "", vendedor: "",
  tipo: "Shortboard", materials: ["Fibra (PU)"], ft: 5, inch: 10, wi: 19, wf: 0.25, ti: 2, tf: 0.4375, tail: "Squash", vol: "", qsis: "", qconf: "", x: {} };

export default function SellForm(){
  const { sb, user, ready, name, requireLogin, t: T } = useApp();
  const router = useRouter();
  const editId = useSearchParams().get("edit");
  const [F, setF] = useState(EMPTY);
  const [GEO, setGEO] = useState(null);
  useEffect(() => { fetch("/freguesias.json").then(r => r.json()).then(setGEO).catch(() => setErr(T("Não consegui carregar a lista de concelhos. Recarrega a página."))); }, []);
  const [photos, setPhotos] = useState([]); // {url, thumb?, file?, rot}
  const [open, setOpen] = useState(!!editId); // o formulário só aparece depois das fotos (ou se a pessoa quiser seguir sem fotos)
  const [restored, setRestored] = useState(false);
  const [loaded, setLoaded] = useState(!!editId);
  const [auth, setAuth] = useState(false);
  const [over, setOver] = useState(false);
  const [reading, setReading] = useState(false);
  const published = useRef(false); // depois de publicar, o rascunho não volta a ser gravado
  const dirty = useRef(false); // a pessoa já escreveu alguma coisa
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = p => { dirty.current = true; setF(f => ({ ...f, ...p })); };
  const setX = (k, v) => { dirty.current = true; setF(f => ({ ...f, x: { ...f.x, [k]: v } })); };

  useEffect(() => { if (editId && ready && !user) requireLogin(`/anunciar?edit=${editId}`); }, [ready, user]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (name && !editId) setF(f => f.vendedor ? f : { ...f, vendedor: name }); }, [name]); // eslint-disable-line react-hooks/exhaustive-deps

  // Rascunho: recupera o que ficou a meio e vai guardando.
  useEffect(() => {
    if (editId) return;
    let off = false;
    loadDraft().then(d => {
      if (off) return;
      if (d) {
        dirty.current = true;
        setF(f => ({ ...EMPTY, ...d.F, vendedor: d.F.vendedor || f.vendedor }));
        setPhotos(d.photos.map(p => ({ url: URL.createObjectURL(p.file), file: p.file, rot: p.rot || 0 })));
        setOpen(true); setRestored(true);
      }
      setLoaded(true);
    });
    return () => { off = true; };
  }, [editId]);
  useEffect(() => {
    if (editId || !loaded || (!photos.length && !dirty.current)) return;
    const id = setTimeout(() => { if (!published.current) saveDraft({ F, photos: photos.map(p => ({ file: p.file, rot: p.rot })) }); }, 400);
    return () => clearTimeout(id);
  }, [F, photos, loaded, editId]);
  async function restart(){
    await clearDraft();
    dirty.current = false;
    setF({ ...EMPTY, vendedor: name || "" }); setPhotos([]); setOpen(false); setRestored(false); setErr("");
  }
  // Largar uma foto ao lado da caixa não pode abrir a foto e fechar o formulário.
  useEffect(() => {
    const stop = e => e.preventDefault();
    window.addEventListener("dragover", stop); window.addEventListener("drop", stop);
    return () => { window.removeEventListener("dragover", stop); window.removeEventListener("drop", stop); };
  }, []);

  useEffect(() => {
    if (!editId || !sb || !user) return;
    sb.from("listings").select("*").eq("id", editId).maybeSingle().then(({ data }) => {
      if (!data || data.user_id !== user.id) return setErr(T("Não encontrei este anúncio."));
      const it = fromRow(data), a = data.attrs || {};
      const n = {
        ...EMPTY, cat: it.cat, titulo: it.titulo, marca: it.marca, modelo: it.modelo, preco: String(it.preco), estado: it.estado, anos: String(it.anos || ""),
        zona: it.zona || "", distrito: it.distrito || "", bairro: it.bairro || "", descricao: it.desc, vendedor: it.vendedor, x: { ...a, ...(a.fcost ? { fcost: it.fcost } : {}) }
      };
      if (it.cat === "prancha") Object.assign(n, { tipo: a.tipo || "Shortboard", materials: a.materials || [], ft: Math.floor(a.len / 12), inch: a.len % 12,
        wi: Math.floor(a.wid), wf: a.wid - Math.floor(a.wid), ti: Math.floor(a.thk), tf: a.thk - Math.floor(a.thk), tail: a.tail || "Squash", vol: a.vol ? String(a.vol) : "", qsis: a.qsis || "", qconf: a.qconf || "" });
      if (a.vol && it.cat === "sup") n.x.vol = String(a.vol);
      setF(n); setPhotos((it.photos || []).map((url, i) => ({ url, thumb: (a.thumbs || [])[i] || null, rot: 0 })));
    });
  }, [editId, sb, user]);

  const brands = useMemo(() => [...new Set(brandsFor(F.cat, "all"))].sort((a, b) => a.localeCompare(b)), [F.cat]);
  const extra = F.cat === "acessorio" ? [...EXTRA.acessorio, ...(F.x.atipo === "Leashes" ? EXTRA.leash : []), ...(F.x.atipo === "Barbatanas (pés de pato)" ? EXTRA.barb : [])] : (EXTRA[F.cat] || []);

  async function addPhotos(files){
    const room = MAXPH - photos.length, list = [...files].filter(f => !f.type || f.type.startsWith("image/")).slice(0, room);
    if (!list.length) return;
    setErr(""); setReading(true); setOpen(true);
    let bad = false;
    for (const f of list) {
      try { const file = await shrink(f); setPhotos(p => p.length < MAXPH ? [...p, { url: URL.createObjectURL(file), file, rot: 0 }] : p); }
      catch { bad = true; }
    }
    setReading(false);
    if (bad) setErr(T("Não consegui ler uma das fotos. Experimenta em JPG ou PNG."));
  }
  const rotate = i => setPhotos(ps => ps.map((p, j) => j === i ? { ...p, rot: (p.rot + 90) % 360 } : p));
  const cover = i => setPhotos(ps => [ps[i], ...ps.filter((_, j) => j !== i)]);

  function geo(){
    if (!navigator.geolocation) return setErr(T("Não foi possível obter a tua localização."));
    navigator.geolocation.getCurrentPosition(p => {
      const { longitude: lo, latitude: la } = p.coords;
      let best = null, bd = Infinity;
      for (const [c, { f }] of Object.entries(GEO || {})) for (const [n, x, y] of f) { const d = (x - lo) ** 2 + (y - la) ** 2; if (d < bd) { bd = d; best = { zona: c, bairro: n }; } }
      if (best) set({ ...best, distrito: GEO[best.zona].d });
    }, () => setErr(T("Não foi possível obter a tua localização.")));
  }

  // Verifica os campos. Devolve a linha a guardar, ou null se faltar alguma coisa.
  function check(){
    const fail = m => { setErr(m); return null; };
    const titulo = F.titulo.trim(), preco = +F.preco;
    if (titulo.length < 3) return fail(T("Escreve um título para o anúncio."));
    if (!(preco > 0)) return fail(T("Indica o preço em euros."));
    const zona = F.zona, bairro = F.bairro, conc = GEO && GEO[zona];
    const fr = conc && conc.f.find(x => x[0] === bairro);
    if (!conc || !fr) return fail(T("Escolhe o concelho e a freguesia."));
    const distrito = conc.d;
    let attrs = {};
    if (F.cat === "prancha") {
      if (!F.materials.length) return fail(T("Escolhe pelo menos um material."));
      attrs = { tipo: F.tipo, len: +F.ft * 12 + +F.inch, wid: +F.wi + +F.wf, thk: +F.ti + +F.tf, tail: F.tail, materials: F.materials, ...(F.vol ? { vol: +F.vol } : {}), ...(F.qsis ? { qsis: F.qsis } : {}), ...(F.qconf ? { qconf: F.qconf } : {}) };
    } else {
      extra.forEach(([k, , o]) => {
        let v = F.x[k] ?? (Array.isArray(o) ? o[0] : "");
        if (v === NA || v === "") return;
        attrs[k] = k === "vol" ? +v : v;
      });
    }
    attrs.bairro = bairro; attrs.lon = fr[1]; attrs.lat = fr[2];
    return { cat: F.cat, titulo, preco, marca: F.marca.trim() || null, modelo: F.modelo.trim() || null, estado: F.estado, anos: F.estado === "Novo" ? 0 : (+F.anos || 0),
      zona, distrito, descricao: F.descricao.trim() || null, vendedor: F.vendedor.trim() || null, attrs };
  }

  async function submit(e){
    e.preventDefault(); setErr("");
    if (!check()) return;
    if (!sb) return setErr(T("O site ainda não está ligado à base de dados."));
    setBusy(true);
    const u = user || (await sb.auth.getUser()).data.user;
    if (u) return publish(u);
    // Sem conta: só agora, com o anúncio pronto, é que a pedimos.
    setBusy(false); setAuth(true);
  }

  async function publish(u){
    const row = check(); setAuth(false);
    if (!row) return setBusy(false);
    const { attrs } = row;
    setBusy(true);
    try {
      const stamp = Date.now();
      const up = async (blob, path) => {
        const { error } = await sb.storage.from("photos").upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
        if (error) throw new Error(T("Falhou o envio de uma foto: ") + error.message);
        return sb.storage.from("photos").getPublicUrl(path).data.publicUrl;
      };
      // Envia as fotos todas ao mesmo tempo. Fotos antigas sem versão pequena ganham uma agora.
      const done = await Promise.all(photos.map(async (p, i) => {
        const base = `${u.id}/${stamp}-${i}`;
        if (!p.file && !p.rot) {
          if (p.thumb) return [p.url, p.thumb];
          try { const src = await fetch(p.url).then(r => { if (!r.ok) throw 0; return r.blob(); }); return [p.url, await up(await shrink(src, THUMB, 0.75), `${base}-s.jpg`)]; }
          catch { return [p.url, null]; }
        }
        const src = p.file || await fetch(p.url).then(r => { if (!r.ok) throw new Error(T("Não consegui ler esta foto.")); return r.blob(); });
        const [big, small] = await Promise.all([p.rot ? shrink(src, 1600, 0.85, p.rot) : src, shrink(src, THUMB, 0.75, p.rot)]);
        return Promise.all([up(big, `${base}.jpg`), up(small, `${base}-s.jpg`)]);
      }));
      const urls = done.map(d => d[0]);
      if (done.some(d => d[1])) attrs.thumbs = done.map(d => d[1] || d[0]);
      row.photos = urls;
      row.vendedor ||= u.user_metadata?.name || (u.email || "").split("@")[0];
      const q = editId ? sb.from("listings").update(row).eq("id", editId).select("id").single() : sb.from("listings").insert(row).select("id").single();
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      if (!editId) { published.current = true; await clearDraft(); }
      router.push(`/anuncio/${data.id}?${editId ? "guardado" : "publicado"}=1`); router.refresh();
    } catch (ex) { setErr(ex.message || T("Algo correu mal. Tenta outra vez.")); setBusy(false); }
  }

  if (!loaded || (editId && !user)) return <div className="formpage"><p className="hint">{T("A abrir…")}</p></div>;
  const photoBox = (
    <div className="field full">{T(photos.length ? "Fotos (até 8, a primeira é a capa)" : "Fotos")}
      <div className={"dropbox" + (over ? " over" : "")} onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false); }} onDrop={e => { e.preventDefault(); setOver(false); addPhotos(e.dataTransfer.files); }}>
        {photos.length > 0 && <div className="photos-pick">
          {photos.map((p, i) => <div key={p.url} className="ph">
            <img src={p.url} alt="" style={{ transform: `rotate(${p.rot}deg)` }} />
            <button type="button" className="rm" aria-label={T("Tirar foto")} title={T("Tirar foto")} onClick={() => setPhotos(photos.filter((_, j) => j !== i))}>×</button>
            <button type="button" className="rt" aria-label={T("Rodar foto")} title={T("Rodar foto")} onClick={() => rotate(i)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.5-5.8M20 3v5h-5"/></svg></button>
            {i === 0 ? <span className="cv">{T("Capa")}</span> : <button type="button" className="cv" onClick={() => cover(i)}>{T("Pôr como capa")}</button>}
          </div>)}
        </div>}
        {photos.length < MAXPH && <label className={"add" + (photos.length ? " more" : "")}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V5M7 10l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>
          <strong>{T(reading ? "A preparar as fotos…" : photos.length ? "Juntar mais fotos" : "Escolhe as fotos ou arrasta-as para aqui")}</strong>
          {!photos.length && <span className="hint">{T("Até 8 fotos. A primeira é a capa, e podes trocá-la.")}</span>}
          <input type="file" accept="image/*" multiple className="sr" disabled={reading} onChange={e => { addPhotos([...e.target.files]); e.target.value = ""; }} />
        </label>}
      </div>
    </div>
  );
  return (
    <div className="formpage">
      <form onSubmit={submit} noValidate>
        <h2 className="dlg" style={{ padding: 0 }}><span style={{ fontFamily: "var(--display)", fontStretch: "62%", fontWeight: 900, textTransform: "uppercase", fontSize: "2.4rem" }}>{T(editId ? "Editar anúncio" : "Novo anúncio")}</span></h2>
        {restored && <p className="note">{T("Recuperámos o anúncio que tinhas começado.")} <button type="button" className="linkbtn" onClick={restart}>{T("Começar de novo")}</button></p>}
        {photoBox}
        {!open && <button type="button" className="linkbtn" onClick={() => setOpen(true)}>{T("Continuar sem fotos")}</button>}
        {open && <><div className="grid2">
          <label className="field full">{T("O que vendes?")}<select value={F.cat} onChange={e => set({ cat: e.target.value, x: {} })}>{Object.entries(CATS).map(([v, l]) => <option key={v} value={v} translate="no">{T(l)}</option>)}</select></label>
          <label className="field full">{T("Título")}<input type="text" value={F.titulo} maxLength={120} onChange={e => set({ titulo: e.target.value })} placeholder={T("Ex.: Shortboard Pyzel Ghost 5'10")} /></label>
          <label className="field">{T("Marca")}<input type="text" value={F.marca} onChange={e => set({ marca: e.target.value })} placeholder={T("Ex.: Pyzel")} list="brandList" autoComplete="off" /><datalist id="brandList">{brands.map(b => <option key={b} value={b} />)}</datalist></label>
          <label className="field">{T("Modelo")}<input type="text" value={F.modelo} onChange={e => set({ modelo: e.target.value })} placeholder={T("Ex.: Ghost")} /></label>

          {F.cat === "prancha" && <>
            <label className="field">{T("Tipo")}<select value={F.tipo} onChange={e => set({ tipo: e.target.value })}>{TIPOS.map(t => <option key={t}>{t}</option>)}</select></label>
            <label className="field">{T("Volume (litros)")}<input type="number" step="0.1" min="0" value={F.vol} onChange={e => set({ vol: e.target.value })} placeholder="28.5" /></label>
            <fieldset className="field full matset"><legend>{T("Material, podes escolher vários")}</legend><div className="chips" role="group">{MATS.map(m => <button key={m} type="button" className="chip" aria-pressed={F.materials.includes(m)} onClick={() => set({ materials: F.materials.includes(m) ? F.materials.filter(x => x !== m) : [...F.materials, m] })}>{F.materials.includes(m) ? "✓ " : ""}{T(m)}</button>)}</div></fieldset>
            <div className="field">{T("Comprimento")}<div className="pair"><select value={F.ft} onChange={e => set({ ft: +e.target.value })}>{r(4, 11, i => i + "'").map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select><select value={F.inch} onChange={e => set({ inch: +e.target.value })}>{r(0, 11, i => i + '"').map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div></div>
            <div className="field">{T("Largura")}<div className="pair"><select value={F.wi} onChange={e => set({ wi: +e.target.value })}>{r(16, 25, i => i + '"').map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select><select value={F.wf} onChange={e => set({ wf: +e.target.value })}>{FRS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div></div>
            <div className="field">{T("Espessura")}<div className="pair"><select value={F.ti} onChange={e => set({ ti: +e.target.value })}>{r(1, 4, i => i + '"').map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select><select value={F.tf} onChange={e => set({ tf: +e.target.value })}>{FRS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div></div>
            <fieldset className="field full matset"><legend>Tail</legend><div className="tails">{TAILS.map(t => <label key={t} className="tail"><input type="radio" className="sr" name="tail" checked={F.tail === t} onChange={() => set({ tail: t })} /><span style={{display:"contents"}} dangerouslySetInnerHTML={{ __html: tailSvg(t) }} />{t}</label>)}</div></fieldset>
            {[["qsis", "Sistema de quilhas", C.BOARD_QSIS], ["qconf", "Configuração das quilhas", C.BOARD_QCONF]].map(([k, l, opts]) =>
              <fieldset key={k} className="field full matset"><legend>{T(l)}</legend><div className="chips" role="group">{opts.map(o => <button key={o} type="button" className="chip" aria-pressed={F[k] === o} onClick={() => set({ [k]: F[k] === o ? "" : o })}>{F[k] === o ? "✓ " : ""}{T(o)}</button>)}</div></fieldset>)}
          </>}

          {extra.map(([k, l, o]) => Array.isArray(o)
            ? <label key={k} className="field">{T(l)}<select value={F.x[k] ?? o[0]} onChange={e => setX(k, e.target.value)}>{o.map(v => <option key={v} value={v}>{T(v)}</option>)}</select></label>
            : <label key={k} className="field">{T(l)}<input type={o} step="any" value={F.x[k] ?? ""} onChange={e => setX(k, e.target.value)} /></label>)}

          <label className="field">{T("Preço (€)")}<input type="number" min="1" step="1" value={F.preco} onChange={e => set({ preco: e.target.value })} placeholder="350" /></label>
          <label className="field">{T("Estado")}<select value={F.estado} onChange={e => set({ estado: e.target.value })}><option value="Usado">{T("Usado")}</option><option value="Novo">{T("Novo")}</option></select></label>
          {F.estado === "Usado" && <label className="field">{T("Anos de uso")}<input type="number" min="0" max="40" value={F.anos} onChange={e => set({ anos: e.target.value })} placeholder="2" /></label>}
          <label className="field">{T("Distrito")}
            <select value={F.distrito} onChange={e => set({ distrito: e.target.value, zona: "", bairro: "" })} disabled={!GEO}>
              <option value="">{GEO ? T("Escolhe o distrito") : T("A carregar…")}</option>
              {C.DISTRITOS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <button type="button" className="linkbtn" onClick={geo} disabled={!GEO} style={{ textAlign: "left" }}>{T("Usar a minha localização")}</button>
          </label>
          <label className="field">{T("Concelho")}
            <select value={F.zona} onChange={e => set({ zona: e.target.value, bairro: "" })} disabled={!GEO || !F.distrito}>
              <option value="">{F.distrito ? T("Escolhe o concelho") : T("Escolhe primeiro o distrito")}</option>
              {GEO && F.distrito && Object.keys(GEO).filter(c => GEO[c].d === F.distrito).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label className="field">{T("Freguesia")}
            <select value={F.bairro} onChange={e => set({ bairro: e.target.value })} disabled={!GEO || !GEO[F.zona]}>
              <option value="">{F.zona ? T("Escolhe a freguesia") : T("Escolhe primeiro o concelho")}</option>
              {GEO && GEO[F.zona] && GEO[F.zona].f.map(([n]) => <option key={n} value={n}>{n}</option>)}
            </select>
            <span className="hint">{T("No mapa aparece só a freguesia, nunca a morada.")}</span>
          </label>
          <label className="field full">{T("Descrição")}<textarea rows={4} maxLength={4000} value={F.descricao} onChange={e => set({ descricao: e.target.value })} placeholder={T("Estado, reparações, porque vendes…")} /></label>
          <label className="field full">{T("O teu nome")}<input type="text" value={F.vendedor} onChange={e => set({ vendedor: e.target.value })} placeholder={T("Nome que aparece no anúncio")} /></label>
        </div>
        <p className="err">{err}</p>
        <div className="actions"><button type="button" className="btn btn-ghost" onClick={() => router.back()}>{T("Cancelar")}</button><button type="submit" className="btn btn-sea" disabled={busy || reading || !GEO}>{T(busy ? "A publicar…" : editId ? "Guardar alterações" : "Publicar anúncio")}</button></div></>}
      </form>
      {auth && <div className="dlg-wrap" onMouseDown={e => { if (e.target === e.currentTarget) setAuth(false); }}>
        <div className="sheet authsheet" role="dialog" aria-modal="true" aria-label={T("Último passo")}>
          <AuthForm embedded nome={F.vendedor} next="/anunciar" onDone={u => { setBusy(true); publish(u); }} onCancel={() => setAuth(false)} />
        </div>
      </div>}
    </div>
  );
}
