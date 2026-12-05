import { useState, useEffect, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, LogOut } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { getMyBookings, cancelMyBooking } from "@/lib/salon.functions";
import { appointmentTime } from "@/lib/salon";
import { useSalonLanguage } from "./context";
import { PageHeading } from "./public-pages";
import type { Database } from "@/integrations/supabase/types";
import { passwordSchema } from "@/lib/salon-schema";
const credential = z.object({
  email: z.string().trim().email().max(255),
  password: passwordSchema,
});
export function AuthForm() {
  const { t } = useSalonLanguage();
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    if (mode === "forgot") {
      if (!z.string().email().safeParse(email).success) {
        setError(t("Внеси валидна е-пошта.", "Enter a valid email."));
        return;
      }
    } else if (!credential.safeParse({ email, password }).success) {
      setError(
        t(
          "Внеси валидна е-пошта и лозинка со најмалку 6 знаци.",
          "Enter a valid email and a password of at least 6 characters.",
        ),
      );
      return;
    }
    setBusy(true);
    try {
      if (mode === "forgot") {
        const r = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + "/reset-password",
        });
        if (r.error) throw r.error;
        setMessage(
          t(
            "Провери ја е-поштата за линк за нова лозинка.",
            "Check your email for a password reset link.",
          ),
        );
      } else if (mode === "signup") {
        const r = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (r.error) throw r.error;
        setMessage(
          t(
            "Провери ја е-поштата за да ја потврдиш сметката.",
            "Check your email to confirm your account.",
          ),
        );
      } else {
        const r = await supabase.auth.signInWithPassword({ email, password });
        if (r.error) throw r.error;
        window.location.reload();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Неуспешно најавување.", "Sign-in failed."));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-panel">
      <div className="auth-tabs">
        <Button
          variant={mode === "signin" ? "default" : "outline"}
          onClick={() => {
            setMode("signin");
            setError("");
            setMessage("");
          }}
        >
          {t("Најава", "Sign in")}
        </Button>
        <Button
          variant={mode === "signup" ? "default" : "outline"}
          onClick={() => {
            setMode("signup");
            setError("");
            setMessage("");
          }}
        >
          {t("Регистрација", "Sign up")}
        </Button>
      </div>
      {mode === "forgot" && <h3 className="mb-5">{t("Нова лозинка", "Reset your password")}</h3>}
      {message && (
        <div className="auth-note" role="status">
          <p>{message}</p>
        </div>
      )}
      <form onSubmit={submit}>
        <label className="field-label">
          {t("Е-пошта", "Email")}
          <input
            className="form-input"
            type="email"
            autoComplete="email"
            maxLength={255}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        {mode !== "forgot" && (
          <label className="field-label">
            {t("Лозинка", "Password")}
            <input
              className="form-input"
              type="password"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              minLength={6}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
        )}
        {error && (
          <p className="error-note" role="alert">
            {error}
          </p>
        )}
        <Button disabled={busy} type="submit">
          {busy
            ? t("Почекај…", "Please wait…")
            : mode === "signup"
              ? t("Создај сметка", "Create account")
              : mode === "forgot"
                ? t("Испрати линк", "Send reset link")
                : t("Најави се", "Sign in")}
        </Button>
      </form>
      <Button
        variant="link"
        className="auth-forgot"
        onClick={() => {
          setMode("forgot");
          setError("");
          setMessage("");
        }}
      >
        {t("Ја заборави лозинката?", "Forgot your password?")}
      </Button>
    </div>
  );
}
export function AccountPage() {
  const { t, lang } = useSalonLanguage();
  const [email, setEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [bookings, setBookings] = useState<Database["public"]["Tables"]["appointments"]["Row"][]>(
    [],
  );
  const [error, setError] = useState("");
  const mine = useServerFn(getMyBookings);
  const cancel = useServerFn(cancelMyBooking);
  async function load() {
    try {
      setBookings(await mine());
    } catch {
      setError(t("Не можеме да ги вчитаме термините.", "Could not load your appointments."));
    }
  }
  useEffect(() => {
    supabase.auth.getUser().then((r) => {
      setEmail(r.data.user?.email ?? null);
      setReady(true);
      if (r.data.user) load();
    });
  }, []);
  if (!ready) return <p className="spinner-note">{t("Се вчитува…", "Loading…")}</p>;
  return (
    <section className="section-wrap">
      <PageHeading
        eyebrow="YOUR SOFT MOMENTS"
        title={t("Мои термини", "My appointments")}
        description={t(
          "Твоите моменти за нега, на едно место.",
          "Your moments for care, all in one place.",
        )}
      />
      {!email ? (
        <AuthForm />
      ) : (
        <>
          <div className="account-heading">
            <span className="text-sm">{email}</span>
            <Button
              variant="outline"
              onClick={async () => {
                await supabase.auth.signOut();
                setEmail(null);
                setBookings([]);
              }}
            >
              <LogOut />
              {t("Одјави се", "Sign out")}
            </Button>
          </div>
          {error && <p className="error-note">{error}</p>}
          {bookings.length === 0 ? (
            <div className="empty-state">
              <CalendarDays />
              <h3>{t("Твојот следен момент те чека.", "Your next moment is waiting.")}</h3>
              <Button asChild>
                <Link to="/booking">{t("Закажи термин", "Book an appointment")}</Link>
              </Button>
            </div>
          ) : (
            bookings.map((a) => (
              <div className="appointment-row" key={a.id}>
                <div>
                  <h3>{a.service_name}</h3>
                  <p>
                    {appointmentTime(a.starts_at, lang)} · {a.price} {t("ден.", "MKD")}
                  </p>
                  <span className="status-tag">
                    {t(
                      (
                        {
                          pending: "Се чека потврда",
                          confirmed: "Потврдено",
                          cancelled: "Откажано",
                          completed: "Завршено",
                        } as Record<string, string>
                      )[a.status] ?? a.status,
                      a.status,
                    )}
                  </span>
                  <p className="text-xs">{a.reference}</p>
                </div>
                {["pending", "confirmed"].includes(a.status) &&
                  new Date(a.starts_at) > new Date() && (
                    <Button
                      variant="outline"
                      onClick={async () => {
                        if (
                          !window.confirm(t("Да го откажеме терминот?", "Cancel this appointment?"))
                        )
                          return;
                        try {
                          await cancel({ data: { id: a.id } });
                          await load();
                        } catch {
                          setError(
                            t("Терминот не може да се откаже.", "Could not cancel appointment."),
                          );
                        }
                      }}
                    >
                      {t("Откажи", "Cancel")}
                    </Button>
                  )}
              </div>
            ))
          )}
        </>
      )}
    </section>
  );
}
export function ResetPasswordPage() {
  const { t } = useSalonLanguage();
  const [recovery, setRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setRecovery(window.location.hash.includes("type=recovery"));
  }, []);
  return (
    <section className="section-wrap">
      <PageHeading
        eyebrow="YOUR ACCOUNT"
        title={t("Нова лозинка", "New password")}
        description={t(
          "Постави нова лозинка за твојата сметка.",
          "Set a new password for your account.",
        )}
      />
      <div className="auth-panel">
        {recovery ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!passwordSchema.safeParse(password).success) return;
              setBusy(true);
              const r = await supabase.auth.updateUser({ password });
              setMessage(
                r.error ? r.error.message : t("Лозинката е променета.", "Password updated."),
              );
              setBusy(false);
            }}
          >
            <label className="field-label">
              {t("Нова лозинка", "New password")}
              <input
                className="form-input"
                type="password"
                minLength={6}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <Button disabled={busy} type="submit">
              {t("Зачувај лозинка", "Save password")}
            </Button>
            <p role="status">{message}</p>
            <Button variant="link" asChild>
              <Link to="/account">{t("Мои термини", "My appointments")}</Link>
            </Button>
          </form>
        ) : (
          <div className="empty-state">
            <p>
              {t(
                "Отвори го линкот за нова лозинка од е-поштата.",
                "Open the reset link from your email.",
              )}
            </p>
            <Button variant="outline" asChild>
              <Link to="/account">{t("Назад до најава", "Back to sign in")}</Link>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
