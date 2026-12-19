export * from "./catalog-data";
import { NEWF, TOWNS, CAT_BRANDS, ACC_BRANDS, BOARD, TAIL_D } from "./catalog-data";

export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const eur = n => Number(n || 0).toLocaleString("pt-PT") + " €";
export function frac(x){ let w = Math.floor(x + 1e-9), n = Math.round((x - w) * 16); if (n === 16) { w++; n = 0; } if (!n) return String(w); let d = 16; while (n % 2 === 0) { n /= 2; d /= 2; } return `${w} ${n}/${d}`; }
export const ft = i => `${Math.floor(i/12)}'${i%12}`;
export const dropPct = it => it.antes > it.preco ? (it.antes - it.preco) / it.antes : 0;
export const mats = it => it.materials || (it.material ? [it.material] : []);
export const medidas = it => `${ft(it.len)} x ${frac(it.wid)} x ${frac(it.thk)}`;
export const distOf = it => it.distrito || (TOWNS[it.zona] || [])[2];
export const nAds = n => `${n} ${n === 1 ? "anúncio" : "anúncios"}`;
export const usedFor = n => `Usado, ${n} ${n == 1 ? "ano" : "anos"}`;
export const tailSvg = t => `<svg viewBox="0 0 40 48" aria-hidden="true"><path d="${TAIL_D[t]}"/><path d="M20 2 V34" opacity=".35"/></svg>`;

export function brandsFor(cat, atipo){
  if (cat !== "acessorio") return CAT_BRANDS[cat] || [];
  return atipo && atipo !== "all" ? (ACC_BRANDS[atipo] || []) : [...new Set(Object.values(ACC_BRANDS).flat())];
}

export const PRICES = (() => { const a = []; for (let p = 20; p < 300; p += 10) a.push(p); for (let p = 300; p < 1000; p += 25) a.push(p); for (let p = 1000; p <= 1500; p += 50) a.push(p); return a; })();

export const RANGES = [
  ["len","Comprimento",48,132,1,v => ft(+v)],
  ["wid","Largura",17,25,0.125,v => frac(+v) + '"'],
  ["thk","Espessura",1.75,4,0.0625,v => frac(+v) + '"'],
  ["vol","Volume (L)",15,100,0.5,v => (+v).toLocaleString("pt-PT") + " L"]
];

/** Coordenadas [lon, lat] de um anúncio (localidade conhecida ou centro do distrito). */
export const DIST_CENTER = {"Aveiro":[-8.65,40.64],"Beja":[-7.86,38.01],"Braga":[-8.43,41.55],"Bragança":[-6.76,41.81],"Castelo Branco":[-7.49,39.82],"Coimbra":[-8.43,40.21],"Évora":[-7.91,38.57],"Faro":[-7.93,37.02],"Guarda":[-7.27,40.54],"Leiria":[-8.81,39.74],"Lisboa":[-9.14,38.72],"Portalegre":[-7.43,39.29],"Porto":[-8.61,41.15],"Santarém":[-8.68,39.24],"Setúbal":[-8.89,38.52],"Viana do Castelo":[-8.83,41.69],"Vila Real":[-7.74,41.3],"Viseu":[-7.91,40.66],"Açores":[-25.67,37.74],"Madeira":[-16.91,32.65]};
export function coordsOf(it){
  if (it.lon != null && it.lat != null) return [+it.lon, +it.lat];
  const t = TOWNS[it.zona]; if (t) return [t[0], t[1]];
  const d = DIST_CENTER[it.distrito]; return d || null;
}

/** Bairro + localidade, ex.: "Benfica, Lisboa". */
export const placeOf = it => it.bairro && it.bairro !== it.zona ? `${it.bairro}, ${it.zona}` : it.zona;

/** Converte uma linha da base de dados no formato usado pela interface. */
// Anúncios antigos guardaram "cozidas" (com z); mostramos e filtramos com a palavra certa
const OLD_FCOST = { "Cozidas (flatlock)": "Cosidas (flatlock)", "Coladas e cozidas (GBS)": "Coladas e cosidas (GBS)" };
export function fromRow(r){
  const a = r.attrs || {};
  return { ...a, ...(OLD_FCOST[a.fcost] ? { fcost: OLD_FCOST[a.fcost] } : {}), id: r.id, user_id: r.user_id, cat: r.cat, titulo: r.titulo, preco: Number(r.preco), antes: r.antes != null ? Number(r.antes) : undefined,
    marca: r.marca || "", modelo: r.modelo || "", estado: r.estado, anos: r.anos || 0, zona: r.zona, distrito: r.distrito, desc: r.descricao || "",
    vendedor: r.vendedor || "", photos: r.photos || [], status: r.status, created_at: r.created_at };
}

export function attrPairs(it){
  const lbl = {tipo:"Tipo", ftipo:"Tipo de fato", fthick:"Espessura", fsize:"Tamanho", fcapuz:"Capuz", ffecho:"Fecho", fcost:"Costuras", qconf:"Configuração", qsis:"Sistema", qmat:"Material", qsize:"Tamanho", atipo:"Tipo", detalhe:"Detalhe", lcomp:"Comprimento", lesp:"Espessura", lcons:"Construção", lfix:"Fixação", bfsize:"Tamanho"};
  const out = [["Marca", it.marca], ["Modelo", it.modelo]];
  if (it.tipo) out.push(["Tipo", it.tipo]);
  if (NEWF[it.cat]) NEWF[it.cat].forEach(k => out.push([NEWLBL_[k] || k, it[k]]));
  if (it.len) out.push(["Comprimento", ft(it.len)], ["Largura", frac(it.wid) + '"'], ["Espessura", frac(it.thk) + '"'], ["Tail", it.tail], ["Material", mats(it).join(" + ")]);
  if (it.vol) out.push(["Volume", `${String(it.vol).replace(".", ",")} L`]);
  ["ftipo","fthick","fsize","fcapuz","ffecho","fcost","qconf","qsis","qmat","qsize","atipo","lcomp","lesp","lcons","lfix","bfsize","detalhe"].forEach(k => { if (it[k]) out.push([it.cat === "prancha" && k === "qsis" ? "Sistema de quilhas" : it.cat === "prancha" && k === "qconf" ? "Configuração das quilhas" : lbl[k], it[k]]); });
  (it.specs || []).forEach(s => out.push(s));
  out.push(["Estado", it.estado === "Novo" ? "Novo" : usedFor(it.anos)]);
  const seen = new Set();
  return out.filter(([k, v]) => v !== undefined && v !== "" && v !== null && !seen.has(k + v) && seen.add(k + v));
}
import { NEWLBL as NEWLBL_ } from "./catalog-data";

/* ---------- ilustrações (quando não há foto) ---------- */
export function art(it){
  if (it.photos && it.photos[0]) { const u = esc((it.thumbs && it.thumbs[0]) || it.photos[0]); return `<img class="pblur" src="${u}" alt="" aria-hidden="true" loading="lazy"><img class="pfit" src="${u}" alt="" loading="lazy">`; }
  const c = esc(it.cor || "#F7F3E8"), r = esc(it.rail || "#1F7A8C");
  let g = "";
  if (it.cat === "prancha") {
    const d = BOARD[it.tipo] || BOARD.Shortboard;
    g = `<path d="${d}" fill="${c}" stroke="${r}" stroke-width="5"/><line x1="40" y1="60" x2="270" y2="60" stroke="${r}" stroke-width="1.5" opacity=".6"/>`;
  } else if (it.cat === "fato" && /^(Shorty|Top)/.test(it.ftipo || "")) {
    g = `<path d="M138 10 L162 10 L192 20 L202 40 L190 46 L184 38 L182 74 L184 92 L160 92 L150 80 L140 92 L116 92 L118 74 L116 38 L110 46 L98 40 L108 20 Z" fill="${c}"/><path d="M118 34 L182 34 L181 44 L119 44Z" fill="${r}"/>`;
  } else if (it.cat === "fato") {
    g = `<path d="M138 10 L162 10 L192 20 L214 60 L202 66 L184 38 L182 74 L186 114 L160 114 L150 80 L140 114 L114 114 L118 74 L116 38 L98 66 L86 60 L108 20 Z" fill="${c}"/><path d="M118 34 L182 34 L181 44 L119 44Z" fill="${r}"/>`;
  } else if (it.cat === "bodyboard") {
    g = `<path d="M40 28 H236 Q264 28 264 56 V64 Q264 92 236 92 H40 Q58 76 58 60 Q58 44 40 28Z" fill="${c}" stroke="${r}" stroke-width="5" stroke-linejoin="round"/><path d="M90 40 Q160 52 230 40 M90 80 Q160 68 230 80" fill="none" stroke="${r}" stroke-width="2" opacity=".45"/>`;
  } else if (it.cat === "sup") {
    g = `<path d="${BOARD.Longboard}" transform="translate(0 12)" fill="${c}" stroke="${r}" stroke-width="5"/><line x1="46" y1="16" x2="236" y2="16" stroke="${r}" stroke-width="5" stroke-linecap="round"/><path d="M236 8 Q270 8 276 16 Q270 24 236 24 Z" fill="${r}"/>`;
  } else if (it.cat === "foil") {
    g = `<path d="M50 30 C70 12 230 12 256 30 C230 44 70 44 50 30Z" fill="${c}" stroke="${r}" stroke-width="4"/><line x1="150" y1="42" x2="150" y2="94" stroke="${r}" stroke-width="6" stroke-linecap="round"/><line x1="110" y1="96" x2="220" y2="96" stroke="${r}" stroke-width="5" stroke-linecap="round"/><path d="M78 98 Q118 80 150 96 Q118 110 78 98Z" fill="${r}"/><path d="M204 96 Q220 88 236 96 Q220 102 204 96Z" fill="${r}"/>`;
  } else if (it.cat === "windsurf") {
    g = `<path d="M30 100 C60 90 240 90 270 100 C240 110 60 110 30 100Z" fill="${c}" stroke="${r}" stroke-width="4"/><path d="M150 10 Q222 40 228 88 L150 92Z" fill="${r}" opacity=".85"/><line x1="150" y1="8" x2="150" y2="98" stroke="${r}" stroke-width="4" stroke-linecap="round"/><line x1="152" y1="58" x2="216" y2="60" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
  } else if (it.cat === "kite") {
    g = `<path d="M60 42 Q150 -8 240 42 Q222 36 210 48 Q150 20 90 48 Q78 36 60 42Z" fill="${c}" stroke="${r}" stroke-width="4" stroke-linejoin="round"/><path d="M80 48 L140 100 M220 48 L160 100" stroke="${r}" stroke-width="1.5"/><path d="M110 100 H190 Q200 100 200 106 Q200 112 190 112 H110 Q100 112 100 106 Q100 100 110 100Z" fill="${r}"/>`;
  } else if (it.cat === "skim") {
    g = `<ellipse cx="150" cy="60" rx="120" ry="42" fill="${c}" stroke="${r}" stroke-width="5"/><path d="M60 60 H240" stroke="${r}" stroke-width="1.5" opacity=".4"/>`;
  } else if (it.cat === "skate") {
    g = `<path d="M34 46 Q26 46 30 36 L48 40 H252 L270 36 Q274 46 266 46Z" fill="${c}" stroke="${r}" stroke-width="4" stroke-linejoin="round"/><path d="M72 48 L84 62 L96 48 M204 48 L216 62 L228 48" fill="none" stroke="${r}" stroke-width="4" stroke-linejoin="round"/><circle cx="84" cy="74" r="13" fill="${r}"/><circle cx="216" cy="74" r="13" fill="${r}"/>`;
  } else if (it.cat === "quilhas") {
    const fin = x => `<path transform="translate(${x} 30) scale(1.4)" d="M0 50 C4 30 14 10 34 0 C30 18 30 36 36 50 Z" fill="${c}" opacity=".9"/>`;
    const n = {"Monoquilha (single)":[130],"Biquilha (twin)":[100,160],"Quadriquilha (quad)":[55,102,149,196]}[it.qconf] || [80,130,180];
    g = n.map(fin).join("");
  } else if (it.atipo === "Barbatanas (pés de pato)") {
    const fin = (dx, dy, o) => `<path transform="translate(${dx} ${dy})" d="M40 44 Q40 30 60 30 H104 L250 20 Q262 22 256 34 L218 74 Q212 80 198 78 L104 72 H60 Q40 72 40 58Z" fill="${c}" stroke="${r}" stroke-width="3" opacity="${o}"/>`;
    g = fin(10, 14, .55) + fin(-6, -8, 1);
  } else if (it.atipo === "Leashes") {
    g = `<rect x="30" y="48" width="40" height="26" rx="8" fill="${c}"/><path d="M70 61 q12 -28 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle cx="252" cy="61" r="9" fill="none" stroke="${r}" stroke-width="5"/>`;
  } else {
    g = `<path d="${BOARD.Shortboard}" fill="${c}"/><path d="M40 60 L270 60" stroke="${r}" stroke-width="3" stroke-dasharray="8 6"/><rect x="130" y="40" width="40" height="10" rx="4" fill="${r}"/>`;
  }
  return `<svg viewBox="0 0 300 120" aria-hidden="true">${g}</svg>`;
}
