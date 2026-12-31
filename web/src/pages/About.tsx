import { Link, useParams } from "react-router-dom";
import { Code, FileText, Folder, NotebookPen } from "lucide-react";
import Reveal, { CountUp } from "@/components/Reveal";
import StoryTrail, { type Chapter } from "@/components/StoryTrail";
import { courses, lessons } from "@/data/courseCatalog";
import { dictionaries, isLanguage } from "@/i18n";

// The mess the site sorts out: loose files around the title, with the story trail starting below them.
const looseFiles = [
  { icon: FileText, name: "curs_final_v2(3).pdf", size: "2.4 MB", tint: "var(--fmi-logo-page-1)", className: "top-32 left-[6%] -rotate-8" },
  { icon: Folder, name: "lab_07 - Copy", size: "18 MB", tint: "var(--fmi-light-blue)", className: "top-28 right-[7%] rotate-6 sm:top-40" },
  { icon: NotebookPen, name: "IMG_4821.jpg", size: "3.1 MB", tint: "var(--fmi-logo-page-4)", className: "top-[48%] left-[3%] rotate-5 max-lg:hidden" },
  { icon: Code, name: "main_OLD.cpp", size: "12 KB", tint: "var(--fmi-logo-page-2)", className: "top-[54%] right-[3%] -rotate-6 max-lg:hidden" },
  { icon: FileText, name: "subiecte???.docx", size: "840 KB", tint: "var(--fmi-light-blue)", className: "bottom-24 left-[12%] rotate-3 max-sm:hidden" },
  { icon: Folder, name: "New folder (5)", size: "0 KB", tint: "var(--fmi-logo-page-3)", className: "bottom-32 right-[12%] -rotate-3 max-sm:hidden" },
];

export default function About() {
  const { lang } = useParams();
  if (!isLanguage(lang)) return null;

  const dict = dictionaries[lang];
  const text = dict.about;
  const story = text.story;
  const stats = [
    { value: courses.length, label: dict.home.stat_courses },
    { value: lessons.filter((lesson) => lesson.language === lang).length, label: dict.home.stat_lessons },
    { value: Object.keys(dictionaries).length, label: dict.home.stat_languages },
  ];

  const chapters: Chapter[] = [
    {
      id: "origin",
      ...story.origin,
      extra: <Figure caption={story.image_caption} />,
    },
    {
      id: "mission",
      title: text.mission_title,
      paragraphs: [text.mission_description, ...story.mission_paragraphs],
      extra: (
        <Reveal>
          <figure className="-rotate-1 rounded-[2rem] border border-(--border) bg-(--fmi-accent) px-7 py-12 shadow-xl sm:px-10 sm:py-16">
            <blockquote className="text-4xl leading-[1.1] tracking-tight text-balance sm:text-5xl">
              {story.quote}
            </blockquote>
            <figcaption className="mt-6 font-mono text-sm tracking-widest text-(--fmi-blue) uppercase dark:text-(--fmi-light-blue)">
              {story.quote_author}
            </figcaption>
          </figure>
        </Reveal>
      ),
    },
    {
      id: "journey",
      ...story.journey,
      extra: (
        <ol className="space-y-6">
          {story.timeline.map((event, i) => (
            <li key={event.date} className={["", "sm:ml-10", "sm:ml-20"][i % 3]}>
              <Reveal>
                <div className="rounded-[1.5rem] border-2 border-dotted border-(--fmi-light-blue) bg-(--fmi-accent) p-6">
                  <p className="text-4xl font-semibold tracking-tight text-(--fmi-blue) dark:text-(--fmi-light-blue)">
                    {event.date}
                  </p>
                  <h3 className="mt-2 text-xl font-semibold tracking-tight">{event.title}</h3>
                  <p className="mt-2 leading-relaxed text-(--text-600)">{event.description}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      ),
    },
    {
      id: "library",
      title: text.materials_title,
      paragraphs: [text.materials_description, ...story.library_paragraphs],
      extra: (
        <div className="grid grid-cols-1 gap-6 rounded-[1.5rem] border border-(--border) bg-(--fmi-accent) p-7 text-center sm:grid-cols-3 sm:p-9">
          {stats.map((stat) => (
            <div key={stat.label}>
              <p className="text-4xl font-semibold tracking-tight">
                <CountUp value={stat.value} />
              </p>
              <p className="mt-2 text-sm leading-relaxed text-(--text-600)">{stat.label}</p>
            </div>
          ))}
        </div>
      ),
    },
    {
      id: "principles",
      title: text.principles_title,
      paragraphs: story.principles_paragraphs,
      extra: (
        <ul className="border-t border-(--border)">
          {text.principles.map((principle, i) => (
            <li key={principle} className="flex gap-6 border-b border-(--border) py-6">
              <span className="pt-1 font-mono text-sm tracking-widest text-(--fmi-blue) dark:text-(--fmi-light-blue)">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="text-lg leading-relaxed text-(--text-600)">{principle}</p>
            </li>
          ))}
        </ul>
      ),
    },
    { id: "next", ...story.next },
  ];

  return (
    <main className="min-h-screen bg-background text-(--text-900)">
      <header className="relative flex min-h-svh max-sm:min-h-[75svh] flex-col items-center justify-center px-6 pt-44 pb-10 text-center max-lg:pt-64">
        <div aria-hidden="true" className="pointer-events-none select-none">
          {looseFiles.map((file, i) => (
            <div key={file.name} className={`absolute ${file.className}`}>
              <div
                className="relative motion-safe:animate-[drift_6s_ease-in-out_infinite_alternate]"
                style={{ "--tint": file.tint, animationDelay: `${i * -1.7}s` } as React.CSSProperties}
              >
                {/* second sheet peeking out, so each card reads as a pile */}
                <div className="absolute inset-0 rotate-4 rounded-2xl border border-(--border) bg-(--fmi-accent) opacity-60" />
                <div className="relative flex items-center gap-3 rounded-2xl border border-(--border) bg-(--fmi-accent) py-3 pr-5 pl-3 text-left shadow-xl">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-(--tint)/15 text-(--tint)">
                    <file.icon className="size-5" />
                  </span>
                  <span className="font-mono">
                    <span className="block text-xs font-semibold text-(--text-800)">{file.name}</span>
                    <span className="mt-1 block text-[0.65rem] text-(--text-500)">{file.size}</span>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <h1 className="hero-fade mt-auto max-w-4xl text-6xl leading-[0.98] font-normal tracking-tight text-balance sm:text-8xl">
          {text.title}
        </h1>
        <p className="hero-fade mt-8 max-w-xl text-xl leading-relaxed text-(--text-600)">{text.description}</p>
        <a
          href="#origin"
          className="hero-fade mt-auto pt-16 text-sm font-semibold text-(--text-600) transition-colors hover:text-(--fmi-blue) dark:hover:text-(--fmi-light-blue)"
        >
          {story.scroll_prompt}
        </a>
      </header>

      <StoryTrail chapters={chapters} label={story.contents} />

      <section className="mb-4 px-3 pb-16 sm:mb-6 sm:px-5">
        <Reveal className="mx-auto flex max-w-5xl flex-col items-center rounded-[2rem] border-2 border-dotted border-(--fmi-light-blue) px-5 py-14 text-center sm:px-10 sm:py-20">
          <h2 className="mx-auto max-w-3xl text-4xl leading-[1.05] font-normal tracking-tight text-balance sm:text-5xl">
            {dict.contribute.title}
          </h2>
          <Link
            to={`/${lang}/contribute`}
            className="mt-8 inline-flex rounded-4xl bg-(--fmi-blue) px-7 py-4 font-semibold text-white transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.97]"
          >
            {dict.contribute.preview_link}
          </Link>
        </Reveal>
      </section>
    </main>
  );
}

// Image placeholder: swap the inner div for an <img> with real alt text once there is a photo.
function Figure({ caption }: { caption: string }) {
  return (
    <Reveal>
      <figure>
        <div aria-hidden="true" className="aspect-video rounded-[1.5rem] border border-dashed border-(--border) bg-(--fmi-accent)" />
        <figcaption className="mt-3 text-sm text-(--text-500)">{caption}</figcaption>
      </figure>
    </Reveal>
  );
}
