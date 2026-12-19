import { notFound } from "next/navigation";
import { getUserPage } from "@/lib/data";
import UserPage from "@/components/UserPage";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }){
  const { id } = await params;
  const d = await getUserPage(id);
  if (!d) return { title: "Utilizador não encontrado" };
  const r = d.rating ? ` · ${String(d.rating.media).replace(".", ",")}/5 (${d.rating.total})` : "";
  return { title: `${d.profile.name || "Utilizador"}${r}` };
}

export default async function Page({ params }){
  const { id } = await params;
  const d = await getUserPage(id);
  if (!d) notFound();
  return <UserPage {...d} />;
}
