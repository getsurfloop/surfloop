"use client";
import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CATS, TIPOS, DISTRITOS, PT_BRANDS, PRICES, brandsFor, eur } from "@/lib/catalog";
import { DEFAULT, applyFilters, CATKEYS, isActive, describe, decodeS } from "@/lib/filters";
import Card from "./Card";
import Hero from "./Hero";
import FilterSheet from "./FilterSheet";
import { useApp } from "./Providers";

const MapView = dynamic(() => import("./MapView"), { ssr: false, loading: () => <aside className="mapwrap" /> });

export default function Explore({ listings }){
  const params = useSearchParams();
  const router = useRouter();
  const { sb, requireLogin, t, nAds } = useApp();
  const [S, setS] = useState(() => params.get("s") ? decodeS(params.get("s")) : { ...DEFAULT });
  const [view, setView] = useState("lista");
  const [hot, setHot] = useState(null);
  const [sheet, setSheet] = useState(false);
  const [saved, setSaved] = useState("");
  const set = patch => setS(s => ({ ...s, ...patch }));

  useEffect(() => { const s = params.get("s"); if (s) setS(decodeS(s)); }, [params]);

  const list = useMemo(() => applyFilters(listings, S), [listings, S]);
  const nf = CATKEYS(S).filter(k => isActive(S[k])).length;

  const brandInfo = useMemo(() => {
    const cnt = {};
    listings.filter(it => (S.cat === "all" || it.cat === S.cat)).forEach(it => { if (it.marca) cnt[it.marca] = (cnt[it.marca] || 0) + 1; });
    const b = [...new Set([...brandsFor(S.cat, S.atipo), ...Object.keys(cnt)])].sort((x, y) => x.localeCompare(y));
    return { cnt, pt: b.filter(m => PT_BRANDS.has(m)), other: b.filter(m => !PT_BRANDS.has(m)) };
  }, [listings, S.cat, S.atipo]);
  const opt = m => <option key={m} value={m}>{m}{brandInfo.cnt[m] ? ` (${brandInfo.cnt[m]})` : ""}</option>;

  async function saveSearch(){
    if (!requireLogin("/?s=" + encodeURIComponent(JSON.stringify(S)))) return;
    const { error } = await sb.from("saved_searches").insert({ name: describe(S), query: S });
    setSaved(t(error ? "Não foi possível guardar." : "Pesquisa guardada."));
    setTimeout(() => setSaved(""), 2500);
  }

  return (
    <div className="view">
      <Hero />
      <section className="browse wrap" id="browse">
        <div className="chips" id="cats" translate="no" role="group" aria-label={t("Categoria")}>
          {[["all", "Todo o material"], ...Object.entries(CATS)].map(([v, l]) =>
            <button key={v} type="button" className="chip cat" aria-pressed={S.cat === v} onClick={() => set({ cat: v, tipo: "all", marca: "all" })}>{t(l)}</button>)}
        </div>
        {S.cat === "prancha" && (
          <div className="chips sub" role="group" aria-label={t("Tipo de prancha")} style={{ marginBottom: 16 }}>
            {[["all", "Todos os tipos"], ...TIPOS.map(t => [t, t])].map(([v, l]) => <button key={v} type="button" className="chip" aria-pressed={S.tipo === v} onClick={() => set({ tipo: v })}>{t(l)}</button>)}
          </div>
        )}
        <div className="panel">
          <label className="field search"><span>{t("Pesquisar")}</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input type="search" value={S.q} onChange={e => set({ q: e.target.value })} placeholder={t("Pesquisar por prancha, fato, marca…")} /></label>
          <label className="field"><span>{t("Distrito")}</span><select value={S.zona} onChange={e => set({ zona: e.target.value })}><option value="all">{t("Todo o país")}</option>{DISTRITOS.map(d => <option key={d}>{d}</option>)}</select></label>
          <label className="field"><span>{t("Marca")}</span><select value={S.marca} onChange={e => set({ marca: e.target.value })}>
            <option value="all">{t("Todas as marcas")}</option>
            {brandInfo.pt.length > 0 && <optgroup label={t("Marcas portuguesas")}>{brandInfo.pt.map(opt)}</optgroup>}
            {brandInfo.other.length > 0 && <optgroup label={t(brandInfo.pt.length ? "Outras marcas" : "Marcas")}>{brandInfo.other.map(opt)}</optgroup>}
          </select></label>
          <label className="field"><span>{t("Estado")}</span><select value={S.estado} onChange={e => set({ estado: e.target.value })}><option value="all">{t("Novo e usado")}</option><option value="Novo">{t("Novo")}</option><option value="Usado">{t("Usado")}</option></select></label>
          <div className="r2">
            <label className="field small"><span>{t("Mínimo")}</span><select value={S.min ?? ""} onChange={e => { const v = e.target.value === "" ? null : +e.target.value; set({ min: v, ...(v != null && S.max != null && v > S.max ? { max: null } : {}) }); }}><option value="">0 €</option>{PRICES.map(p => <option key={p} value={p}>{eur(p)}</option>)}</select></label>
            <label className="field small"><span>{t("Máximo")}</span><select value={S.max ?? ""} onChange={e => { const v = e.target.value === "" ? null : +e.target.value; set({ max: v, ...(v != null && S.min != null && S.min > v ? { min: null } : {}) }); }}>{PRICES.map(p => <option key={p} value={p}>{eur(p)}</option>)}<option value="">{t("Sem limite")}</option></select></label>
            {S.cat !== "all" && <button className="btn btn-ghost" id="openFilters" type="button" onClick={() => setSheet(true)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg><span>{t("Filtros")}</span>{nf > 0 && <span> ({nf})</span>}</button>}
            <span className="grow"></span>
            <label className="field sortf"><span>{t("Ordenar")}</span><select value={S.sort} onChange={e => set({ sort: e.target.value })}><option value="recent">{t("Mais recentes")}</option><option value="asc">{t("Preço mais baixo")}</option><option value="desc">{t("Preço mais alto")}</option><option value="drop">{t("Baixaram mais primeiro")}</option></select></label>
          </div>
        </div>
        <div className="resbar">
          <p id="count"><b>{list.length}</b>{nAds(list.length).replace(/^\d+ /, "")}</p>
          {S.area && <button className="chip" type="button" aria-pressed="true" onClick={() => set({ area: null })}>{t("Zona desenhada")} ✕</button>}
          <button className="linkbtn" type="button" onClick={saveSearch}>{saved || t("+ Guardar pesquisa")}</button>
          <div className="tabs" role="group" aria-label={t("Vista")}>
            <button className="chip" type="button" aria-pressed={view === "lista"} onClick={() => setView("lista")}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg><span>{t("Lista")}</span></button>
            <button className="chip" type="button" aria-pressed={view === "mapa"} onClick={() => setView("mapa")}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg><span>{t("Mapa")}</span></button>
          </div>
        </div>
        <main id="main" data-view={view}>
          {view === "mapa" && <MapView list={list} hot={hot} area={S.area} onArea={a => set({ area: a })} onBack={() => setView("lista")} showClear={S.zona !== "all"} onClearZona={() => set({ zona: "all" })} />}
          <section className="grid" aria-live="polite">
            {list.length ? list.map(it => <Card key={it.id} it={it} onHover={setHot} />) :
              <div className="empty-state">{t("Nenhum anúncio com estes filtros. Sobe o preço máximo ou escolhe outra zona.")} <br /><br /><Link className="btn btn-sea" href="/anunciar">{t("Publicar um anúncio")}</Link></div>}
          </section>
        </main>
      </section>
      {view === "lista" && <button type="button" className="btn btn-sea mapfab" onClick={() => setView("mapa")}><svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg><span>{t("Mapa")}</span></button>}
      {sheet && <FilterSheet S={S} setS={setS} count={l => applyFilters(listings, l).length} onClose={() => setSheet(false)} />}
    </div>
  );
}
