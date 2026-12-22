"use client";
import { useEffect, useMemo, useState } from "react";
import { MATS, TAILS, RANGES, DISTRITOS, PT_BRANDS, PRICES, brandsFor, eur, tailSvg } from "@/lib/catalog";
import { useApp } from "./Providers";
import { DEFAULT, OPTIONS, LABEL, selectFields } from "@/lib/filters";

function Range({ def, S, set }){
  const { t } = useApp();
  const [k, nm, mn, mx, st, f] = def;
  const name = t(nm);
  const lo = S[k + "Min"] === "" ? mn : +S[k + "Min"], hi = S[k + "Max"] === "" ? mx : +S[k + "Max"];
  const upd = (a, b) => set({ [k + "Min"]: a <= mn ? "" : String(a), [k + "Max"]: b >= mx ? "" : String(b) });
  return (
    <div className="rng">
      <span className="rng-name">{name}</span>
      <div className="rng-top"><span>{f(mn)}</span><strong>{lo <= mn && hi >= mx ? t("Qualquer") : `${f(lo)} ${t("a")} ${hi >= mx ? f(mx) + "+" : f(hi)}`}</strong><span>{f(mx)}+</span></div>
      <div className="rng-track">
        <div className="rng-fill" style={{ left: ((lo - mn) / (mx - mn) * 100) + "%", width: ((hi - lo) / (mx - mn) * 100) + "%" }} />
        <input type="range" className="lo" min={mn} max={mx} step={st} value={lo} style={{ zIndex: lo >= mx - st * 2 ? 5 : 3 }} aria-label={name + " " + t("mínimo")} onChange={e => upd(Math.min(+e.target.value, hi), hi)} />
        <input type="range" className="hi" min={mn} max={mx} step={st} value={hi} style={{ zIndex: 4 }} aria-label={name + " " + t("máximo")} onChange={e => upd(lo, Math.max(+e.target.value, lo))} />
      </div>
    </div>
  );
}

export default function FilterSheet({ S, setS, listings, count, onClose }){
  const { t, nAds } = useApp();
  const [L, setL] = useState(S);
  const set = p => setL(s => ({ ...s, ...p }));
  const toggle = (k, v) => set({ [k]: L[k].includes(v) ? L[k].filter(x => x !== v) : [...L[k], v] });
  const n = count(L);
  const brands = useMemo(() => {
    const cnt = {};
    listings.filter(it => (L.cat === "all" || it.cat === L.cat)).forEach(it => { if (it.marca) cnt[it.marca] = (cnt[it.marca] || 0) + 1; });
    const b = [...new Set([...brandsFor(L.cat, L.atipo), ...Object.keys(cnt)])].sort((x, y) => x.localeCompare(y));
    return { cnt, pt: b.filter(m => PT_BRANDS.has(m)), other: b.filter(m => !PT_BRANDS.has(m)) };
  }, [listings, L.cat, L.atipo]);
  const opt = m => <option key={m} value={m}>{m}{brands.cnt[m] ? ` (${brands.cnt[m]})` : ""}</option>;
  const num = v => v === "" ? null : +v;
  // Limpa tudo menos o que se escolhe fora deste painel
  const clear = () => setL(s => ({ ...DEFAULT, q: s.q, cat: s.cat, tipo: s.tipo, sort: s.sort, area: s.area }));

  useEffect(() => {
    const esc = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  return (
    <div className="dlg-wrap" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="fTitle">
        <div className="sheet-head"><button type="button" className="icon-btn" onClick={onClose} aria-label={t("Cancelar")}>‹</button><h2 id="fTitle">{t("Filtros")}</h2><button type="button" className="linkbtn clearall" onClick={clear}>{t("Limpar filtros")}</button></div>
        <div className="sheet-body">
          <div className="commonf">
            <label className="field wide sortm"><span>{t("Ordenar")}</span><select value={L.sort} onChange={e => set({ sort: e.target.value })}><option value="recent">{t("Mais recentes")}</option><option value="asc">{t("Preço mais baixo")}</option><option value="desc">{t("Preço mais alto")}</option><option value="drop">{t("Baixaram mais primeiro")}</option></select></label>
            <label className="field"><span>{t("Distrito")}</span><select value={L.zona} onChange={e => set({ zona: e.target.value })}><option value="all">{t("Todo o país")}</option>{DISTRITOS.map(d => <option key={d}>{d}</option>)}</select></label>
            <label className="field"><span>{t("Marca")}</span><select value={L.marca} onChange={e => set({ marca: e.target.value })}>
              <option value="all">{t("Todas as marcas")}</option>
              {brands.pt.length > 0 && <optgroup label={t("Marcas portuguesas")}>{brands.pt.map(opt)}</optgroup>}
              {brands.other.length > 0 && <optgroup label={t(brands.pt.length ? "Outras marcas" : "Marcas")}>{brands.other.map(opt)}</optgroup>}
            </select></label>
            <label className="field wide"><span>{t("Estado")}</span><select value={L.estado} onChange={e => set({ estado: e.target.value })}><option value="all">{t("Novo e usado")}</option><option value="Novo">{t("Novo")}</option><option value="Usado">{t("Usado")}</option></select></label>
            <label className="field"><span>{t("Mínimo")}</span><select value={L.min ?? ""} onChange={e => { const v = num(e.target.value); set({ min: v, ...(v != null && L.max != null && v > L.max ? { max: null } : {}) }); }}><option value="">0 €</option>{PRICES.map(p => <option key={p} value={p}>{eur(p)}</option>)}</select></label>
            <label className="field"><span>{t("Máximo")}</span><select value={L.max ?? ""} onChange={e => { const v = num(e.target.value); set({ max: v, ...(v != null && L.min != null && L.min > v ? { min: null } : {}) }); }}>{PRICES.map(p => <option key={p} value={p}>{eur(p)}</option>)}<option value="">{t("Sem limite")}</option></select></label>
          </div>
          {L.cat === "prancha" && (
            <div className="boardf">
              <div className="ranges">{RANGES.map(r => <Range key={r[0]} def={r} S={L} set={set} />)}</div>
              <div className="field"><span>{t("Tail, podes escolher vários")}</span><div className="tails" role="group" aria-label="Tail">
                {TAILS.map(t => <button key={t} type="button" className="tail" aria-pressed={L.tail.includes(t)} onClick={() => toggle("tail", t)}><span style={{display:"contents"}} dangerouslySetInnerHTML={{ __html: tailSvg(t) }} />{t}</button>)}
              </div></div>
              <div className="field"><span>{t("Material, podes escolher vários")}</span><div className="chips" role="group" aria-label="Material">
                {MATS.map(m => <button key={m} type="button" className="chip" aria-pressed={L.mat.includes(m)} onClick={() => toggle("mat", m)}>{t(m)}</button>)}
              </div></div>
            </div>
          )}
          {L.cat !== "prancha" && selectFields(L).length > 0 && (
            <div className="boardf">
              {selectFields(L).map(k => (
                <label key={k} className="field"><span>{t(LABEL[k])}</span>
                  <select value={L[k]} onChange={e => set({ [k]: e.target.value, ...(k === "atipo" ? { lcomp: "all", lesp: "all", lcons: "all", lfix: "all", bfsize: "all", marca: "all" } : {}) })}>
                    <option value="all">{t("Todos")}</option>{OPTIONS[k].map(o => <option key={o} value={o}>{t(o)}</option>)}
                  </select>
                </label>
              ))}
            </div>
          )}
        </div>
        <div className="sheet-foot"><button type="button" className="btn btn-ghost" onClick={onClose}>{t("Cancelar")}</button><button type="button" className="btn btn-sea" onClick={() => { setS(L); onClose(); }}>{t("Ver")} {nAds(n)}</button></div>
      </div>
    </div>
  );
}
