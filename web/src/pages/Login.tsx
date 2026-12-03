import { useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import { dictionaries, isLanguage } from "@/i18n";

const inputClass =
  "w-full rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-white placeholder:text-white/50 transition-colors focus:border-white focus:outline-none focus:ring-2 focus:ring-white/40";

const linkClass =
  "font-semibold text-white underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white";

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
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-16 text-(--text-900)">
      <section className="w-full max-w-md rounded-[2rem] bg-(--fmi-blue) p-8 text-white shadow-lg sm:p-10">
        <h1 className="mb-8 text-3xl leading-tight font-normal tracking-tight text-balance sm:text-4xl">
          {isSignUp ? text.signup_title : text.title}
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {isSignUp && (
            <label className="flex flex-col gap-2 text-sm font-semibold text-white/90">
              {text.name_label}
              <input
                type="text"
                name="name"
                autoComplete="name"
                required
                placeholder={text.name_placeholder}
                className={inputClass}
              />
            </label>
          )}

          <label className="flex flex-col gap-2 text-sm font-semibold text-white/90">
            {text.email_label}
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              placeholder={text.email_placeholder}
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-semibold text-white/90">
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
              <button
                type="button"
                className="text-sm font-semibold text-white/80 underline decoration-white/40 underline-offset-4 transition-colors hover:text-white"
              >
                {text.forgot_password}
              </button>
            </div>
          )}

          <button
            type="submit"
            className="rounded-4xl bg-white px-6 py-3.5 font-semibold text-(--fmi-blue) transition-opacity hover:opacity-90"
          >
            {isSignUp ? text.signup_submit : text.submit}
          </button>

          {submitted && (
            <p role="status" className="rounded-2xl bg-white/10 px-4 py-3 text-sm leading-relaxed text-white/90">
              {text.mock_notice}
            </p>
          )}
        </form>

        <p className="mt-8 text-center text-sm text-white/85">
          {isSignUp ? text.have_account : text.no_account}{" "}
          <button type="button" onClick={switchMode} className={linkClass}>
            {isSignUp ? text.sign_in : text.sign_up}
          </button>
        </p>
      </section>
    </main>
  );
}
