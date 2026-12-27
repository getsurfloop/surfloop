"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { tr, nAdsL, nRatingsL, usedForL, locale, htmlLang } from "@/lib/i18n";

const Ctx = createContext(null);
// Marca, neste dispositivo, que já aqui entrou alguém com conta.
export const KNOWN = "sl_conta";
export const useApp = () => useContext(Ctx);

export default function Providers({ children, initialLang = "pt" }){
  const sb = supabase();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!sb);
  const [profile, setProfile] = useState(null);
  const [favs, setFavs] = useState(() => new Set());
  const [unread, setUnread] = useState(0);
  const [lang, setLangState] = useState(initialLang);
  const setLang = useCallback(l => {
    setLangState(l);
    document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = htmlLang(l);
    router.refresh();
  }, [router]);
  const t = useMemo(() => tr(lang), [lang]);
  const nAds = useCallback(n => nAdsL(n, lang), [lang]);
  const usedFor = useCallback(n => usedForL(n, lang), [lang]);
  const nRatings = useCallback(n => nRatingsL(n, lang), [lang]);
  const loc = locale(lang);

  useEffect(() => {
    if (!sb) return;
    sb.auth.getUser().then(({ data }) => { setUser(data.user || null); setReady(true); });
    let last = null;
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user || null); setReady(true);
      if (!session || session.access_token === last) return;
      last = session.access_token;
      try { localStorage.setItem(KNOWN, "1"); } catch {}
      // Prolonga a sessão, para não ser preciso voltar a entrar (ver app/api/sessao).
      fetch("/api/sessao", { method: "POST" }).catch(() => {});
    });
    return () => sub.subscription.unsubscribe();
  }, [sb]);

  const loadUnread = useCallback(async () => {
    if (!sb || !user) return setUnread(0);
    const { count } = await sb.from("messages").select("id", { count: "exact", head: true }).is("read_at", null).neq("sender_id", user.id);
    setUnread(count || 0);
  }, [sb, user]);

  useEffect(() => {
    if (!sb || !user) { setProfile(null); setFavs(new Set()); setUnread(0); return; }
    sb.from("profiles").select("*").eq("id", user.id).maybeSingle().then(({ data }) => setProfile(data));
    sb.from("favorites").select("listing_id").then(({ data }) => setFavs(new Set((data || []).map(r => r.listing_id))));
    loadUnread();
    const ch = sb.channel("inbox-" + user.id)
      .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, () => loadUnread())
      .subscribe();
    return () => { sb.removeChannel(ch); };
  }, [sb, user, loadUnread]);

  const requireLogin = useCallback((next) => {
    if (user) return true;
    router.push("/entrar?next=" + encodeURIComponent(next || (typeof window !== "undefined" ? window.location.pathname + window.location.search : "/")));
    return false;
  }, [user, router]);

  const toggleFav = useCallback(async (id) => {
    if (String(id).startsWith("ex-")) return;
    if (!requireLogin()) return;
    const has = favs.has(id);
    const next = new Set(favs); has ? next.delete(id) : next.add(id); setFavs(next);
    const { error } = has ? await sb.from("favorites").delete().eq("listing_id", id).eq("user_id", user.id)
                          : await sb.from("favorites").insert({ listing_id: id });
    if (error) setFavs(favs);
  }, [favs, sb, user, requireLogin]);

  const name = profile?.name || user?.user_metadata?.name || (user?.email || "").split("@")[0];

  return <Ctx.Provider value={{ lang, setLang, t, nAds, nRatings, usedFor, loc, sb, user, ready, profile, setProfile, name, favs, toggleFav, requireLogin, unread, loadUnread }}>{children}</Ctx.Provider>;
}
