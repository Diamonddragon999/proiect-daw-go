import { Link, useLocation } from "react-router-dom";
import BackgroundArtwork from "@/components/BackgroundArtwork";
import { dictionaries, isLanguage } from "@/i18n";

export default function NotFound() {
  const { pathname } = useLocation();
  const pathLanguage = pathname.split("/")[1];
  const language = isLanguage(pathLanguage) ? pathLanguage : "en";
  const text = dictionaries[language].notFound;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 text-foreground">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 opacity-70">
          <BackgroundArtwork variant="course-pattern" patternIndex={0} />
        </div>
        <div className="absolute inset-0 -scale-x-100 opacity-70">
          <BackgroundArtwork variant="course-pattern" patternIndex={5} />
        </div>
      </div>

      <section className="relative z-10 max-w-lg text-center">
        <h1 className="text-4xl font-normal tracking-tight sm:text-5xl">{text.title}</h1>
        <p className="mt-3 text-base text-(--text-600)">{text.description}</p>
        <Link
          to={`/${language}`}
          className="mt-8 inline-flex rounded-full bg-(--fmi-blue) px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fmi-blue)"
        >
          {text.home}
        </Link>
      </section>
    </main>
  );
}
