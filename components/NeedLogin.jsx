"use client";
import Link from "next/link";
export default function NeedLogin({ title, text, next }){
  return <div className="page"><h2>{title}</h2><div className="empty-state">{text}<br /><br /><Link className="btn btn-sea" href={"/entrar?next=" + encodeURIComponent(next)}>Entrar ou criar conta</Link></div></div>;
}
