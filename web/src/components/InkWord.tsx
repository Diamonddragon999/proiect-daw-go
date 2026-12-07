import type { CSSProperties } from "react";

// One headline word that plays a margin-note routine: highlighted, rubbed out, rewritten by hand, struck, then restored.
export default function InkWord({ word, index }: { word: string; index: number }) {
    return (
        <span className="ink relative inline-block">
            <span
                className="hero-word relative z-10 -my-[0.08em] inline-block overflow-hidden py-[0.08em] align-bottom"
                style={{ "--i": index } as CSSProperties}
            >
                <span className="relative">
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 200 50"
                        preserveAspectRatio="none"
                        fill="none"
                        className="ink-mark pointer-events-none absolute top-[0.05em] left-[-0.06em] h-[1.02em] w-[calc(100%+0.12em)] overflow-visible"
                    >
                        <path
                            className="ink-mark-path"
                            pathLength="1"
                            d="M10 27C50 23 112 29 190 25"
                            stroke="var(--ink-warm)"
                            strokeWidth="44"
                            strokeLinecap="round"
                        />
                    </svg>
                    <span className="ink-base relative inline-block">{word}</span>
                </span>
            </span>
            <span
                aria-hidden="true"
                className="ink-eraser pointer-events-none absolute top-[0.14em] z-20 h-[0.82em] w-[0.5em] -translate-x-1/2 rotate-[8deg] rounded-[0.1em] shadow-[0_0.05em_0.12em_rgba(0,0,0,0.25)]"
            />

            <span
                aria-hidden="true"
                className="ink-hand font-hand pointer-events-none absolute inset-0 flex -rotate-3 items-center justify-center text-[1.14em] leading-none font-semibold"
            >
                {word}
                <svg
                    viewBox="0 0 200 60"
                    preserveAspectRatio="none"
                    fill="none"
                    className="absolute top-[12%] -left-[4%] h-[76%] w-[108%] overflow-visible"
                >
                    <path
                        className="ink-strike ink-strike-a"
                        pathLength="1"
                        d="M6 54 194 8"
                        stroke="white"
                        strokeWidth="4"
                        strokeLinecap="round"
                    />
                    <path
                        className="ink-strike ink-strike-b"
                        pathLength="1"
                        d="M16 58 186 20"
                        stroke="white"
                        strokeWidth="4"
                        strokeLinecap="round"
                    />
                </svg>
            </span>
        </span>
    );
}
