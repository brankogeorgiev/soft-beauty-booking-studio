import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
const LanguageContext = createContext({
  lang: "mk",
  setLang: (_lang: string) => {},
  t: (mk: string, _en: string) => mk,
});
export function SalonProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState("mk");
  const router = useRouter();
  const query = useQueryClient();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (!["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) return;
      router.invalidate();
      if (event !== "SIGNED_OUT") query.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [query, router]);
  return (
    <LanguageContext.Provider value={{ lang, setLang, t: (mk, en) => (lang === "mk" ? mk : en) }}>
      {children}
    </LanguageContext.Provider>
  );
}
export const useSalonLanguage = () => useContext(LanguageContext);
