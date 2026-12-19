import { notFound } from "next/navigation";
import { getListing, getRating } from "@/lib/data";
import { eur, CAT1 } from "@/lib/catalog";
import Detail from "@/components/Detail";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }){
  const { id } = await params;
  const it = await getListing(id);
  if (!it) return { title: "Anúncio não encontrado" };
  const title = `${it.titulo} · ${eur(it.preco)}`;
  const description = `${CAT1[it.cat]} ${it.estado === "Novo" ? "novo" : "usado"} em ${it.zona}. ${(it.desc || "").slice(0, 140)}`.trim();
  return { title, description, openGraph: { title, description, images: it.photos?.length ? [it.photos[0]] : undefined } };
}

export default async function Page({ params }){
  const { id } = await params;
  const it = await getListing(id);
  if (!it) notFound();
  const rating = it.example ? null : await getRating(it.user_id);
  return <Detail it={it} rating={rating} />;
}
