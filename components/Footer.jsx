"use client";
import Link from "next/link";
import Logo from "./Logo";
import { useApp } from "./Providers";
export default function Footer(){
  const { t } = useApp();
  return <footer><div className="wrap"><Logo mark={false} /><p>{t("Material de surf em segunda mão, de praia em praia. Sem comissões: combinas o pagamento e a entrega diretamente com quem vende.")}</p>
    <nav className="legal-links" aria-label={t("Informação legal")}><Link href="/privacidade">{t("Política de privacidade")}</Link><Link href="/termos">{t("Termos de utilização")}</Link></nav>
  </div></footer>;
}
