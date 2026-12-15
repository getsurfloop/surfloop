"use client";
import Link from "next/link";
import { useApp } from "@/components/Providers";
export default function NotFound(){
  const { t } = useApp();
  return <div className="page"><h2>{t("Não encontrado")}</h2><div className="empty-state">{t("Este anúncio já não existe ou o endereço está errado.")}<br /><br /><Link className="btn btn-sea" href="/">{t("Ver anúncios")}</Link></div></div>;
}
