import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Reveal from "@/components/Reveal";
import { buildStoryPath } from "@/components/storyPath";

export type Chapter = { id: string; title: string; paragraphs: string[]; extra?: ReactNode };

export default function StoryTrail({ chapters, label }: { chapters: Chapter[]; label: string }) {
  const canvas = useRef<HTMLDivElement>(null);
  const reveal = useRef<SVGPathElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  const [trail, setTrail] = useState({ d: "", width: 0, height: 0 });
  const [active, setActive] = useState(0);
  const maskId = useId();

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const measure = () => {
      const stops = [...el.querySelectorAll<HTMLElement>("[data-chapter]")].map((section) => {
        const node = section.querySelector<HTMLElement>("[data-node]")!;
        return {
          x: section.offsetLeft + node.offsetLeft + node.offsetWidth / 2,
          y: section.offsetTop + node.offsetTop + node.offsetHeight / 2,
          bottom: section.offsetTop + section.offsetHeight,
        };
      });
      const width = el.offsetWidth;
      const height = el.offsetHeight;
      setTrail({ d: buildStoryPath(width, height, stops), width, height });
    };
    // also fires once on observe, and again when fonts or a language switch change the height
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [chapters.length]);

  useEffect(() => {
    const el = canvas.current;
    const path = reveal.current;
    if (!el || !path || !trail.d) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const length = path.getTotalLength();
    let frame = 0;

    const draw = () => {
      frame = 0;
      const reading = window.innerHeight * 0.6 - el.getBoundingClientRect().top;
      const sections = [...el.querySelectorAll<HTMLElement>("[data-chapter]")];
      setActive(Math.max(0, sections.filter((section) => section.offsetTop <= reading).length - 1));
      if (still) return;

      let low = 0;
      let high = length;
      for (let i = 0; i < 20; i++) {
        const middle = (low + high) / 2;
        if (path.getPointAtLength(middle).y < reading) low = middle;
        else high = middle;
      }
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = `${length - low}`;
      const point = path.getPointAtLength(low);
      if (marker.current) {
        marker.current.style.transform = `translate(${point.x}px, ${point.y}px)`;
        marker.current.style.opacity = reading > 0 && reading < trail.height ? "1" : "0";
      }
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(draw);
    };

    draw();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [trail]);

  const dots = {
    d: trail.d,
    fill: "none",
    strokeLinecap: "round" as const,
    style: { strokeWidth: "var(--story-dot)", strokeDasharray: "0 var(--story-dot-gap)" },
  };

  return (
    <div className="overflow-x-clip">
      <div ref={canvas} className="relative mx-auto max-w-6xl px-6 pt-32 pb-40">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 text-(--fmi-blue) dark:text-(--fmi-light-blue)"
          width={trail.width}
          height={trail.height}
        >
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={trail.width} height={trail.height}>
            <path ref={reveal} d={trail.d} fill="none" stroke="white" strokeWidth="24" />
          </mask>
          <path {...dots} stroke="currentColor" opacity="0.2" />
          <path {...dots} stroke="currentColor" mask={`url(#${maskId})`} />
        </svg>

        <div
          ref={marker}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-10 opacity-0 motion-reduce:hidden"
        >
          <span className="absolute -top-3 -left-3 size-6 rounded-full bg-(--fmi-light-blue) opacity-60 motion-safe:animate-ping" />
          <span className="absolute -top-2 -left-2 size-4 rounded-full bg-(--fmi-blue) ring-4 ring-(--fmi-light-blue)" />
        </div>

        <article className="space-y-(--story-gap)">
          {chapters.map((chapter, i) => {
            const flipped = i % 2 === 1;
            const number = String(i + 1).padStart(2, "0");
            return (
              <section
                key={chapter.id}
                id={chapter.id}
                data-chapter=""
                aria-labelledby={`${chapter.id}-title`}
                className="relative scroll-mt-28"
              >
                <div
                  data-node=""
                  aria-hidden="true"
                  className={`absolute top-0 left-0 -ml-4 flex size-8 items-center justify-center rounded-full border-2 bg-background font-mono text-xs transition-colors duration-500 lg:-ml-8 lg:size-16 lg:text-base ${
                    flipped ? "lg:left-[18%]" : "lg:left-[82%]"
                  } ${
                    i <= active
                      ? "border-(--fmi-blue) text-(--fmi-blue) dark:border-(--fmi-light-blue) dark:text-(--fmi-light-blue)"
                      : "border-(--border) text-(--text-500)"
                  }`}
                >
                  {number}
                </div>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-20 hidden w-[36%] text-center text-[13rem] leading-none font-semibold text-(--fmi-blue) opacity-7 select-none lg:block dark:text-(--fmi-light-blue) ${
                    flipped ? "left-0" : "right-0"
                  }`}
                >
                  {number}
                </span>

                <div className={`pl-10 lg:w-[56%] lg:pl-0 ${flipped ? "lg:ml-auto" : ""}`}>
                  <Reveal>
                    <h2
                      id={`${chapter.id}-title`}
                      className="text-5xl leading-[1.02] font-normal tracking-tight text-balance sm:text-6xl"
                    >
                      {chapter.title}
                    </h2>
                  </Reveal>
                  <div className="mt-8 space-y-6 text-lg leading-[1.8] text-(--text-700)">
                    {chapter.paragraphs.map((paragraph, p) => (
                      <Reveal key={p}>
                        <p className={p === 0 ? "text-2xl leading-relaxed text-(--text-900)" : ""}>{paragraph}</p>
                      </Reveal>
                    ))}
                  </div>
                  {chapter.extra && <div className="mt-14">{chapter.extra}</div>}
                </div>
              </section>
            );
          })}
        </article>

        <nav aria-label={label} className="sticky bottom-4 z-20 mx-auto mt-10 -mb-28 w-fit">
          <ol className="flex items-center rounded-4xl border border-(--border) bg-(--fmi-accent) px-2 shadow-lg">
            {chapters.map((chapter, i) => (
              <li key={chapter.id}>
                <a
                  href={`#${chapter.id}`}
                  aria-label={chapter.title}
                  title={chapter.title}
                  aria-current={i === active ? "step" : undefined}
                  className="flex h-10 min-w-7 items-center justify-center rounded-4xl"
                >
                  <span
                    className={`h-2.5 rounded-full transition-[width,background-color] duration-300 ${
                      i === active ? "w-7 bg-(--fmi-blue) dark:bg-(--fmi-light-blue)" : "w-2.5 bg-(--text-500)/40"
                    }`}
                  />
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </div>
  );
}
