import { Link, useLocation } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Menu, X, ArrowUpRight, Instagram, UserRound, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { salonQuery } from "@/lib/salon";
import { useSalonLanguage } from "./context";
const links = [
  { to: "/" as const, mk: "Почетна", en: "Home" },
  { to: "/services" as const, mk: "Услуги", en: "Services" },
  { to: "/about" as const, mk: "За нас", en: "About" },
  { to: "/gallery" as const, mk: "Галерија", en: "Gallery" },
  { to: "/contact" as const, mk: "Контакт", en: "Contact" },
];
export function SalonShell({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useSalonLanguage();
  const { data } = useSuspenseQuery(salonQuery);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  return (
    <>
      <div className="top-strip">
        <span>
          {t(
            "Малку време за себе. Многу љубов за деталите.",
            "A little time for yourself. A lot of love for the details.",
          )}
        </span>
        <a href={data.settings.instagram} target="_blank" rel="noreferrer">
          <Instagram size={12} /> @softbeautysalon.mk
        </a>
      </div>
      <header className="salon-header">
        <Link to="/" className="wordmark">
          <span className="wordmark-soft">
            soft<span className="wordmark-dot">.</span>
          </span>
          <span className="wordmark-sub">BEAUTY SALON</span>
        </Link>
        <nav className="desktop-nav">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className={location.pathname === l.to ? "nav-current" : ""}>
              {t(l.mk, l.en)}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <Button
            variant="ghost"
            size="sm"
            className="language-toggle"
            onClick={() => setLang(lang === "mk" ? "en" : "mk")}
            aria-label={t("Промени јазик", "Change language")}
          >
            {lang === "mk" ? "EN" : "МК"}
          </Button>
          <Button variant="ghost" size="icon" asChild>
            <Link to="/account" aria-label={t("Мој профил", "My account")}>
              <UserRound />
            </Link>
          </Button>
          <Button asChild className="header-book">
            <Link to="/booking">
              {t("Закажи термин", "Book a visit")}
              <ArrowUpRight />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="mobile-menu"
            aria-label="Menu"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
        {open && (
          <nav className="mobile-nav">
            {links.map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)}>
                {t(l.mk, l.en)}
              </Link>
            ))}
            <Link to="/booking" onClick={() => setOpen(false)}>
              {t("Закажи термин", "Book a visit")}
            </Link>
          </nav>
        )}
      </header>
      <main>{children}</main>
      <footer className="salon-footer">
        <div className="footer-main">
          <div>
            <Link to="/" className="wordmark">
              <span className="wordmark-soft">
                soft<span className="wordmark-dot">.</span>
              </span>
              <span className="wordmark-sub">BEAUTY SALON</span>
            </Link>
            <p>{t("Твојот мал ритуал за убавина.", "Your little beauty ritual.")}</p>
          </div>
          <div>
            <span className="eyebrow">{t("ИСТРАЖИ", "EXPLORE")}</span>
            {links.slice(1).map((l) => (
              <Link to={l.to} key={l.to}>
                {t(l.mk, l.en)}
              </Link>
            ))}
          </div>
          <div>
            <span className="eyebrow">{t("ПОВРЗИ СЕ", "GET IN TOUCH")}</span>
            <a href={data.settings.instagram} target="_blank" rel="noreferrer">
              Instagram <ArrowUpRight size={14} />
            </a>
            {data.settings.phone && (
              <a href={`tel:${data.settings.phone}`}>{data.settings.phone}</a>
            )}
            <span className="flex items-center gap-2">
              <MapPin size={14} />
              {data.settings.address || t("Центар, Скопје", "Centar, Skopje")}
            </span>
          </div>
          <div>
            <span className="eyebrow">{t("ТВОЕ ВРЕМЕ", "YOUR TIME")}</span>
            <p>
              {t(
                "Убавината започнува со грижа за себе.",
                "Beauty begins with caring for yourself.",
              )}
            </p>
            <Button variant="outline" asChild>
              <Link to="/booking">
                {t("Закажи термин", "Book a visit")}
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {data.settings.brand_name}
          </span>
          <Link to="/admin">{t("Администрација", "Administration")}</Link>
          <span>{t("Со љубов, за тебе.", "With love, for you.")}</span>
        </div>
      </footer>
    </>
  );
}
