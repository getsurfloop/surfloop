"use client";
import { Fragment } from "react";
import Link from "next/link";
import { useApp } from "./Providers";
import { CONTACT_EMAIL, UPDATED } from "@/lib/legal";

// Troca {email} e {cnpd} por links, e o nome da outra página legal por um link para ela.
function rich(text, other){
  return text.split(/(\{email\}|\{cnpd\})/).map((part, i) => {
    if (part === "{email}") return <a key={i} href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
    if (part === "{cnpd}") return <a key={i} href="https://www.cnpd.pt" target="_blank" rel="noopener noreferrer">www.cnpd.pt</a>;
    if (other && part.includes(other.title)) {
      const [a, ...b] = part.split(other.title);
      return <Fragment key={i}>{a}<Link href={other.href}>{other.title}</Link>{b.join(other.title)}</Fragment>;
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export default function LegalPage({ doc, other }){
  const { lang } = useApp();
  const d = doc[lang] || doc.pt;
  const o = other && { href: other.href, title: (other.doc[lang] || other.doc.pt).title };
  return (
    <article className="page legal">
      <h2>{d.title}</h2>
      <p className="hint">{d.updated}: {UPDATED[lang] || UPDATED.pt}</p>
      <p>{rich(d.intro, o)}</p>
      {d.sections.map(s => (
        <section key={s.h}>
          <h3>{s.h}</h3>
          {s.p.map((x, i) => <p key={i}>{rich(x, o)}</p>)}
        </section>
      ))}
    </article>
  );
}
