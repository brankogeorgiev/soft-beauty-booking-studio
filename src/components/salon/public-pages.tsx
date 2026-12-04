import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Sparkles,
  Heart,
  Flower2,
  Instagram,
  MapPin,
  Phone,
  Clock,
  X,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { salonQuery, photos } from "@/lib/salon";
import { useSalonLanguage } from "./context";
export function PageHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="page-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
export function HomePage() {
  const { data } = useSuspenseQuery(salonQuery);
  const { t, lang } = useSalonLanguage();
  return (
    <>
      <section className="salon-hero">
        <img
          className="hero-photo"
          src={data.settings.hero_url || photos[1]}
          alt={t(
            "Нежен розов маникир со цветен дизајн во Soft Beauty Salon",
            "Pink floral manicure at Soft Beauty Salon",
          )}
        />
        <div className="hero-wash" />
        <div className="hero-content">
          <span className="eyebrow">
            <span className="small-line" />
            {t("ТВОЈОТ РИТУАЛ ЗА УБАВИНА", "YOUR BEAUTY RITUAL")}
          </span>
          <h1>
            Soft Beauty
            <br />
            <em>Salon.</em>
          </h1>
          <p>
            {t("Нежна грижа. Прекрасни детали.", "Gentle care. Beautiful details.")}
            <br />
            {t(
              "Место каде што убавината е лично твоја.",
              "A place where beauty is uniquely yours.",
            )}
          </p>
          <Button asChild size="lg" className="hero-cta">
            <Link to="/booking">
              {t("Закажи го твојот момент", "Book your moment")}
              <ArrowUpRight />
            </Link>
          </Button>
          <div className="hero-caption">
            <Flower2 size={17} />
            <span>{t("Маникир · Педикир · Нега", "Manicure · Pedicure · Care")}</span>
          </div>
        </div>
        <div className="hero-photo-caption">
          <span>THE ART OF LITTLE DETAILS</span>
          <span>SOFT BEAUTY SALON — SKOPJE</span>
        </div>
        <span className="hero-number">01 / SOFT MOMENTS</span>
      </section>
      <div className="values-strip">
        <span>
          <Sparkles />
          {t("Внимание на секој детал", "Attention to every detail")}
        </span>
        <span>
          <Heart />
          {t("Нега со љубов", "Care with love")}
        </span>
        <span>
          <Flower2 />
          {t("Убавина на твој начин", "Beauty, your way")}
        </span>
      </div>
      <section className="section-wrap services-home">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{t("НЕГА ШТО СЕ ЧУВСТВУВА", "CARE YOU CAN FEEL")}</span>
            <h2>
              {t("Мали ритуали.", "Little rituals.")}
              <br />
              <em>{t("Прекрасно чувство.", "A beautiful feeling.")}</em>
            </h2>
          </div>
          <div>
            <p>
              {t(
                "Од уреден маникир до уникатен дизајн — секој детал е избран за тебе.",
                "From a polished manicure to a unique design — every detail is chosen for you.",
              )}
            </p>
            <Link to="/services" className="text-link">
              {t("Сите услуги и цени", "All services & prices")}
              <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
        <div className="service-photo-grid">
          {[
            {
              mk: "Маникир",
              en: "Manicure",
              submk: "Совршенство до врвовите",
              suben: "Beautiful to your fingertips",
              photo: photos[0],
            },
            {
              mk: "Дизајн на нокти",
              en: "Nail artistry",
              submk: "Мал детал, голема разлика",
              suben: "Little details, a big difference",
              photo: photos[1],
            },
            {
              mk: "Боја и карактер",
              en: "Color & character",
              submk: "Изрази го твојот стил",
              suben: "Express your own style",
              photo: photos[2],
            },
          ].map((s, i) => (
            <Link to="/services" className="service-photo" key={s.en}>
              <div className="service-image">
                <img src={s.photo} alt={t(s.mk, s.en)} loading="lazy" />
                <span>0{i + 1}</span>
                <div className="photo-arrow">
                  <ArrowUpRight />
                </div>
              </div>
              <h3>{t(s.mk, s.en)}</h3>
              <p>{t(s.submk, s.suben)}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="about-band">
        <div className="about-photo">
          <img
            src={photos[3]}
            alt={t("Уникатен рачно изработен дизајн на нокти", "Unique hand-crafted nail design")}
            loading="lazy"
          />
          <span className="photo-note">Made with care.</span>
        </div>
        <div className="about-copy">
          <span className="eyebrow">{t("ДОБРЕДОЈДЕ ВО SOFT", "WELCOME TO SOFT")}</span>
          <h2>
            {t("Повеќе од убавина.", "More than beauty.")}
            <br />
            <em>{t("Момент за тебе.", "A moment for you.")}</em>
          </h2>
          <p>{lang === "mk" ? data.settings.about : data.settings.about_en}</p>
          <Link to="/about" className="text-link">
            {t("Нашата приказна", "Our story")}
            <ArrowUpRight size={18} />
          </Link>
          <div className="about-detail">
            <Flower2 />
            <span>
              {t("Посветени на убавината во деталите.", "Dedicated to the beauty in the details.")}
            </span>
          </div>
        </div>
      </section>
      {data.offers.length > 0 && (
        <section className="section-wrap">
          <span className="eyebrow">{t("СПЕЦИЈАЛНО ЗА ТЕБЕ", "JUST FOR YOU")}</span>
          <h2>{t("Малку повеќе грижа.", "A little more care.")}</h2>
          <div className="offers-grid">
            {data.offers.map((o) => (
              <div className="offer-item" key={o.id}>
                <h3>{lang === "mk" ? o.title : o.title_en || o.title}</h3>
                <p>{lang === "mk" ? o.description : o.description_en || o.description}</p>
                <Button asChild variant="outline">
                  <Link to="/booking">
                    {t("Закажи", "Book")}
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}
      <section className="section-wrap instagram-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{t("ОД НАШЕТО СТУДИО", "FROM OUR STUDIO")}</span>
            <h2>
              {t("Детали во кои", "Details to")} <em>{t("ќе се вљубиш.", "fall in love with.")}</em>
            </h2>
          </div>
          <a href={data.settings.instagram} target="_blank" rel="noreferrer" className="text-link">
            <Instagram size={16} />
            @softbeautysalon.mk
            <ArrowUpRight size={16} />
          </a>
        </div>
        <div className="instagram-grid">
          {photos.map((p, i) => (
            <Link to="/gallery" key={p}>
              <img
                src={p}
                alt={t("Маникир од Soft Beauty Salon", "Soft Beauty Salon manicure") + ` ${i + 1}`}
                loading="lazy"
              />
            </Link>
          ))}
        </div>
      </section>
      <section className="booking-band">
        <Flower2 />
        <span className="eyebrow">{t("ТВОЈОТ СЛЕДЕН SOFT МОМЕНТ", "YOUR NEXT SOFT MOMENT")}</span>
        <h2>
          {t("Да направиме нешто", "Let’s make something")} <em>{t("прекрасно.", "beautiful.")}</em>
        </h2>
        <Button size="lg" asChild>
          <Link to="/booking">
            {t("Закажи термин", "Book an appointment")}
            <ArrowUpRight />
          </Link>
        </Button>
      </section>
    </>
  );
}
export function ServicesPage() {
  const { data } = useSuspenseQuery(salonQuery);
  const { t, lang } = useSalonLanguage();
  const [category, setCategory] = useState("all");
  return (
    <section className="section-wrap">
      <PageHeading
        eyebrow="SOFT BEAUTY MENU"
        title={t("Услуги и цени", "Services & prices")}
        description={t(
          "Избери го твојот следен мал ритуал. Сите цени се во денари.",
          "Choose your next little ritual. All prices are in MKD.",
        )}
      />
      <div className="filter-row">
        <Button
          variant={category === "all" ? "default" : "ghost"}
          onClick={() => setCategory("all")}
        >
          {t("Сите", "All")}
        </Button>
        {data.categories.map((c) => (
          <Button
            variant={category === c.id ? "default" : "ghost"}
            key={c.id}
            onClick={() => setCategory(c.id)}
          >
            {lang === "mk" ? c.name : c.name_en || c.name}
          </Button>
        ))}
      </div>
      <div className="price-list">
        {data.services
          .filter((s) => category === "all" || s.category_id === category)
          .map((s) => (
            <div className="price-item" key={s.id}>
              <div>
                <h3>{lang === "mk" ? s.name : s.name_en || s.name}</h3>
                <p>{lang === "mk" ? s.description : s.description_en || s.description}</p>
                {s.duration && (
                  <span className="duration">
                    <Clock size={12} />
                    {s.duration} {t("мин.", "min.")}
                  </span>
                )}
              </div>
              <div className="price-action">
                <strong>
                  {s.price !== null
                    ? `${s.price} ${t("ден.", "MKD")}`
                    : t("По договор", "On request")}
                </strong>
                {s.duration && s.price !== null ? (
                  <Button variant="ghost" size="icon" asChild>
                    <Link to="/booking" aria-label={t("Закажи", "Book")}>
                      <ArrowUpRight />
                    </Link>
                  </Button>
                ) : (
                  <ArrowUpRight size={18} className="text-muted-foreground" />
                )}
              </div>
            </div>
          ))}
      </div>
      <div className="service-note">
        <Flower2 />
        <p>
          {t(
            "За детали околу услугите и слободните термини, поврзи се со нас.",
            "For service details and available appointments, get in touch with us.",
          )}
        </p>
        <Button asChild variant="outline">
          <Link to="/booking">
            {t("Закажи термин", "Book an appointment")}
            <ArrowUpRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}
export function AboutPage() {
  const { data } = useSuspenseQuery(salonQuery);
  const { t, lang } = useSalonLanguage();
  return (
    <>
      <section className="section-wrap">
        <PageHeading
          eyebrow="THE SOFT STORY"
          title={t("Убавината е во деталите.", "Beauty is in the details.")}
          description={t(
            "Soft Beauty Salon — твоето место за нега, боја и инспирација.",
            "Soft Beauty Salon — your place for care, color, and inspiration.",
          )}
        />
        <div className="story-layout">
          <img
            src={photos[0]}
            alt={t("Гел маникир од нашиот салон", "Gel manicure from our salon")}
          />
          <div>
            <span className="eyebrow">{t("СО ЉУБОВ КОН НЕГАТА", "A LOVE FOR CARE")}</span>
            <h2>
              {t("Твојот мал", "Your little")}
              <br />
              <em>{t("ритуал.", "ritual.")}</em>
            </h2>
            <p>{lang === "mk" ? data.settings.about : data.settings.about_en}</p>
            <div className="story-values">
              <span>
                <Check />
                {t("Личен пристап", "A personal approach")}
              </span>
              <span>
                <Check />
                {t("Креативност во секој дизајн", "Creativity in every design")}
              </span>
              <span>
                <Check />
                {t("Внимание на деталите", "Attention to detail")}
              </span>
            </div>
            <Button asChild>
              <Link to="/booking">
                {t("Се гледаме во Soft", "See you at Soft")}
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      {data.employees.length > 0 && (
        <section className="section-wrap team-section">
          <span className="eyebrow">
            {t("ЛУЃЕТО ЗАД ДЕТАЛИТЕ", "THE PEOPLE BEHIND THE DETAILS")}
          </span>
          <h2>{t("Нашиот тим", "Our team")}</h2>
          <div className="team-grid">
            {data.employees.map((e) => (
              <div key={e.id}>
                <Flower2 />
                <h3>{e.name}</h3>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
export function GalleryPage() {
  const { data } = useSuspenseQuery(salonQuery);
  const { t, lang } = useSalonLanguage();
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<{
    url: string;
    title: string;
    before: string | null;
  } | null>(null);
  const gallery = [
    ...data.gallery.map((g) => ({
      url: g.url,
      title: lang === "mk" ? g.title : g.title_en || g.title,
      category: g.category,
      before: g.before_url,
    })),
    ...photos.map((p, i) => ({
      url: p,
      title: t("Дизајн од Soft", "A Soft design") + ` ${i + 1}`,
      category: "manicure",
      before: null,
    })),
  ];
  const filters = ["all", ...new Set(gallery.map((g) => g.category))];
  return (
    <section className="section-wrap">
      <PageHeading
        eyebrow="THE SOFT EDIT"
        title={t("Нашите мали ремек-дела", "Our little masterpieces")}
        description={t(
          "Вистински дизајни, создадени со љубов во нашето студио.",
          "Real designs, made with love in our studio.",
        )}
      />
      <div className="filter-row">
        {filters.map((f) => (
          <Button key={f} variant={filter === f ? "default" : "ghost"} onClick={() => setFilter(f)}>
            {f === "all" ? t("Сите", "All") : f === "manicure" ? t("Маникир", "Manicure") : f}
          </Button>
        ))}
      </div>
      <div className="gallery-grid">
        {gallery
          .filter((g) => filter === "all" || g.category === filter)
          .map((g, i) => (
            <Button
              className="gallery-photo"
              variant="ghost"
              key={i}
              onClick={() => g.url && setSelected({ url: g.url, title: g.title, before: g.before })}
            >
              {g.url && <img src={g.url} alt={g.title} loading="lazy" />}
              <span>
                {g.title}
                <ArrowUpRight />
              </span>
            </Button>
          ))}
      </div>
      {selected && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setSelected(null)}
        >
          <Button
            size="icon"
            variant="secondary"
            className="lightbox-close"
            aria-label="Close"
            onClick={() => setSelected(null)}
          >
            <X />
          </Button>
          <div onClick={(e) => e.stopPropagation()} className="lightbox-images">
            {selected.before && (
              <figure>
                <img src={selected.before} alt={t("Пред", "Before")} />
                <figcaption>{t("Пред", "Before")}</figcaption>
              </figure>
            )}
            <figure>
              <img src={selected.url} alt={selected.title} />
              <figcaption>{selected.title}</figcaption>
            </figure>
          </div>
        </div>
      )}
    </section>
  );
}
export function ContactPage() {
  const { data } = useSuspenseQuery(salonQuery);
  const { t, lang } = useSalonLanguage();
  const s = data.settings;
  return (
    <section className="section-wrap">
      <PageHeading
        eyebrow="COME SAY HELLO"
        title={t("Се гледаме во Soft.", "See you at Soft.")}
        description={t(
          "Тука сме за твојот следен момент за убавина.",
          "We’re here for your next beauty moment.",
        )}
      />
      {data.locations.length > 0 && (
        <div className="locations-contact">
          {data.locations.map((l) => (
            <article className="location-contact" key={l.id}>
              <span className="eyebrow">{t("НАША ЛОКАЦИЈА", "OUR LOCATION")}</span>
              <h3>{lang === "mk" ? l.name : l.name_en || l.name}</h3>
              {l.address && (
                <p>
                  <MapPin size={14} />
                  {l.address}
                </p>
              )}
              {l.phone && <a href={`tel:${l.phone}`}>{l.phone}</a>}
              {l.opening_hours && (
                <p>{lang === "mk" ? l.opening_hours : l.opening_hours_en || l.opening_hours}</p>
              )}
              <div className="location-social">
                {l.instagram && (
                  <a href={l.instagram} target="_blank" rel="noreferrer">
                    Instagram
                  </a>
                )}
                {l.facebook && (
                  <a href={l.facebook} target="_blank" rel="noreferrer">
                    Facebook
                  </a>
                )}
                {l.viber && <a href={l.viber}>Viber</a>}
              </div>
              {l.address && (
                <iframe
                  title={l.name}
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(l.address)}&output=embed`}
                  loading="lazy"
                />
              )}
            </article>
          ))}
        </div>
      )}
      <div className="contact-layout">
        <div className="contact-details">
          <div>
            <MapPin />
            <span className="eyebrow">{t("НАЈДИ НÈ", "FIND US")}</span>
            <h3>{s.address || t("Центар, Скопје", "Centar, Skopje")}</h3>
          </div>
          {s.phone && (
            <div>
              <Phone />
              <span className="eyebrow">{t("ЈАВИ СЕ", "CALL US")}</span>
              <a href={`tel:${s.phone}`}>
                <h3>{s.phone}</h3>
              </a>
            </div>
          )}
          {s.opening_hours && (
            <div>
              <Clock />
              <span className="eyebrow">{t("РАБОТНО ВРЕМЕ", "OPENING HOURS")}</span>
              <p>{lang === "mk" ? s.opening_hours : s.opening_hours_en || s.opening_hours}</p>
            </div>
          )}
          <div className="social-links">
            <Button asChild variant="outline">
              <a href={s.instagram} target="_blank" rel="noreferrer">
                <Instagram />
                Instagram
                <ArrowUpRight />
              </a>
            </Button>
            {s.facebook && (
              <Button asChild variant="outline">
                <a href={s.facebook} target="_blank" rel="noreferrer">
                  Facebook
                  <ArrowUpRight />
                </a>
              </Button>
            )}
            {s.viber && (
              <Button asChild variant="outline">
                <a href={s.viber}>
                  Viber
                  <ArrowUpRight />
                </a>
              </Button>
            )}
          </div>
          <Button asChild size="lg">
            <Link to="/booking">
              {t("Закажи термин", "Book an appointment")}
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
        {s.address ? (
          <iframe
            className="contact-map"
            title={t("Локација на салонот", "Salon location")}
            src={`https://maps.google.com/maps?q=${encodeURIComponent(s.address)}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        ) : (
          <div className="contact-photo">
            <img src={photos[1]} alt={t("Цветен дизајн на нокти", "Floral nail design")} />
            <div>
              <Flower2 />
              <span>
                Soft moments,
                <br />
                <em>beautiful details.</em>
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
