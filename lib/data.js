import { supabaseServer } from "./supabase/server";
import { fromRow } from "./catalog";
import { EXAMPLES, showExamples } from "./examples";

export const LISTING_COLS = "id,user_id,cat,titulo,preco,antes,marca,modelo,estado,anos,zona,distrito,descricao,vendedor,attrs,photos,status,created_at";

export async function getListings(){
  const sb = await supabaseServer();
  let real = [];
  if (sb) {
    const { data, error } = await sb.from("listings").select(LISTING_COLS).eq("status", "ativo").order("created_at", { ascending: false }).limit(2000);
    if (error) console.error("listings:", error.message);
    real = (data || []).map(fromRow);
  }
  return showExamples(real.length) ? [...real, ...EXAMPLES] : real;
}

export async function getListing(id){
  if (String(id).startsWith("ex-")) return EXAMPLES.find(e => e.id === id) || null;
  if (!/^\d+$/.test(String(id))) return null;
  const sb = await supabaseServer(); if (!sb) return null;
  const { data } = await sb.from("listings").select(LISTING_COLS).eq("id", id).maybeSingle();
  return data ? fromRow(data) : null;
}

// Avaliações: média e número de avaliações de um utilizador (null se ainda não houver)
export async function getRating(userId){
  if (!userId) return null;
  const sb = await supabaseServer(); if (!sb) return null;
  const { data, error } = await sb.from("review_stats").select("media,total").eq("user_id", userId).maybeSingle();
  if (error) return null; // tabela ainda não criada
  return data ? { media: Number(data.media), total: data.total } : null;
}

// Página pública de um utilizador: nome, avaliações e anúncios à venda
export async function getUserPage(id){
  if (!/^[0-9a-f-]{36}$/i.test(String(id))) return null;
  const sb = await supabaseServer(); if (!sb) return null;
  const [{ data: prof }, rating, { data: rows }, { data: revs }] = await Promise.all([
    sb.from("profiles").select("id,name,created_at").eq("id", id).maybeSingle(),
    getRating(id),
    sb.from("listings").select(LISTING_COLS).eq("user_id", id).eq("status", "ativo").order("created_at", { ascending: false }).limit(200),
    sb.from("reviews").select("id,rater_id,stars,comentario,created_at,updated_at").eq("rated_id", id).order("updated_at", { ascending: false }).limit(100),
  ]);
  if (!prof) return null;
  const ids = [...new Set((revs || []).map(r => r.rater_id))];
  const { data: names } = ids.length ? await sb.from("profiles").select("id,name").in("id", ids) : { data: [] };
  const nm = Object.fromEntries((names || []).map(p => [p.id, p.name]));
  return {
    profile: prof, rating,
    listings: (rows || []).map(fromRow),
    reviews: (revs || []).map(r => ({ ...r, rater: nm[r.rater_id] || "" })),
  };
}
