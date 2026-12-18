"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { useApp } from "./Providers";
import { LANGS, LANG_NAMES } from "@/lib/i18n";

const NAV = [["/", "Explorar"], ["/pesquisas", "Pesquisas"], ["/favoritos", "Favoritos"], ["/chat", "Chat"]];
const isOn = (p, h) => h === "/" ? p === "/" : p.startsWith(h);

export default function Header(){
  const p = usePathname();
  const { user, name, unread, t, lang, setLang } = useApp();
  return (
    <header>
      <div className="bar">
        <Logo />
        <nav className="hnav" aria-label={t("Secções")}>
          {NAV.map(([h, l]) => <Link key={h} href={h} aria-current={isOn(p, h) ? "page" : undefined}>{t(l)}{h === "/chat" && unread > 0 && <> <span className="badge">{unread}</span></>}</Link>)}
        </nav>
        <div className="lang" role="group" aria-label={t("Língua")}>
          {LANGS.map(l => <button key={l} type="button" lang={l} title={LANG_NAMES[l]} aria-pressed={lang === l} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}
        </div>
        <label className="langsel">
          <span aria-hidden="true">{lang.toUpperCase()}<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></span>
          <select aria-label={t("Língua")} value={lang} onChange={e => setLang(e.target.value)}>
            {LANGS.map(l => <option key={l} value={l} lang={l}>{LANG_NAMES[l]}</option>)}
          </select>
        </label>
        <Link className="btn btn-sea" id="openForm" href="/anunciar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>{t("Anunciar")}</span></Link>
        <Link className="btn btn-ghost" id="hdrLogin" href={user ? "/menu" : "/entrar"}>{user ? (name || t("Conta")).split(" ")[0] : t("Entrar")}</Link>
      </div>
    </header>
  );
}

const TABS = [
  ["/", "Início", <path key="a" d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>],
  ["/pesquisas", "Pesquisas", <><path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21a2 2 0 0 0 4 0"/></>],
  ["/favoritos", "Favoritos", <path key="c" d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>],
  ["/chat", "Chat", <path key="d" d="M4 5h16v11H9l-5 4z"/>],
  ["/menu", "Menu", <><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></>]
];
export function TabBar(){
  const p = usePathname();
  const { unread, t } = useApp();
  return (
    <nav className="tabbar" aria-label={t("Navegação principal")}>
      {TABS.map(([h, l, ic]) => <Link key={h} href={h} aria-current={isOn(p, h) ? "page" : undefined}><svg viewBox="0 0 24 24" aria-hidden="true">{ic}</svg><span>{t(l)}{h === "/chat" && unread > 0 ? ` (${unread})` : ""}</span></Link>)}
    </nav>
  );
}
