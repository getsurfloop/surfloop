"use client";
import { useState } from "react";
import { useApp } from "./Providers";

// Campo de palavra-passe com botão (olho) para mostrar/esconder.
export default function PasswordInput(props){
  const { t } = useApp();
  const [show, setShow] = useState(false);
  return (
    <span className="pwwrap">
      <input {...props} type={show ? "text" : "password"} autoCapitalize="none" autoCorrect="off" spellCheck={false} />
      <button type="button" className="pweye" onClick={() => setShow(s => !s)} aria-label={show ? t("Esconder palavra-passe") : t("Mostrar palavra-passe")} aria-pressed={show}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>{show && <path d="M3 3l18 18"/>}
        </svg>
      </button>
    </span>
  );
}
