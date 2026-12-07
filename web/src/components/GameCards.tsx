import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Dictionary } from "@/i18n";
import LearningAgentLogo from "@/components/LearningAgentLogo";
import { useInView } from "@/components/Reveal";

// The composition is drawn once at 34rem x 29.75rem and scaled to whatever width it gets, so phones see the same proportions.
const W = 544;
const H = 476;

function Shell({
    n,
    title,
    className,
    index,
    bottom,
    children,
}: {
    n: string;
    title: string;
    className: string;
    index: number;
    bottom?: boolean;
    children?: ReactNode;
}) {
    return (
        <article
            style={{ "--i": index } as React.CSSProperties}
            className={`${className} game-card absolute rounded-[2rem] border border-(--border) bg-(--fmi-accent) text-(--text-900) shadow-[0_16px_48px_rgba(15,23,42,0.1)]`}
        >
            <div className={`absolute inset-0 flex flex-col p-5 ${bottom ? "justify-end" : ""}`}>
                <div className="flex items-center gap-3">
                    <span className="font-mono text-sm tracking-widest text-(--game-ink)">{n}</span>
                    <span aria-hidden="true" className="h-px flex-1 bg-(--border)" />
                </div>
                <h3 className="mt-2 text-xl leading-tight font-semibold tracking-tight">{title}</h3>
                {children}
            </div>
        </article>
    );
}

function Line() {
    return (
        <svg aria-hidden="true" viewBox="0 0 120 60" className="mt-3 w-24">
            {Array.from({ length: 7 }, (_, i) => (
                <path key={`v${i}`} d={`M${i * 20} 0V60`} stroke="var(--text-500)" strokeOpacity="0.2" />
            ))}
            {Array.from({ length: 4 }, (_, i) => (
                <path key={`h${i}`} d={`M0 ${i * 20}H120`} stroke="var(--text-500)" strokeOpacity="0.2" />
            ))}
            <path d="M40 40H80V20" stroke="var(--game-ink)" strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
            <path d="M0 52L120 6" stroke="var(--game-ink)" strokeWidth="3" strokeLinecap="round" />
            {[
                [40, 40],
                [80, 20],
            ].map(([x, y]) => (
                <g key={x}>
                    <circle cx={x} cy={y} r="8" fill="var(--fmi-accent)" />
                    <circle cx={x} cy={y} r="4.5" fill="var(--game-ink)" />
                </g>
            ))}
        </svg>
    );
}

const bits = [1, 0, 1, 1];

function Binary() {
    return (
        <div className="mt-3 flex items-center gap-2 self-end">
            <span className="rounded-lg bg-(--game-ink) px-2.5 py-0.5 font-mono text-2xl font-semibold text-white tabular-nums">
                11
            </span>
            {bits.map((bit, i) => (
                <span
                    key={i}
                    className={`grid size-7 place-items-center rounded-full font-mono text-xs font-semibold ${bit ? "bg-(--game-ink) text-white" : "bg-(--game-ink)/10 text-(--game-ink)"}`}
                >
                    {bit}
                </span>
            ))}
        </div>
    );
}

function Sort() {
    return (
        <div className="mt-3 flex h-12 items-end gap-1">
            {[1, 3, 2, 4].map((v, i) => (
                <span
                    key={i}
                    style={{ height: 12 + v * 8 }}
                    className={`w-4 rounded-md ${i === 1 ? "bg-(--game-ink)" : "bg-(--game-ink)/20"}`}
                />
            ))}
        </div>
    );
}

function Circle() {
    return (
        <svg aria-hidden="true" viewBox="0 0 48 48" className="absolute right-5 bottom-5 size-12">
            <circle cx="24" cy="24" r="20" stroke="var(--text-500)" strokeOpacity="0.4" strokeWidth="2" fill="none" />
            <path d="M24 24L40 14" stroke="var(--text-900)" strokeOpacity="0.5" strokeWidth="2" />
            <path d="M40 14V24" stroke="var(--game-ink)" strokeWidth="3" strokeLinecap="round" />
            <circle cx="40" cy="14" r="4" fill="var(--game-ink)" />
        </svg>
    );
}

export default function GameCards({ text }: { text: Dictionary }) {
    const [ref, seen] = useInView<HTMLDivElement>();
    const box = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);
    useEffect(() => {
        const el = box.current;
        if (!el) return;
        const observer = new ResizeObserver(() => setScale(el.clientWidth / W));
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <div ref={box} className="relative mx-auto w-full max-w-[34rem]" style={{ height: H * scale }}>
            <div
                ref={ref}
                data-pop=""
                data-in={seen ? "" : undefined}
                style={{ width: W, height: H, transform: `scale(${scale})` }}
                className="absolute top-0 left-0 isolate origin-top-left [--game-ink:var(--fmi-blue)] dark:[--game-ink:var(--fmi-light-blue)]"
            >
                <Shell n="01" title={text.home.game_1_title} index={0} className="top-[4%] left-0 z-10 aspect-[4/3] w-[66%] -rotate-[7deg]">
                    <Line />
                </Shell>
                <Shell n="02" title={text.home.game_2_title} index={1} className="top-0 right-[3%] z-20 aspect-[6/5] w-[58%] rotate-[6deg]">
                    <Binary />
                </Shell>
                <Shell n="03" title={text.home.game_3_title} index={2} className="bottom-0 left-0 z-10 aspect-[4/3] w-[58%] -rotate-[4deg]">
                    <Sort />
                </Shell>
                <Shell n="04" title={text.home.game_4_title} index={3} bottom className="right-0 bottom-[2%] z-20 aspect-[4/3] w-[58%] rotate-[4deg]">
                    <Circle />
                </Shell>

                <div
                    style={
                        {
                            "--i": 4,
                            background:
                                "linear-gradient(135deg, var(--fmi-accent) 10%, color-mix(in srgb, var(--fmi-light-blue) 45%, var(--fmi-accent)))",
                        } as React.CSSProperties
                    }
                    className="game-card absolute top-[27%] left-[22%] z-30 flex aspect-[6/5] w-[63%] flex-col items-center justify-center gap-6 rounded-[2.25rem] border border-(--border) p-4 text-center shadow-[0_24px_64px_rgba(15,23,42,0.2)]"
                >
                    <LearningAgentLogo animated={false} className="h-28 w-36" />
                    <h3 className="text-3xl leading-tight font-semibold tracking-tight text-(--text-900)">
                        {text.home.game_card_title}
                    </h3>
                </div>
            </div>
        </div>
    );
}