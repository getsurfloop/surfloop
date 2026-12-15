"use client";
import Link from "next/link";
import { useApp } from "./Providers";
export default function NeedLogin({ title, text, next }){
  const { t } = useApp();
  return <div className="page"><h2>{t(title)}</h2><div className="empty-state">{t(text)}<br /><br /><Link className="btn btn-sea" href={"/entrar?next=" + encodeURIComponent(next)}>{t("Entrar ou criar conta")}</Link></div></div>;
}
