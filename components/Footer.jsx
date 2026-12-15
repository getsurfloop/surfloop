"use client";
import Logo from "./Logo";
import { useApp } from "./Providers";
export default function Footer(){
  const { t } = useApp();
  return <footer><div className="wrap"><Logo mark={false} /><p>{t("Material de surf em segunda mão, de praia em praia. Sem comissões: combinas o pagamento e a entrega diretamente com quem vende.")}</p></div></footer>;
}
