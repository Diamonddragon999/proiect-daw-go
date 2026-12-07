import { useEffect, useRef, useState, type ReactNode } from "react";

export function useInView<T extends HTMLElement>() {
    const ref = useRef<T>(null);
    const [seen, setSeen] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                // also reveal what was scrolled past (anchor jumps, language switch while scrolled)
                if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
                    setSeen(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);
    return [ref, seen] as const;
}

export default function Reveal({
    children,
    className = "",
    delay = 0,
}: {
    children: ReactNode;
    className?: string;
    delay?: number;
}) {
    const [ref, seen] = useInView<HTMLDivElement>();
    return (
        <div
            ref={ref}
            data-reveal=""
            data-in={seen ? "" : undefined}
            className={className}
            style={{ "--d": `${delay}ms` } as React.CSSProperties}
        >
            {children}
        </div>
    );
}

export function CountUp({ value }: { value: number }) {
    const [ref, seen] = useInView<HTMLSpanElement>();
    const [n, setN] = useState(0);
    const shown = useRef(0);
    useEffect(() => {
        if (!seen) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            shown.current = value;
            setN(value);
            return;
        }
        let raf = 0;
        const from = shown.current; // a changed value (language switch) tweens from what is on screen, not from 0
        const start = performance.now();
        const tick = (now: number) => {
            const p = Math.min((now - start) / 1400, 1);
            shown.current = Math.round(from + (value - from) * (1 - Math.pow(1 - p, 4)));
            setN(shown.current);
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [seen, value]);
    return (
        <span ref={ref} className="tabular-nums">
            {n}
        </span>
    );
}
