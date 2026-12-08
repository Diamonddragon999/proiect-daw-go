import { Link, useParams } from "react-router-dom";
import BackgroundArtwork from "@/components/BackgroundArtwork";
import Reveal from "@/components/Reveal";
import { dictionaries, isLanguage } from "@/i18n";

export default function Contribute() {
  const { lang } = useParams();
  if (!isLanguage(lang)) return null;

  const text = dictionaries[lang].contribute;

  return (
    <main className="min-h-screen bg-background text-(--text-900)">
      <section className="relative isolate overflow-hidden bg-(--fmi-blue) px-6 pt-32 pb-14 text-center text-white selection:bg-white selection:text-black sm:pt-36 sm:pb-16">
        <BackgroundArtwork variant="social-rings" />
        <h1 className="hero-fade mx-auto max-w-4xl text-5xl leading-[1.1] font-normal tracking-tight text-balance lg:text-6xl">
          {text.title}
        </h1>
      </section>

      <section className="px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mx-auto mb-14 max-w-3xl text-center">
            <p className="text-xl leading-relaxed text-(--text-600)">{text.description}</p>
          </Reveal>
          <Reveal className="mb-12 max-w-3xl">
            <p className="mb-4 text-sm font-semibold tracking-[0.16em] text-(--text-500)">{text.ways_title}</p>
            <h2 className="text-4xl leading-[1.05] font-normal tracking-tight text-balance sm:text-5xl">
              {text.preview_title}
            </h2>
          </Reveal>
          <div className="grid gap-5 md:grid-cols-3 sm:gap-7">
            {text.ways.map((way, i) => (
              <Reveal key={way.title} delay={i * 100} className="flex">
                <article className="flex min-h-64 w-full flex-col rounded-[1.5rem] border border-(--border) bg-(--fmi-accent) p-7 transition-[border-color] duration-150 hover:border-(--fmi-blue) sm:p-8">
                  <span className="mb-8 font-mono text-sm tracking-widest text-(--fmi-blue) dark:text-(--fmi-light-blue)">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mb-3 text-xl font-semibold tracking-tight sm:text-2xl">{way.title}</h3>
                  <p className="leading-relaxed text-(--text-600)">{way.description}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 pb-20 sm:pb-28">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mb-12 max-w-3xl">
            <h2 className="text-4xl leading-[1.05] font-normal tracking-tight text-balance sm:text-5xl">
              {text.how_title}
            </h2>
          </Reveal>
          <ol className="grid gap-8 border-t border-(--border) pt-8 md:grid-cols-3 md:gap-10">
            {text.steps.map((step, i) => (
              <Reveal key={step} delay={i * 100}>
                <li>
                  <span className="mb-4 block font-mono text-sm tracking-widest text-(--fmi-blue) dark:text-(--fmi-light-blue)">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="text-lg leading-relaxed text-(--text-600)">{step}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-3 pb-16 sm:px-5">
        <Reveal className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-(--fmi-blue) px-6 py-12 text-white sm:px-12 sm:py-16">
          <BackgroundArtwork variant="social-rings" />
          <div className="relative z-10 max-w-3xl">
            <h2 className="mb-4 text-3xl leading-tight font-normal tracking-tight sm:text-4xl">
              {text.guidelines_title}
            </h2>
            <p className="text-lg leading-relaxed text-white/80">{text.guidelines}</p>
          </div>
        </Reveal>

        {/* debug buttons, kept as they were */}
        <div className="mx-auto mt-10 flex max-w-6xl flex-wrap gap-4 px-3 sm:px-0">
          <Link
            to={`/${lang}/studio/editor`}
            className="rounded-4xl bg-white px-6 py-3.5 font-semibold text-(--fmi-blue) ring-1 ring-inset ring-white/30 transition-opacity hover:opacity-90"
          >
            {text.open_editor}
          </Link>
          <Link
            to={`/${lang}/studio`}
            className="text-sm font-semibold text-(--text-600) underline decoration-(--border) underline-offset-4 transition-colors hover:text-(--text-900)"
          >
            {text.creator_dashboard}
          </Link>
          <Link
            to={`/${lang}/courses`}
            className="rounded-4xl bg-(--fmi-blue) px-6 py-3.5 font-semibold text-white transition-opacity hover:opacity-90"
          >
            {text.courses_link}
          </Link>
          <a
            href="https://github.com/Diamonddragon999/proiect-daw-go"
            target="_blank"
            rel="noreferrer"
            className="rounded-4xl border border-(--border) bg-(--fmi-accent) px-6 py-3.5 font-semibold text-(--text-900) transition-colors hover:bg-(--navbar-gray)"
          >
            {text.repository_link}
          </a>
        </div>
      </section>
    </main>
  );
}
