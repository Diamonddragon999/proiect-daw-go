import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

type Phase = "idle" | "mark" | "erase" | "write";

// Where the headline changes: the word is marked, rubbed out and typed back letter by letter, one stage per word.
const FIRST_WORD_HOLD = 1100;
const STAGES: Array<[Phase, number]> = [
    ["mark", 600],
    ["erase", 560],
    ["write", 720],
];
const HOLD = 300;
// Each word has its own colour: the original stays white, the others stand out and are highlighted in it.
const ACCENTS = ["#ffe08a", "#ffb4a2", "#9ee6c0"];
const accent = (i: number) => ACCENTS[i % ACCENTS.length];

export default function InkWord({ words, index }: { words: readonly string[]; index: number }) {
    const [shown, setShown] = useState(0);
    const [typing, setTyping] = useState(0);
    const [phase, setPhase] = useState<Phase>("idle");
    const [widths, setWidths] = useState<number[]>([]);
    const measure = useRef<Array<HTMLSpanElement | null>>([]);

    // The slot keeps the longest word's width, so a shorter word never pulls the rest of the headline along.
    const slotWidth = widths.length ? Math.max(...widths) : undefined;
    const colored = phase === "write" ? typing : shown;
    const printColor = colored === 0 ? undefined : accent(colored);
    const wordWidth = widths[shown];

    useLayoutEffect(() => {
        const read = () => setWidths(measure.current.map((el) => el?.offsetWidth ?? 0));
        read();
        document.fonts?.ready.then(read);
    }, [words]);

    useEffect(() => {
        if (words.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const timers: number[] = [];
        let at = FIRST_WORD_HOLD;
        // one extra pass at the end brings the original word back
        for (let step = 1; step <= words.length; step++) {
            const next = step % words.length;
            let t = at;
            for (const [stage, duration] of STAGES) {
                timers.push(
                    window.setTimeout(() => {
                        if (stage === "write") setTyping(next);
                        setPhase(stage);
                    }, t),
                );
                t += duration;
            }
            timers.push(
                window.setTimeout(() => {
                    setShown(next);
                    setPhase("idle");
                }, t),
            );
            at = t + HOLD;
        }
        return () => timers.forEach(window.clearTimeout);
    }, [words]);

    return (
        <span
            className="ink relative inline-block"
            data-phase={phase}
            style={{ "--ink-mark": accent(shown) } as CSSProperties}
        >
            <span
                className="hero-word relative z-10 -my-[0.08em] inline-block overflow-hidden py-[0.08em] align-bottom"
                style={{ "--i": index } as CSSProperties}
            >
                <span className="inline-block text-left" style={{ width: slotWidth }}>
                    <span
                        className="ink-print inline-block whitespace-nowrap"
                        style={phase === "idle" || phase === "write" ? { color: printColor } : undefined}
                    >
                        {phase === "write"
                            ? [...words[typing]].map((letter, k) => (
                                  <span key={k} className="ink-letter" style={{ "--k": k } as CSSProperties}>
                                      {letter}
                                  </span>
                              ))
                            : words[shown]}
                    </span>
                </span>
            </span>

            <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 h-full"
                style={{ width: wordWidth }}
            >
                <span className="ink-mark absolute inset-0">
                    <svg
                        viewBox="0 0 200 50"
                        preserveAspectRatio="none"
                        fill="none"
                        className="absolute top-[0.05em] left-[-0.06em] h-[1.02em] w-[calc(100%+0.12em)] overflow-visible"
                    >
                        <path
                            d="M10 27C50 23 112 29 190 25"
                            stroke="var(--ink-mark)"
                            strokeWidth="44"
                            strokeLinecap="round"
                        />
                    </svg>
                </span>

                <span className="ink-pen absolute top-[0.05em] z-20 h-[1.02em] w-[0.4em] rotate-[8deg] rounded-[0.08em] shadow-[0_0.05em_0.12em_rgba(0,0,0,0.25)]" />
                <span className="ink-eraser absolute top-[0.05em] z-20 h-[1.02em] w-[0.5em] -translate-x-full rotate-[8deg] rounded-[0.1em] shadow-[0_0.05em_0.12em_rgba(0,0,0,0.25)]" />


            </span>

            {words.map((word, i) => (
                <span
                    key={word}
                    ref={(el) => {
                        measure.current[i] = el;
                    }}
                    aria-hidden="true"
                    className="invisible absolute whitespace-nowrap"
                >
                    {word}
                </span>
            ))}
        </span>
    );
}
