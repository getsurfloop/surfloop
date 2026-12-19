"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import * as C from "@/lib/catalog";
import { fromRow } from "@/lib/catalog";
import { useApp } from "./Providers";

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
function shrink(file, max = 1600, quality = 0.82){
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height)), cv = document.createElement("canvas");
      cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      cv.toBlob(b => b ? res(b) : rej(new Error("foto")), "image/jpeg", quality);
    };
    img.onerror = () => rej(new Error("Não consegui ler esta foto."));
    img.src = url;
  });
}

const EMPTY = { cat: "prancha", titulo: "", marca: "", modelo: "", preco: "", estado: "Usado", anos: "", zona: "", distrito: "", bairro: "", descricao: "", vendedor: "",
  tipo: "Shortboard", materials: ["Fibra (PU)"], ft: 5, inch: 10, wi: 19, wf: 0.25, ti: 2, tf: 0.4375, tail: "Squash", vol: "", qsis: "", qconf: "", x: {} };

export default function SellForm(){
  const { sb, user, ready, name, requireLogin, t: T } = useApp();
  const router = useRouter();
  const editId = useSearchParams().get("edit");
  const [F, setF] = useState(EMPTY);
  const [GEO, setGEO] = useState(null);
  useEffect(() => { fetch("/freguesias.json").then(r => r.json()).then(setGEO).catch(() => setErr(T("Não consegui carregar a lista de concelhos. Recarrega a página."))); }, []);
  const [photos, setPhotos] = useState([]); // {url, thumb?, file?}
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = p => setF(f => ({ ...f, ...p }));
  const setX = (k, v) => setF(f => ({ ...f, x: { ...f.x, [k]: v } }));

  useEffect(() => { if (ready && !user) requireLogin("/anunciar" + (editId ? `?edit=${editId}` : "")); }, [ready, user]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (name && !F.vendedor && !editId) set({ vendedor: name }); }, [name]); // eslint-disable-line react-hooks/exhaustive-deps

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
      setF(n); setPhotos((it.photos || []).map((url, i) => ({ url, thumb: (a.thumbs || [])[i] || null })));
    });
  }, [editId, sb, user]);

  const brands = useMemo(() => [...new Set(brandsFor(F.cat, "all"))].sort((a, b) => a.localeCompare(b)), [F.cat]);
  const extra = F.cat === "acessorio" ? [...EXTRA.acessorio, ...(F.x.atipo === "Leashes" ? EXTRA.leash : []), ...(F.x.atipo === "Barbatanas (pés de pato)" ? EXTRA.barb : [])] : (EXTRA[F.cat] || []);

  function addPhotos(files){
    const add = [...files].filter(f => f.type.startsWith("image/")).slice(0, MAXPH - photos.length).map(file => ({ url: URL.createObjectURL(file), file }));
    setPhotos(p => [...p, ...add]);
  }
  function geo(){
    if (!navigator.geolocation) return setErr(T("Não foi possível obter a tua localização."));
    navigator.geolocation.getCurrentPosition(p => {
      const { longitude: lo, latitude: la } = p.coords;
      let best = null, bd = Infinity;
      for (const [c, { f }] of Object.entries(GEO || {})) for (const [n, x, y] of f) { const d = (x - lo) ** 2 + (y - la) ** 2; if (d < bd) { bd = d; best = { zona: c, bairro: n }; } }
      if (best) set({ ...best, distrito: GEO[best.zona].d });
    }, () => setErr(T("Não foi possível obter a tua localização.")));
  }

  async function submit(e){
    e.preventDefault(); setErr("");
    const titulo = F.titulo.trim(), preco = +F.preco;
    if (titulo.length < 3) return setErr(T("Escreve um título para o anúncio."));
    if (!(preco > 0)) return setErr(T("Indica o preço em euros."));
    const zona = F.zona, bairro = F.bairro, conc = GEO && GEO[zona];
    const fr = conc && conc.f.find(x => x[0] === bairro);
    if (!conc || !fr) return setErr(T("Escolhe o concelho e a freguesia."));
    const distrito = conc.d;
    let attrs = {};
    if (F.cat === "prancha") {
      if (!F.materials.length) return setErr(T("Escolhe pelo menos um material."));
      attrs = { tipo: F.tipo, len: +F.ft * 12 + +F.inch, wid: +F.wi + +F.wf, thk: +F.ti + +F.tf, tail: F.tail, materials: F.materials, ...(F.vol ? { vol: +F.vol } : {}), ...(F.qsis ? { qsis: F.qsis } : {}), ...(F.qconf ? { qconf: F.qconf } : {}) };
    } else {
      extra.forEach(([k, , o]) => {
        let v = F.x[k] ?? (Array.isArray(o) ? o[0] : "");
        if (v === NA || v === "") return;
        attrs[k] = k === "vol" ? +v : v;
      });
    }
    attrs.bairro = bairro; attrs.lon = fr[1]; attrs.lat = fr[2];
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
        const base = `${user.id}/${stamp}-${i}`;
        if (!p.file) {
          if (p.thumb) return [p.url, p.thumb];
          try { const src = await fetch(p.url).then(r => { if (!r.ok) throw 0; return r.blob(); }); return [p.url, await up(await shrink(src, THUMB, 0.75), `${base}-s.jpg`)]; }
          catch { return [p.url, null]; }
        }
        const [big, small] = await Promise.all([shrink(p.file), shrink(p.file, THUMB, 0.75)]);
        return Promise.all([up(big, `${base}.jpg`), up(small, `${base}-s.jpg`)]);
      }));
      const urls = done.map(d => d[0]);
      if (done.some(d => d[1])) attrs.thumbs = done.map(d => d[1] || d[0]);
      const row = { cat: F.cat, titulo, preco, marca: F.marca.trim() || null, modelo: F.modelo.trim() || null, estado: F.estado, anos: F.estado === "Novo" ? 0 : (+F.anos || 0),
        zona, distrito, descricao: F.descricao.trim() || null, vendedor: F.vendedor.trim() || name, attrs, photos: urls };
      const q = editId ? sb.from("listings").update(row).eq("id", editId).select("id").single() : sb.from("listings").insert(row).select("id").single();
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      router.push(`/anuncio/${data.id}`); router.refresh();
    } catch (ex) { setErr(ex.message || T("Algo correu mal. Tenta outra vez.")); setBusy(false); }
  }

  if (!user) return <div className="formpage"><p className="hint">{T("A abrir…")}</p></div>;
  return (
    <div className="formpage">
      <form onSubmit={submit} noValidate>
        <h2 className="dlg" style={{ padding: 0 }}><span style={{ fontFamily: "var(--display)", fontStretch: "62%", fontWeight: 900, textTransform: "uppercase", fontSize: "2.4rem" }}>{T(editId ? "Editar anúncio" : "Novo anúncio")}</span></h2>
        <div className="grid2">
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
          <div className="field full">{T("Fotos (até 8, a primeira é a capa)")}
            <div className="photos-pick">
              {photos.map((p, i) => <div key={p.url} className="ph"><img src={p.url} alt="" /><button type="button" aria-label={T("Tirar foto")} onClick={() => setPhotos(photos.filter((_, j) => j !== i))}>×</button></div>)}
              {photos.length < MAXPH && <label className="add">+<input type="file" accept="image/*" multiple hidden onChange={e => { addPhotos(e.target.files); e.target.value = ""; }} /></label>}
            </div>
          </div>
          <label className="field full">{T("O teu nome")}<input type="text" value={F.vendedor} onChange={e => set({ vendedor: e.target.value })} placeholder={T("Nome que aparece no anúncio")} /></label>
        </div>
        <p className="err">{err}</p>
        <div className="actions"><button type="button" className="btn btn-ghost" onClick={() => router.back()}>{T("Cancelar")}</button><button type="submit" className="btn btn-sea" disabled={busy}>{T(busy ? "A publicar…" : editId ? "Guardar alterações" : "Publicar anúncio")}</button></div>
      </form>
    </div>
  );
}
