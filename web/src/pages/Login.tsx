import { useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import { dictionaries, isLanguage } from "@/i18n";

const inputClass =
  "w-full rounded-2xl border border-(--border) bg-(--background) px-4 py-3 text-(--text-900) placeholder:text-(--text-500) transition-colors focus:border-(--fmi-blue) focus:outline-none focus:ring-2 focus:ring-(--fmi-blue)/20 dark:bg-slate-900 dark:placeholder:text-slate-400 dark:focus:border-sky-400 dark:focus:ring-sky-400/30";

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

function LearningArtwork() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      fill="none"
      viewBox="0 0 720 800"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="auth-weave" width="92" height="92" patternUnits="userSpaceOnUse">
          <path d="M0 0h92M0 46h92M0 92h92M0 0v92M46 0v92M92 0v92" stroke="white" strokeOpacity=".11" strokeWidth="1" />
          <path d="m0 0 46 46L92 0M0 92l46-46 46 46" stroke="white" strokeOpacity=".15" strokeWidth="1.2" />
          <path d="m46 30 16 16-16 16-16-16 16-16Z" fill="white" fillOpacity=".06" />
          <path d="m14 14 18 18m46 28 18 18" stroke="#A5D7FF" strokeOpacity=".24" strokeWidth="2" />
        </pattern>
        <linearGradient id="auth-wash" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="white" stopOpacity=".08" />
          <stop offset="1" stopColor="#001B48" stopOpacity=".16" />
        </linearGradient>
      </defs>
      <rect width="720" height="800" fill="url(#auth-wash)" />
      <rect width="720" height="800" fill="url(#auth-weave)" />
    </svg>
  );
}

export default function Login() {
  const { lang } = useParams();
  const [isSignUp, setIsSignUp] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isLanguage(lang)) return null;

  const text = dictionaries[lang].login;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  const switchMode = () => {
    setIsSignUp((value) => !value);
    setSubmitted(false);
  };

  return (
    <main className="min-h-screen bg-background text-(--text-900) lg:grid lg:grid-cols-2 lg:gap-6 lg:p-6">
      <section className={`flex min-h-screen items-center justify-center px-6 py-12 sm:px-10 lg:min-h-[calc(100vh-3rem)] lg:px-14 xl:px-20 ${isSignUp ? "lg:order-2" : "lg:order-1"}`}>
        <div className="w-full max-w-md">
          <h1 className="text-center text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            {isSignUp ? text.signup_title : text.welcome_back}
          </h1>
          <p className="mt-3 text-center text-sm text-(--text-600) dark:text-slate-300">{text.auth_description}</p>

          <div className="mt-8 grid grid-cols-2 gap-3">
            {(["google", "microsoft"] as const).map((provider) => (
              <button
                key={provider}
                type="button"
                onClick={() => setSubmitted(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-(--border) bg-(--fmi-accent) px-3 py-3 text-sm font-semibold text-(--text-800) transition hover:bg-(--navbar-gray) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--fmi-blue) dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 dark:focus-visible:ring-sky-400"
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

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {isSignUp && (
              <label className="flex flex-col gap-2 text-sm font-semibold text-(--text-800) dark:text-slate-100">
                {text.name_label}
                <input type="text" name="name" autoComplete="name" required placeholder={text.name_placeholder} className={inputClass} />
              </label>
            )}

            <label className="flex flex-col gap-2 text-sm font-semibold text-(--text-800) dark:text-slate-100">
              {text.email_label}
              <input type="email" name="email" autoComplete="email" required placeholder={text.email_placeholder} className={inputClass} />
            </label>

            <label className="flex flex-col gap-2 text-sm font-semibold text-(--text-800) dark:text-slate-100">
              {text.password_label}
              <input
                type="password"
                name="password"
                autoComplete={isSignUp ? "new-password" : "current-password"}
                required
                placeholder={text.password_placeholder}
                className={inputClass}
              />
            </label>

            {!isSignUp && (
              <div className="flex justify-end">
                <button type="button" className="text-sm font-semibold text-(--fmi-blue) hover:underline dark:text-sky-300">
                  {text.forgot_password}
                </button>
              </div>
            )}

            <button type="submit" className="rounded-full bg-(--fmi-blue) px-6 py-3.5 font-semibold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--fmi-blue) focus-visible:ring-offset-2 dark:focus-visible:ring-sky-300">
              {isSignUp ? text.signup_submit : text.submit}
            </button>

            {submitted && (
              <p role="status" className="rounded-xl bg-(--navbar-gray) px-4 py-3 text-sm leading-relaxed text-(--text-700) dark:bg-slate-800 dark:text-slate-100">
                {text.mock_notice}
              </p>
            )}
          </form>

          <p className="mt-7 text-center text-sm text-(--text-600) dark:text-slate-300">
            {isSignUp ? text.have_account : text.no_account}{" "}
            <button type="button" onClick={switchMode} className="font-semibold text-(--fmi-blue) hover:underline dark:text-sky-300">
              {isSignUp ? text.sign_in : text.sign_up}
            </button>
          </p>
        </div>
      </section>

      <aside className={`relative hidden min-h-[calc(100vh-3rem)] flex-col justify-between overflow-hidden rounded-[2rem] bg-(--fmi-blue) p-12 text-white lg:flex ${isSignUp ? "lg:order-1" : "lg:order-2"} xl:p-16`}>
        <LearningArtwork />
      </aside>
    </main>
  );
}
