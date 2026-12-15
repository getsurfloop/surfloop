import * as C from "./catalog";
const { NEWF, NEWLBL, TOWNS } = C;

export const DEFAULT = {
  q: "", cat: "all", tipo: "all", zona: "all", marca: "all", estado: "all", min: null, max: null, sort: "recent", area: null,
  lenMin: "", lenMax: "", widMin: "", widMax: "", thkMin: "", thkMax: "", volMin: "", volMax: "", tail: [], mat: [],
  ftipo: "all", fthick: "all", fsize: "all", fcapuz: "all", ffecho: "all", fcost: "all",
  qconf: "all", qmat: "all", qsis: "all", atipo: "all", bfsize: "all", lcomp: "all", lesp: "all", lcons: "all", lfix: "all",
  ...Object.fromEntries(Object.values(NEWF).flat().map(k => [k, "all"]))
};

/** Campos do painel de filtros por categoria: [chave, rótulo, opções]. */
const OPT = { ftipo:C.FTIPOS, fcapuz:C.FCAPUZ, fthick:C.FTHICK, fsize:C.FSIZES, ffecho:C.FFECHO, fcost:C.FCOST, qconf:C.QCONF, qmat:C.QMAT, qsis:C.QSIS,
  atipo:C.ATIPOS, bfsize:C.BFSIZE, lcomp:C.LCOMP, lesp:C.LESP, lcons:C.LCONS, lfix:C.LFIX, bblen:C.BBLEN, bbcore:C.BBCORE, bbtail:C.BBTAIL,
  supt:C.SUPT, supuso:C.SUPUSO, suplen:C.SUPLEN, fmod:C.FMOD, fpeca:C.FPECA, farea:C.FAREA, wpeca:C.WPECA, wvela:C.WVELA, wvol:C.WVOL,
  kpeca:C.KPECA, ksize:C.KSIZE, skml:C.SKML, skmm:C.SKMM, skmu:C.SKMU, sktipo:C.SKTIPO, sklen:C.SKLEN };
export const OPTIONS = OPT;
const LBL = { ftipo:"Tipo de fato", fcapuz:"Capuz", fthick:"Espessura", fsize:"Tamanho", ffecho:"Fecho", fcost:"Costuras", qconf:"Configuração", qmat:"Material", qsis:"Sistema de encaixe",
  atipo:"Tipo de acessório", bfsize:"Tamanho", lcomp:"Comprimento", lesp:"Espessura", lcons:"Construção", lfix:"Fixação", ...NEWLBL };
export const LABEL = LBL;

export function selectFields(S){
  switch (S.cat) {
    case "fato": return ["ftipo","fcapuz","fthick","fsize","ffecho","fcost"];
    case "quilhas": return ["qconf","qmat","qsis"];
    case "acessorio": return ["atipo", ...(S.atipo === "Leashes" ? ["lcomp","lesp","lcons","lfix"] : []), ...(S.atipo === "Barbatanas (pés de pato)" ? ["bfsize"] : [])];
    default: return NEWF[S.cat] || [];
  }
}
export const CATKEYS = S => S.cat === "prancha" ? ["lenMin","lenMax","widMin","widMax","thkMin","thkMax","volMin","volMax","tail","mat"] : selectFields(S);
export const isActive = v => Array.isArray(v) ? v.length > 0 : v !== "" && v !== "all" && v != null;

function boardOk(it, S){
  const r = (v, a, b) => (a === "" || v >= +a) && (b === "" || v <= +b);
  const anyDim = S.lenMin || S.lenMax || S.widMin || S.widMax || S.thkMin || S.thkMax || S.volMin || S.volMax;
  if (!it.len) return !anyDim && !S.tail.length && !S.mat.length;
  return r(it.len, S.lenMin, S.lenMax) && r(it.wid, S.widMin, S.widMax) && r(it.thk, S.thkMin, S.thkMax) && (!(S.volMin || S.volMax) || (it.vol && r(it.vol, S.volMin, S.volMax))) &&
    (!S.tail.length || S.tail.includes(it.tail)) && (!S.mat.length || C.mats(it).some(m => S.mat.includes(m)));
}

/** Ponto dentro de um polígono ([[lon, lat], …]). */
export function inArea(pt, poly){
  let c = false; const [x, y] = pt;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}

export function applyFilters(list, S){
  const q = (S.q || "").trim().toLowerCase();
  const sel = selectFields(S);
  let l = list.filter(it =>
    (S.cat === "all" || it.cat === S.cat) &&
    (S.cat !== "prancha" || S.tipo === "all" || it.tipo === S.tipo) &&
    (S.zona === "all" || C.distOf(it) === S.zona) &&
    (!S.area || (() => { const c = C.coordsOf(it); return c && inArea(c, S.area); })()) &&
    (S.marca === "all" || it.marca === S.marca) &&
    (S.cat !== "prancha" || boardOk(it, S)) &&
    sel.every(k => S[k] === "all" || it[k] === S[k]) &&
    (S.estado === "all" || it.estado === S.estado) &&
    (S.max == null || it.preco <= S.max) &&
    (S.min == null || it.preco >= S.min) &&
    (!q || [it.titulo, it.marca, it.modelo, it.tipo, it.zona, it.bairro, it.tail, ...C.mats(it), it.desc, it.len ? C.medidas(it) : "",
      ...Object.keys(OPT).map(k => it[k]), ...(it.specs || []).map(s => s[1])].filter(Boolean).join(" ").toLowerCase().includes(q))
  );
  if (S.sort === "asc") l.sort((a, b) => a.preco - b.preco);
  else if (S.sort === "desc") l.sort((a, b) => b.preco - a.preco);
  else if (S.sort === "drop") l.sort((a, b) => C.dropPct(b) - C.dropPct(a));
  else l.sort((a, b) => (a.example - b.example) || String(b.created_at).localeCompare(String(a.created_at)));
  return l;
}

/** Texto curto que descreve uma pesquisa guardada. */
export function describe(S){
  const p = [];
  p.push(S.cat === "all" ? "Todo o material" : C.CATS[S.cat]);
  if (S.cat === "prancha" && S.tipo !== "all") p.push(S.tipo);
  if (S.q) p.push(`"${S.q}"`);
  if (S.marca !== "all") p.push(S.marca);
  if (S.zona !== "all") p.push(S.zona);
  if (S.area) p.push("Zona desenhada no mapa");
  if (S.estado !== "all") p.push(S.estado);
  if (S.min != null || S.max != null) p.push(`${S.min != null ? C.eur(S.min) : "0 €"} a ${S.max != null ? C.eur(S.max) : "sem limite"}`);
  const n = CATKEYS(S).filter(k => isActive(S[k])).length;
  if (n) p.push(`${n} ${n === 1 ? "filtro" : "filtros"}`);
  return p.join(" · ");
}

export const encodeS = S => { const o = {}; for (const k in S) if (JSON.stringify(S[k]) !== JSON.stringify(DEFAULT[k])) o[k] = S[k]; return encodeURIComponent(JSON.stringify(o)); };
export const decodeS = s => { try { return { ...DEFAULT, ...JSON.parse(decodeURIComponent(s)) }; } catch { return { ...DEFAULT }; } };
export { TOWNS };
