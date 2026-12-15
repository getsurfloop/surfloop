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
