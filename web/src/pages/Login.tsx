import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Check, LockKeyhole } from "lucide-react";
import { dictionaries, isLanguage } from "@/i18n";

const inputClass =
  "w-full rounded-2xl border border-(--border) bg-(--background) px-4 py-3 text-(--text-900) placeholder:text-(--text-500) transition-colors focus:border-(--fmi-blue) focus:outline-none focus:ring-2 focus:ring-(--fmi-blue)/20 dark:bg-slate-900 dark:placeholder:text-slate-400 dark:focus:border-sky-400 dark:focus:ring-sky-400/30";

type AuthField = "name" | "email" | "password";
type FieldErrors = Partial<Record<AuthField, string>>;

function FieldError({ field, message, visible }: { field: AuthField; message?: string; visible: boolean }) {
  if (!message) return null;
  return (
    <>
      <span id={`${field}-error`} className="sr-only">{message}</span>
      {visible && (
        <span role="alert" className="auth-field-popup pointer-events-none absolute right-0 top-full z-20 mt-1 inline-flex max-w-full items-center gap-2 rounded-full bg-linear-to-r from-red-600 to-red-800 px-4 py-2 text-sm font-semibold text-white shadow-lg">
          {message}
        </span>
      )}
    </>
  );
}

function ProviderMark({ provider }: { provider: "google" | "microsoft" }) {
  if (provider === "google") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
        <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.52h3.24c1.9-1.75 2.98-4.33 2.98-7.37Z" />
        <path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.4l-3.24-2.52c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.76-5.58-4.13H3.08v2.6A10 10 0 0 0 12 22Z" />
        <path fill="#FBBC05" d="M6.42 13.91a6 6 0 0 1 0-3.82v-2.6H3.08a10 10 0 0 0 0 9.02l3.34-2.6Z" />
        <path fill="#EA4335" d="M12 5.96c1.47 0 2.79.5 3.82 1.5l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.92 5.49l3.34 2.6C7.2 7.72 9.4 5.96 12 5.96Z" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
      <path fill="#F25022" d="M2 2h9.5v9.5H2z" />
      <path fill="#7FBA00" d="M12.5 2H22v9.5h-9.5z" />
      <path fill="#00A4EF" d="M2 12.5h9.5V22H2z" />
      <path fill="#FFB900" d="M12.5 12.5H22V22h-9.5z" />
    </svg>
  );
}

function BenefitIllustration({ slide }: { slide: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 180 104" className="mb-5 h-24 w-44 overflow-visible fill-none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="43" y="20" width="94" height="64" rx="8" opacity=".65" />
      <path d="M43 34h94M53 27h2m7 0h2" opacity=".65" />
      {slide === 0 && (
        <>
          <path d="M55 45h28v24H55zM59 50h20m-20 5h14m-14 5h17" opacity=".65" />
          <path className="benefit-action" d="m108 41 3 8 8 3-8 3-3 8-3-8-8-3 8-3zM122 62l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" />
        </>
      )}
      {slide === 1 && (
        <>
          <path d="M56 47h32v21H56zM60 43h32v21M64 39h32v21" opacity=".65" />
          <path className="benefit-action" d="M105 44h14v24l-7-5-7 5z" />
        </>
      )}
      {slide === 2 && (
        <>
          <path d="M58 44c9-2 17 0 24 5v20c-7-5-15-7-24-5zM82 49c7-5 15-7 24-5v20c-9-2-17 0-24 5z" opacity=".7" />
          <path className="benefit-action" d="m107 61 4 4 8-9" />
        </>
      )}
      {slide === 3 && (
        <>
          <rect x="55" y="44" width="32" height="10" rx="2" opacity=".65" />
          <rect x="55" y="59" width="32" height="10" rx="2" opacity=".65" />
          <rect className="benefit-action" x="98" y="44" width="24" height="25" rx="3" strokeDasharray="4 3" />
          <path className="benefit-action" d="M110 51v11m-5.5-5.5h11" />
        </>
      )}
      {slide === 4 && (
        <>
          <circle cx="66" cy="50" r="5" opacity=".65" />
          <path d="M56 67c0-6 4-9 10-9s10 3 10 9" opacity=".65" />
          <circle className="benefit-action" cx="108" cy="50" r="5" />
          <path className="benefit-action" d="M98 67c0-6 4-9 10-9s10 3 10 9" />
          <path className="benefit-action" d="M84 55h6m-3-3v6" />
        </>
      )}
      {slide === 5 && (
        <>
          <path d="M58 42h35v27H58zM63 48h23M63 54h17M63 60h14" opacity=".65" />
          <path className="benefit-action" d="m101 66 1-6 14-14 5 5-14 14zM113 49l5 5" />
        </>
      )}
      {slide === 6 && (
        <>
          <path d="M55 45h20m-20 8h15m-15 8h18" opacity=".6" />
          <circle cx="106" cy="55" r="16" opacity=".35" />
          <circle cx="106" cy="55" r="11" opacity=".65" />
          <circle className="benefit-action" cx="106" cy="55" r="5" />
          <path className="benefit-action" d="M125 41v6m-3-3h6" />
        </>
      )}
    </svg>
  );
}

function LearningArtwork({
  text,
}: {
  text: {
    feature_title: string;
    feature_bookmarks: string;
    feature_bookmarks_detail: string;
    feature_courses: string;
    feature_courses_detail: string;
    feature_dashboard: string;
    feature_dashboard_detail: string;
    feature_social: string;
    feature_social_detail: string;
    feature_contribute: string;
    feature_contribute_detail: string;
    feature_doxys: string;
    feature_doxys_detail: string;
    feature_carousel: string;
  };
}) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [interacting, setInteracting] = useState(false);
  const slides = [
    { title: text.feature_title, detail: "" },
    { title: text.feature_bookmarks, detail: text.feature_bookmarks_detail },
    { title: text.feature_courses, detail: text.feature_courses_detail },
    { title: text.feature_dashboard, detail: text.feature_dashboard_detail },
    { title: text.feature_social, detail: text.feature_social_detail },
    { title: text.feature_contribute, detail: text.feature_contribute_detail },
    { title: text.feature_doxys, detail: text.feature_doxys_detail },
  ];

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPlaying(!preference.matches);
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (!playing || interacting) return;
    const timer = window.setInterval(
      () => setActiveSlide((slide) => (slide + 1) % slides.length),
      2000,
    );
    return () => window.clearInterval(timer);
  }, [playing, interacting, slides.length]);

  const slide = slides[activeSlide];
  return (
    <div
      className="relative z-10 flex h-full min-h-0 flex-col"
      role="region"
      aria-label={text.feature_carousel}
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocus={() => setInteracting(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false);
      }}
    >
      <div className="flex flex-1 items-center justify-center text-center" aria-live={playing && !interacting ? "off" : "polite"}>
        <article key={activeSlide} className="auth-mode-transition flex max-w-md flex-col items-center">
          <BenefitIllustration slide={activeSlide} />
          <h2 className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl xl:text-5xl">
            {slide.title}
          </h2>
          {slide.detail && (
            <p className="mt-4 max-w-sm text-base leading-7 text-white/80">
              {slide.detail}
            </p>
          )}
        </article>
      </div>

      <div className="flex items-center justify-center gap-1">
        {slides.map((item, index) => (
          <button
            key={item.title}
            type="button"
            aria-label={item.title}
            aria-current={activeSlide === index ? "true" : undefined}
            onClick={() => {
              setActiveSlide(index);
            }}
            className="group grid size-10 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span className={`h-2 rounded-full transition-all motion-reduce:transition-none ${activeSlide === index ? "w-7 bg-white" : "w-2 bg-white/50 group-hover:bg-white/80"}`} />
          </button>
        ))}
      </div>
    </div>
  );
}

function AuthSubmitButton({
  isSignUp,
  isSubmitting,
  loginFailed,
  loggedIn,
  text,
}: {
  isSignUp: boolean;
  isSubmitting: boolean;
  loginFailed: boolean;
  loggedIn: boolean;
  text: {
    registering: string;
    signing_in: string;
    signup_submit: string;
    submit: string;
    login_success: string;
    credentials_error: string;
  };
}) {
  const label = isSubmitting
    ? isSignUp
      ? text.registering
      : text.signing_in
    : isSignUp
      ? text.signup_submit
      : text.submit;

  return (
    <button
      type="submit"
      disabled={isSubmitting || loggedIn}
      className={`login-submit relative isolate h-14 w-full overflow-hidden rounded-full px-6 font-semibold text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--fmi-blue) focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-sky-300 ${
        loginFailed
          ? "login-submit-failed login-submit-shake"
          : loggedIn
            ? "login-submit-success"
            : "bg-(--fmi-blue) hover:brightness-110"
      }`}
    >
      {!loggedIn && (
        <span className={`login-label${loginFailed ? " login-label-failed" : ""}`}>
          {label}
        </span>
      )}
      {loginFailed && (
        <span className="login-error-slide login-error-visible" role="alert">
          <LockKeyhole aria-hidden="true" className="mr-2 size-4 shrink-0" />
          <span>{text.credentials_error}</span>
        </span>
      )}
      {loggedIn && (
        <span className="login-success-content" role="status">
          <Check aria-hidden="true" className="size-5" />
          {text.login_success}
        </span>
      )}
    </button>
  );
}

export default function Login() {
  const { lang } = useParams();
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");
  const [registered, setRegistered] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginFailed, setLoginFailed] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [errorPopup, setErrorPopup] = useState<{ field: AuthField } | null>(null);

  useEffect(() => {
    if (!registered && !loggedIn) return;

    const timer = window.setTimeout(() => {
      setIsSignUp(false);
      setRegistered(false);
      setLoggedIn(false);
      navigate(registered ? `/${lang}/login` : `/${lang}/studio`, { replace: true });
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [lang, navigate, loggedIn, registered]);

  useEffect(() => {
    if (!loginFailed) return;
    const timer = window.setTimeout(() => setLoginFailed(false), 2000);
    return () => window.clearTimeout(timer);
  }, [loginFailed]);

  useEffect(() => {
    if (!errorPopup) return;
    const timer = window.setTimeout(() => setErrorPopup(null), 2000);
    return () => window.clearTimeout(timer);
  }, [errorPopup]);

  if (!isLanguage(lang)) return null;

  const text = dictionaries[lang].login;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const errors: FieldErrors = {};
    let firstInvalid: HTMLInputElement | undefined;
    let firstInvalidName: AuthField | undefined;
    for (const field of formElement.querySelectorAll<HTMLInputElement>("input")) {
      if (field.validity.valid) continue;
      const name = field.name;
      if (name !== "name" && name !== "email" && name !== "password") continue;
      errors[name] = field.validity.valueMissing
        ? text.field_required
        : field.validity.typeMismatch
          ? text.email_invalid
          : text.field_invalid;
      if (!firstInvalid) {
        firstInvalid = field;
        firstInvalidName = name;
      }
    }
    setFieldErrors(errors);
    if (firstInvalid && firstInvalidName) {
      setErrorPopup({ field: firstInvalidName });
      firstInvalid.focus();
      return;
    }
    setErrorPopup(null);
    const form = new FormData(formElement);
    setIsSubmitting(true);
    setAuthError("");
    setRegistered(false);
    setLoggedIn(false);
    setLoginFailed(false);

    try {
      const response = await fetch(isSignUp ? "/api/register" : "/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isSignUp
            ? {
                name: String(form.get("name") ?? ""),
                email: String(form.get("email") ?? ""),
                password: String(form.get("password") ?? ""),
              }
            : {
                email: String(form.get("email") ?? ""),
                password: String(form.get("password") ?? ""),
              },
        ),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null) as { error?: unknown } | null;
        throw new Error(
          typeof body?.error === "string"
            ? body.error
            : isSignUp
              ? text.registration_error
              : text.login_error,
        );
      }

      if (isSignUp) {
        setRegistered(true);
      } else {
        setLoggedIn(true);
      }
    } catch (error) {
      if (isSignUp) {
        setAuthError(
          error instanceof Error ? error.message : text.registration_error,
        );
      } else {
        setLoginFailed(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchMode = () => {
    setIsSignUp((value) => !value);
    setSubmitted(false);
    setAuthError("");
    setRegistered(false);
    setLoggedIn(false);
    setFieldErrors({});
    setErrorPopup(null);
  };

  const clearFieldError = (field: AuthField) => {
    setErrorPopup((current) => current?.field === field ? null : current);
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  return (
    <main className="min-h-screen bg-background text-(--text-900) lg:grid lg:grid-cols-2 lg:gap-6 lg:p-6">
      <section className={`flex min-h-screen items-center justify-center px-6 py-12 sm:px-10 lg:min-h-[calc(100vh-3rem)] lg:px-14 xl:px-20 ${isSignUp ? "lg:order-2" : "lg:order-1"}`}>
        <div className="w-full max-w-md">
          <div
            key={isSignUp ? "register" : "sign-in"}
            className="auth-mode-transition"
          >
            <h1 className="text-center text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              {isSignUp ? text.signup_title : text.welcome_back}
            </h1>

            {registered ? (
              <div
                role="status"
                aria-live="polite"
                className="pop-in mt-8 flex min-h-52 flex-col items-center justify-center rounded-3xl border border-(--border) bg-(--fmi-accent) px-6 text-center shadow-lg"
              >
                <span className="grid size-14 place-items-center rounded-full bg-(--fmi-blue) text-2xl font-bold text-white" aria-hidden="true">
                  ✓
                </span>
                <p className="mt-4 text-lg font-semibold text-(--text-900)">
                  {text.registration_success}
                </p>
              </div>
            ) : (
              <>
                <div className="mt-8 grid grid-cols-2 gap-3">
                  {(["google", "microsoft"] as const).map((provider) => (
                    <button
                      key={provider}
                      type="button"
                      onClick={() => setSubmitted(true)}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-(--border) bg-(--fmi-accent) px-3 py-3 text-sm font-semibold text-(--text-800) transition hover:bg-(--navbar-gray) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--fmi-blue) dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 dark:focus-visible:ring-sky-400"
                    >
                      <ProviderMark provider={provider} />
                      {provider === "google" ? "Google" : "Microsoft"}
                    </button>
                  ))}
                </div>

                <div className="my-7 flex items-center gap-4 text-xs font-medium text-(--text-500) dark:text-slate-300">
                  <span className="h-px flex-1 bg-(--border)" />
                  {text.or_email}
                  <span className="h-px flex-1 bg-(--border)" />
                </div>

                <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
                  {isSignUp && (
                    <label className="relative flex flex-col gap-2 text-sm font-semibold text-(--text-800) dark:text-slate-100">
                      {text.name_label}
                      <input type="text" name="name" autoComplete="name" required maxLength={72} placeholder={text.name_placeholder} className={inputClass} aria-label={text.name_label} aria-invalid={!!fieldErrors.name} aria-describedby={fieldErrors.name ? "name-error" : undefined} onChange={() => clearFieldError("name")} />
                      <FieldError field="name" message={fieldErrors.name} visible={errorPopup?.field === "name"} />
                    </label>
                  )}

                  <label className="relative flex flex-col gap-2 text-sm font-semibold text-(--text-800) dark:text-slate-100">
                    {text.email_label}
                    <input type="email" name="email" autoComplete="email" required maxLength={72} placeholder={text.email_placeholder} className={inputClass} aria-label={text.email_label} aria-invalid={!!fieldErrors.email} aria-describedby={fieldErrors.email ? "email-error" : undefined} onChange={() => clearFieldError("email")} />
                    <FieldError field="email" message={fieldErrors.email} visible={errorPopup?.field === "email"} />
                  </label>

                  <label className="relative flex flex-col gap-2 text-sm font-semibold text-(--text-800) dark:text-slate-100">
                    {text.password_label}
                    <input
                      type="password"
                      name="password"
                      autoComplete={isSignUp ? "new-password" : "current-password"}
                      required
                      placeholder={text.password_placeholder}
                      className={inputClass}
                      aria-label={text.password_label}
                      aria-invalid={!!fieldErrors.password}
                      aria-describedby={fieldErrors.password ? "password-error" : undefined}
                      onChange={() => clearFieldError("password")}
                    />
                    <FieldError field="password" message={fieldErrors.password} visible={errorPopup?.field === "password"} />
                  </label>

                  {!isSignUp && (
                    <div className="flex justify-end">
                      <button type="button" className="text-sm font-semibold text-(--fmi-blue) hover:underline dark:text-sky-300">
                        {text.forgot_password}
                      </button>
                    </div>
                  )}

                  <AuthSubmitButton
                    isSignUp={isSignUp}
                    isSubmitting={isSubmitting}
                    loginFailed={loginFailed}
                    loggedIn={loggedIn}
                    text={text}
                  />

                  {authError && (
                    <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-700 dark:bg-red-950/40 dark:text-red-300">
                      {authError}
                    </p>
                  )}

                </form>

                <p className="mt-7 text-center text-sm text-(--text-600) dark:text-slate-300">
                  {isSignUp ? text.have_account : text.no_account}{" "}
                  <button type="button" onClick={switchMode} className="font-semibold text-(--fmi-blue) hover:underline dark:text-sky-300">
                    {isSignUp ? text.sign_in : text.sign_up}
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      <aside className={`relative hidden aspect-square max-h-[calc(100vh-3rem)] w-full flex-col justify-center overflow-hidden rounded-[2rem] bg-(--fmi-blue) p-10 pb-4 text-white lg:flex lg:self-center ${isSignUp ? "lg:order-1" : "lg:order-2"} xl:p-14 xl:pb-5`}>
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-80">
          <span className="absolute inset-0 rounded-full border-[2px] border-white/[0.12]" />
          <span className="absolute inset-8 rounded-full border-[18px] border-white/[0.07]" />
          <span className="absolute inset-16 rounded-full border border-white/[0.16]" />
          <span className="absolute inset-[5.5rem] rounded-full border-[10px] border-white/[0.05]" />
          <span className="absolute inset-[7.5rem] rounded-full border border-white/[0.12]" />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-24 size-72">
          <span className="absolute inset-0 rounded-full border-[2px] border-white/[0.12]" />
          <span className="absolute inset-7 rounded-full border-[14px] border-white/[0.07]" />
          <span className="absolute inset-14 rounded-full border border-white/[0.16]" />
          <span className="absolute inset-[5.25rem] rounded-full border-[9px] border-white/[0.05]" />
          <span className="absolute inset-[7rem] rounded-full border border-white/[0.12]" />
        </div>
        <LearningArtwork text={text} />
      </aside>
    </main>
  );
}
