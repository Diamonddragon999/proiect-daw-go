import { Link, useParams } from "react-router-dom";
import BackgroundArtwork from "@/components/BackgroundArtwork";
import Reveal, { CountUp } from "@/components/Reveal";
import { courses, lessons } from "@/data/courseCatalog";
import { dictionaries, isLanguage } from "@/i18n";

export default function About() {
  const { lang } = useParams();
  if (!isLanguage(lang)) return null;

  const dict = dictionaries[lang];
  const text = dict.about;
  const stats = [
    { value: courses.length, label: dict.home.stat_courses },
    { value: lessons.filter((lesson) => lesson.language === lang).length, label: dict.home.stat_lessons },
    { value: Object.keys(dictionaries).length, label: dict.home.stat_languages },
  ];

  return (
    <main className="min-h-screen bg-background text-(--text-900)">
      <section className="relative isolate overflow-hidden bg-(--fmi-blue) px-6 pt-32 pb-14 text-center text-white selection:bg-white selection:text-black sm:pt-36 sm:pb-16">
        <BackgroundArtwork variant="social-rings" />
        <h1 className="hero-fade mx-auto max-w-4xl text-5xl leading-[1.1] font-normal tracking-tight text-balance lg:text-6xl">
          {text.title}
        </h1>
      </section>

      <section className="px-6 pt-16 sm:pt-20">
        <Reveal className="mx-auto mb-12 max-w-3xl text-center">
          <p className="text-xl leading-relaxed text-(--text-600)">{text.description}</p>
        </Reveal>
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 border-b border-(--border) pb-10 text-center sm:grid-cols-3">
          {stats.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 80} className="last:col-span-2 last:justify-self-center sm:last:col-span-1">
              <p className="text-3xl font-semibold tracking-tight sm:text-4xl">
                <CountUp value={stat.value} />
              </p>
              <p className="mx-auto mt-2 max-w-[24ch] text-sm leading-relaxed text-(--text-600)">{stat.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-6 py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2 sm:gap-7">
          {[
            { title: text.mission_title, body: text.mission_description },
            { title: text.materials_title, body: text.materials_description },
          ].map((item, i) => (
            <Reveal key={item.title} delay={i * 100} className="flex">
              <article className="flex w-full flex-col rounded-[1.5rem] border border-(--border) bg-(--fmi-accent) p-7 transition-[border-color] duration-150 hover:border-(--fmi-blue) sm:p-9">
                <h2 className="mb-4 text-2xl font-semibold tracking-tight sm:text-3xl">{item.title}</h2>
                <p className="text-lg leading-relaxed text-(--text-600)">{item.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-6 pb-20 sm:pb-28">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mb-12 max-w-3xl">
            <h2 className="text-4xl leading-[1.05] font-normal tracking-tight text-balance sm:text-5xl">
              {text.principles_title}
            </h2>
          </Reveal>
          <ul className="grid gap-8 border-t border-(--border) pt-8 md:grid-cols-3 md:gap-10">
            {text.principles.map((principle, i) => (
              <Reveal key={principle} delay={i * 100}>
                <li className="list-none">
                  <span className="mb-4 block font-mono text-sm tracking-widest text-(--fmi-blue) dark:text-(--fmi-light-blue)">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="text-lg leading-relaxed text-(--text-600)">{principle}</p>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="mb-4 px-3 pb-16 sm:mb-6 sm:px-5">
        <Reveal className="relative isolate mx-auto flex min-h-[22rem] max-w-7xl flex-col items-center justify-center overflow-hidden rounded-[2rem] bg-(--fmi-blue) px-5 py-14 text-center text-white sm:px-10 sm:py-20">
          <BackgroundArtwork variant="social-rings" />
          <h2 className="relative z-10 mx-auto max-w-3xl text-4xl leading-[1.05] font-normal tracking-tight text-balance sm:text-5xl">
            {dict.contribute.title}
          </h2>
          <Link
            to={`/${lang}/contribute`}
            className="relative z-10 mt-8 inline-flex rounded-4xl bg-white px-7 py-4 font-semibold text-(--fmi-blue) transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.97]"
          >
            {dict.contribute.preview_link}
          </Link>
        </Reveal>
      </section>
    </main>
  );
}
