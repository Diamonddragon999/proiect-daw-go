import { useEffect, useRef, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Dictionary, Language } from "@/i18n";

type TopicKey =
    | "oop"
    | "algorithms"
    | "calculus"
    | "algebra"
    | "probabilities"
    | "physics"
    | "low_level";

const topicOrder: TopicKey[] = [
    "oop",
    "algorithms",
    "calculus",
    "algebra",
    "probabilities",
    "physics",
    "low_level",
];

const copy: Record<Language, Record<TopicKey, { name: string; tagline: string }>> = {
    en: {
        oop: { name: "Object-oriented programming", tagline: "Classes, inheritance, design" },
        algorithms: { name: "Algorithms", tagline: "Structures, search, complexity" },
        calculus: { name: "Calculus", tagline: "Limits, derivatives, integrals" },
        algebra: { name: "Algebra", tagline: "Matrices, groups, vector spaces" },
        probabilities: { name: "Probabilities", tagline: "Chance, distributions, statistics" },
        physics: { name: "Physics", tagline: "Mechanics, waves, the quantum" },
        low_level: { name: "Low-level programming", tagline: "Memory, bits, the machine" },
    },
    ro: {
        oop: { name: "Programare orientată obiect", tagline: "Clase, moștenire, design" },
        algorithms: { name: "Algoritmi", tagline: "Structuri, căutare, complexitate" },
        calculus: { name: "Analiză matematică", tagline: "Limite, derivate, integrale" },
        algebra: { name: "Algebră", tagline: "Matrici, grupuri, spații vectoriale" },
        probabilities: { name: "Probabilități", tagline: "Șansă, distribuții, statistică" },
        physics: { name: "Fizică", tagline: "Mecanică, unde, cuantică" },
        low_level: { name: "Programare de nivel jos", tagline: "Memorie, biți, mașina" },
    },
};

// Three shades derived from the site blue so the rail has rhythm without leaving the palette.
const shades = [
    "bg-(--fmi-blue)",
    "bg-[color-mix(in_srgb,var(--fmi-blue)_86%,black)]",
    "bg-[color-mix(in_srgb,var(--fmi-blue)_88%,white)]",
];

const art: Record<TopicKey, ReactNode> = {
    oop: (
        <>
            <rect x="20" y="14" width="88" height="40" rx="8" />
            <path d="M20 28h88" />
            <rect x="132" y="14" width="88" height="40" rx="8" opacity="0.6" />
            <path d="M132 28h88" opacity="0.6" />
            <rect x="76" y="100" width="88" height="40" rx="8" />
            <path d="M76 114h88" />
            <path d="M64 54v18h56v28M176 54v18h-56" />
            <circle cx="120" cy="100" r="3" fill="currentColor" />
        </>
    ),
    algorithms: (
        <>
            <path d="M120 38 74 84M120 38l46 46M74 84 48 128M74 84l26 44M166 84l-26 44M166 84l26 44" />
            <circle cx="120" cy="38" r="12" fill="currentColor" fillOpacity="0.25" />
            <circle cx="74" cy="84" r="11" />
            <circle cx="166" cy="84" r="11" />
            <circle cx="48" cy="128" r="9" opacity="0.6" />
            <circle cx="100" cy="128" r="9" opacity="0.6" />
            <circle cx="140" cy="128" r="9" opacity="0.6" />
            <circle cx="192" cy="128" r="9" fill="currentColor" fillOpacity="0.5" />
        </>
    ),
    calculus: (
        <>
            <path d="M20 140h200M32 20v128" opacity="0.5" />
            <path d="M32 128C70 128 80 40 120 40s60 80 100 88" />
            <path d="M32 128C70 128 80 40 120 40V140H32Z" fill="currentColor" fillOpacity="0.14" stroke="none" />
            <path d="M84 70l72-30" strokeDasharray="4 5" />
            <circle cx="120" cy="40" r="5" fill="currentColor" />
        </>
    ),
    algebra: (
        <>
            <path d="M54 22H38v116h16M186 22h16v116h-16" />
            <g fill="currentColor">
                {[0, 1, 2].map((row) =>
                    [0, 1, 2].map((col) => (
                        <rect
                            key={`${row}-${col}`}
                            x={66 + col * 38}
                            y={36 + row * 34}
                            width="24"
                            height="18"
                            rx="5"
                            fillOpacity={row === col ? 0.6 : 0.16}
                        />
                    )),
                )}
            </g>
        </>
    ),
    probabilities: (
        <>
            <path d="M20 140h200" opacity="0.5" />
            <g fill="currentColor">
                {[16, 30, 52, 82, 104, 82, 52, 30, 16].map((height, index) => (
                    <rect
                        key={index}
                        x={28 + index * 21}
                        y={140 - height}
                        width="16"
                        height={height}
                        rx="3"
                        fillOpacity={index === 4 ? 0.7 : 0.2}
                    />
                ))}
            </g>
            <path d="M28 138C70 138 84 36 120 36s50 102 92 102" />
        </>
    ),
    physics: (
        <>
            <ellipse cx="120" cy="80" rx="92" ry="30" />
            <ellipse cx="120" cy="80" rx="92" ry="30" transform="rotate(60 120 80)" opacity="0.7" />
            <ellipse cx="120" cy="80" rx="92" ry="30" transform="rotate(-60 120 80)" opacity="0.5" />
            <circle cx="120" cy="80" r="10" fill="currentColor" />
            <circle cx="205" cy="68" r="5" fill="currentColor" />
            <circle cx="78" cy="42" r="5" fill="currentColor" opacity="0.7" />
        </>
    ),
    low_level: (
        <>
            <rect x="78" y="40" width="84" height="84" rx="12" />
            <rect x="98" y="60" width="44" height="44" rx="6" fill="currentColor" fillOpacity="0.2" />
            <path d="M96 40V22m24 18V22m24 18V22M96 124v18m24-18v18m24-18v18M78 62H60m18 24H60m18 24H60M162 62h18m-18 24h18m-18 24h18" />
            <text x="120" y="88" textAnchor="middle" fontSize="15" fontFamily="monospace" fill="currentColor" stroke="none">
                0x1F
            </text>
        </>
    ),
};

export default function TopicCarousel({
    text,
    language,
}: {
    text: Dictionary;
    language: Language;
}) {
    const railRef = useRef<HTMLDivElement>(null);

    const sectionRef = useRef<HTMLElement>(null);
    const barRef = useRef<HTMLDivElement>(null);

    const move = (direction: -1 | 1) => {
        railRef.current?.scrollBy({ left: direction * 316, behavior: "smooth" });
    };

    // Pin the section while page scroll drives the rail sideways, then release it.
    useEffect(() => {
        const section = sectionRef.current;
        const rail = railRef.current;
        if (!section || !rail) return;
        const update = () => {
            const max = rail.scrollWidth - rail.clientWidth;
            const height = `${(section.firstElementChild as HTMLElement).offsetHeight + max}px`;
            if (section.style.height !== height) section.style.height = height;
            const travelled = Math.min(Math.max(-section.getBoundingClientRect().top, 0), max);
            rail.scrollLeft = travelled;
            if (barRef.current) barRef.current.style.transform = `scaleX(${max ? travelled / max : 0})`;
            // cards settle (fade, rise, grow) as they travel in from the right edge
            const reach = window.innerWidth * 0.3;
            for (const card of Array.from(rail.children) as HTMLElement[]) {
                const t = Math.min(Math.max((window.innerWidth - card.getBoundingClientRect().left) / reach, 0), 1);
                card.style.opacity = String(0.35 + 0.65 * t);
                card.style.transform = `translateY(${(1 - t) * 24}px) scale(${0.94 + 0.06 * t})`;
            }
        };
        update();
        // copy changes with the language, which changes heights and the rail width without any scroll
        const observer = new ResizeObserver(update);
        observer.observe(section.firstElementChild as HTMLElement);
        observer.observe(rail);
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            observer.disconnect();
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, []);

    return (
        <section ref={sectionRef}>
            <div className="sticky top-0 flex flex-col justify-center overflow-hidden pt-28 pb-12">
            <div className="mx-auto mb-10 flex max-w-6xl flex-col gap-6 px-6 md:flex-row md:items-end md:justify-between">
                <div className="max-w-3xl">
                    <h2 className="text-4xl leading-[1.05] font-normal tracking-tight text-(--text-900) text-balance sm:text-5xl lg:text-6xl">
                        {text.home.topics_title}
                    </h2>
                    <p className="mt-5 max-w-2xl text-lg leading-relaxed text-(--text-600)">
                        {text.home.topics_description}
                    </p>
                </div>
                <div className="flex shrink-0 gap-2">
                    <button
                        type="button"
                        onClick={() => move(-1)}
                        aria-label={language === "en" ? "Previous topics" : "Subiecte precedente"}
                        className="grid size-11 place-items-center rounded-full bg-(--navbar-gray) text-(--text-900) transition-colors hover:bg-(--navbar-gray-highlight)"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <button
                        type="button"
                        onClick={() => move(1)}
                        aria-label={language === "en" ? "Next topics" : "Următoarele subiecte"}
                        className="grid size-11 place-items-center rounded-full bg-(--navbar-gray) text-(--text-900) transition-colors hover:bg-(--navbar-gray-highlight)"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>

            <div
                ref={railRef}
                className="flex gap-4 overflow-x-auto overflow-y-hidden scroll-pl-6 px-6 pt-8 pb-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[1344px]:scroll-pl-[calc((100vw-72rem)/2)] min-[1344px]:px-[calc((100vw-72rem)/2)]"
            >
                {topicOrder.map((key, index) => (
                    <article
                        key={key}
                        className={`${shades[index % shades.length]} relative flex h-[380px] w-[286px] topic-card shrink-0 flex-col justify-between overflow-hidden rounded-[2rem] p-7 text-white`}
                    >
                        <div>
                            <span className="font-mono text-xs tracking-widest text-white/50">
                                {String(index + 1).padStart(2, "0")}
                            </span>
                            <h3 className="mt-3 max-w-[14ch] text-2xl leading-tight font-semibold tracking-tight">
                                {copy[language][key].name}
                            </h3>
                            <p className="mt-2 text-sm text-white/65">{copy[language][key].tagline}</p>
                        </div>
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 240 160"
                            className="h-40 w-full text-white/85"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            {art[key]}
                        </svg>
                    </article>
                ))}

                <article className="topic-card flex h-[380px] w-[286px] shrink-0 flex-col justify-between rounded-[2rem] border-2 border-dashed border-(--fmi-blue)/40 p-7 text-(--text-900) dark:border-(--fmi-light-blue)/40">
                    <span className="font-mono text-xs tracking-widest text-(--text-500)">+</span>
                    <p className="text-2xl leading-tight font-semibold tracking-tight text-balance">
                        {text.home.topics_more}
                    </p>
                </article>
            </div>
            <div className="mx-auto mt-6 h-0.5 w-[calc(100%-3rem)] max-w-6xl bg-(--border)">
                <div ref={barRef} style={{ transform: "scaleX(0)" }} className="h-full origin-left bg-(--fmi-blue) dark:bg-(--fmi-light-blue)" />
            </div>
            </div>
        </section>
    );
}
