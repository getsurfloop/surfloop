"use client";
import { useEffect } from "react";

// Guarda o pedido de instalação do Android/Chrome para o botão "Instalar" usar mais tarde.
if (typeof window !== "undefined" && !window.__bipHooked) {
  window.__bipHooked = true;
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); window.__bip = e; window.dispatchEvent(new Event("surfloop-bip")); });
  window.addEventListener("appinstalled", () => { window.__bip = null; window.dispatchEvent(new Event("surfloop-bip")); });
}

export default function SWRegister(){
  useEffect(() => { if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {}); }, []);
  return null;
}
