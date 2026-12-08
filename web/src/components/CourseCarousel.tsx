import { useEffect, useRef, useState } from "react";
import { ArrowRight, Bookmark, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { MosaicItem } from "@/components/mosaicLayout";
import { useBookmarks } from "@/data/bookmarks";
import { dictionaries, type Language } from "@/i18n";

const AUTOPLAY_MS = 6500;

// Flat shades of the site blue, so every slide feels different without leaving the palette.
const backdrops = [
  "bg-(--fmi-blue)",
  "bg-[color-mix(in_srgb,var(--fmi-blue)_84%,black)]",
  "bg-[color-mix(in_srgb,var(--fmi-blue)_88%,white)]",
];

const arrowClass =
  "pointer-events-auto grid size-12 place-items-center rounded-full bg-black/25 text-white backdrop-blur-sm transition-[background-color,scale] hover:bg-black/40 active:scale-95";

export default function CourseCarousel({
  items,
  language,
  title,
}: {
  items: MosaicItem[];
  language: Language;
  title: string;
}) {
  const text = dictionaries[language].courses;
  const bookmarks = useBookmarks();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<number | null>(null);
  const count = items.length;
  const current = Math.min(index, count - 1);

  const go = (target: number) => setIndex(((target % count) + count) % count);

  useEffect(() => {
    if (paused || count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // keyed on `current`, so any manual change restarts the countdown
    const timer = window.setTimeout(() => setIndex((current + 1) % count), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [current, count, paused]);

  return (
    <section
      aria-label={title}
      aria-roledescription="carousel"
      className="relative w-full overflow-hidden rounded-[2rem] text-white shadow-lg"
      onBlur={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") go(current - 1);
        if (event.key === "ArrowRight") go(current + 1);
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchEnd={(event) => {
        const start = touchStart.current;
        touchStart.current = null;
        if (start === null) return;
        const delta = event.changedTouches[0].clientX - start;
        if (Math.abs(delta) > 50) go(current + (delta < 0 ? 1 : -1));
      }}
      onTouchStart={(event) => {
        touchStart.current = event.touches[0].clientX;
      }}
    >
      <div className="relative h-[26rem] sm:h-[30rem] lg:h-[34rem]">
        {items.map((item, i) => {
          const { slug } = item;
          const active = i === current;
          const saved = slug !== undefined && bookmarks.has(slug);
          return (
            <article
              aria-hidden={!active}
              aria-label={`${i + 1} / ${count}`}
              aria-roledescription="slide"
              className={`absolute inset-0 isolate flex flex-col justify-end overflow-hidden px-6 pt-20 pb-20 transition-opacity duration-700 sm:px-20 sm:pb-24 lg:px-24 ${backdrops[i % backdrops.length]} ${
                active ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
              inert={!active}
              key={item.key}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-32 -right-24 -z-10 size-[34rem] rounded-full border-[70px] border-white/[0.07]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-8 -bottom-40 -z-10 size-[26rem] rounded-full border border-white/15"
              />

              <div className="flex max-w-2xl flex-col gap-4">
                <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                  <span className="rounded-full bg-white px-3 py-1 text-(--fmi-blue)">{title}</span>
                  {item.meta && <span className="rounded-full bg-white/15 px-3 py-1 backdrop-blur-sm">{item.meta}</span>}
                </span>
                <h2 className="text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                  {item.title}
                </h2>
                {item.description && item.description !== item.meta && (
                  <p className="line-clamp-3 max-w-xl text-lg leading-relaxed text-white/80">{item.description}</p>
                )}
                {slug && (
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <Link
                      className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-(--fmi-blue) shadow-md transition-[scale,opacity] hover:opacity-90 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      to={`/${language}/courses/${slug}`}
                    >
                      {text.featuredOpen}
                      <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                    <button
                      aria-pressed={saved}
                      className={`inline-flex items-center gap-2 rounded-full px-5 py-3 font-semibold backdrop-blur-sm transition-[background-color,scale] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                        saved ? "bg-white/90 text-(--fmi-blue)" : "bg-white/15 hover:bg-white/25"
                      }`}
                      onClick={() => bookmarks.toggle(slug)}
                      type="button"
                    >
                      <Bookmark aria-hidden="true" className={`size-4 ${saved ? "fill-current" : ""}`} />
                      {saved ? text.featuredSaved : text.featuredSave}
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {count > 1 && (
        <>
          <div className="pointer-events-none absolute inset-y-0 left-0 hidden items-center pl-4 sm:flex">
            <button aria-label={text.featuredPrevious} className={arrowClass} onClick={() => go(current - 1)} type="button">
              <ChevronLeft aria-hidden="true" size={22} />
            </button>
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden items-center pr-4 sm:flex">
            <button aria-label={text.featuredNext} className={arrowClass} onClick={() => go(current + 1)} type="button">
              <ChevronRight aria-hidden="true" size={22} />
            </button>
          </div>
          <div className="absolute inset-x-0 bottom-6 flex items-center justify-center gap-2">
            {items.map((item, i) => (
              <button
                aria-current={i === current ? "true" : undefined}
                aria-label={text.featuredGoTo.replace("{name}", item.title)}
                className="group grid h-6 place-items-center px-0.5"
                key={item.key}
                onClick={() => go(i)}
                type="button"
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    i === current ? "w-7 bg-white" : "w-2 bg-white/40 group-hover:bg-white/70"
                  }`}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
