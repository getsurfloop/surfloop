"use client";
import { useState } from "react";
import { MATS, TAILS, RANGES, tailSvg } from "@/lib/catalog";
import { useApp } from "./Providers";
import { OPTIONS, LABEL, selectFields } from "@/lib/filters";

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

export default function FilterSheet({ S, setS, count, onClose }){
  const { t, nAds } = useApp();
  const [L, setL] = useState(S);
  const set = p => setL(s => ({ ...s, ...p }));
  const toggle = (k, v) => set({ [k]: L[k].includes(v) ? L[k].filter(x => x !== v) : [...L[k], v] });
  const n = count(L);
  return (
    <div className="dlg-wrap" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="fTitle">
        <div className="sheet-head"><button type="button" className="icon-btn" onClick={onClose} aria-label={t("Cancelar")}>‹</button><h2 id="fTitle">{t("Filtros")}</h2></div>
        <div className="sheet-body">
          {L.cat === "prancha" && (
            <div className="boardf">
              <div className="ranges">{RANGES.map(r => <Range key={r[0]} def={r} S={L} set={set} />)}</div>
              <div className="field"><span>{t("Tail, podes escolher vários")}</span><div className="tails" role="group" aria-label="Tail">
                {TAILS.map(t => <button key={t} type="button" className="tail" aria-pressed={L.tail.includes(t)} onClick={() => toggle("tail", t)}><span style={{display:"contents"}} dangerouslySetInnerHTML={{ __html: tailSvg(t) }} />{t}</button>)}
              </div></div>
              <div className="field"><span>{t("Material, podes escolher vários")}</span><div className="chips" role="group" aria-label="Material">
                {MATS.map(m => <button key={m} type="button" className="chip" aria-pressed={L.mat.includes(m)} onClick={() => toggle("mat", m)}>{t(m)}</button>)}
              </div></div>
              <button className="linkbtn" type="button" onClick={() => set({ lenMin: "", lenMax: "", widMin: "", widMax: "", thkMin: "", thkMax: "", volMin: "", volMax: "", tail: [], mat: [] })}>{t("Limpar medidas")}</button>
            </div>
          )}
          {L.cat !== "prancha" && (
            <div className="boardf">
              {selectFields(L).map(k => (
                <label key={k} className="field"><span>{t(LABEL[k])}</span>
                  <select value={L[k]} onChange={e => set({ [k]: e.target.value, ...(k === "atipo" ? { lcomp: "all", lesp: "all", lcons: "all", lfix: "all", bfsize: "all", marca: "all" } : {}) })}>
                    <option value="all">{t("Todos")}</option>{OPTIONS[k].map(o => <option key={o} value={o}>{t(o)}</option>)}
                  </select>
                </label>
              ))}
              <button className="linkbtn" type="button" onClick={() => set(Object.fromEntries(selectFields(L).map(k => [k, "all"])))}>{t("Limpar")}</button>
            </div>
          )}
        </div>
        <div className="sheet-foot"><button type="button" className="btn btn-ghost" onClick={onClose}>{t("Cancelar")}</button><button type="button" className="btn btn-sea" onClick={() => { setS(L); onClose(); }}>{t("Ver")} {nAds(n)}</button></div>
      </div>
    </div>
  );
}
