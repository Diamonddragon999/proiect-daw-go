import { Fragment } from "react";
import { Link } from "react-router-dom";
import InkWord from "@/components/InkWord";
import heroImg from "@/assets/image.png";
import type { Dictionary, Language } from "@/i18n";


export default function Hero({ text, language }: { text: Dictionary; language: Language }) {
    return (
        <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-(--fmi-blue) text-white selection:bg-white selection:text-black">
            <main className="flex flex-1 items-center justify-center px-6 pt-28 pb-10">
                <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center w-full">
                    <div key={language} className="flex flex-col items-center gap-6 text-center lg:items-start lg:text-left">
                        <div className="gap-2 flex flex-col">
                        <HeroHeadline text={text.hero.main_text} inkWords={text.hero.ink_words} />
                        <p style={{ "--d": "450ms" } as React.CSSProperties} className="hero-fade mx-auto max-w-xl text-lg text-(--text-white-900) leading-relaxed lg:mx-0">
                            {text.hero.secondary_text.replace("-","\u2011")}
                        </p>
                        </div>
                        <div style={{ "--d": "600ms" } as React.CSSProperties} className="hero-fade flex flex-nowrap justify-center gap-3 pt-2 lg:justify-start">
                            <Link to={`/${language}/courses`} className="whitespace-nowrap rounded-4xl bg-(--navbar-gray) px-4 py-3 text-sm font-normal text-(--text-900) shadow-lg transition-[background-color,transform] duration-150 hover:bg-(--navbar-gray-highlight) active:scale-[0.98] cursor-pointer sm:px-6.5 sm:py-3.5 sm:text-base">
                                {text.hero.cta_courses}
                            </Link>
                            <Link to={`/${language}/contribute`} className="whitespace-nowrap rounded-4xl border border-(--navbar-gray) px-4 py-3 text-sm font-normal text-(--text-white-900) backdrop-blur-md transition-[background-color,transform] duration-150 active:scale-[0.98] hover:bg-(--navbar-gray-highlight)/50 dark:border-(--fmi-accent) dark:hover:bg-slate-700/80 cursor-pointer sm:px-6.5 sm:py-3.5 sm:text-base">
                                {text.hero.cta_contribute}
                            </Link>
                        </div>
                    </div>
                    <div className="flex items-center justify-center">
                        <div style={{ "--d": "300ms" } as React.CSSProperties} className="hero-fade w-full max-w-md mx-auto">
                            <img src={heroImg} alt="FMI Platform Preview" className="w-full h-auto" />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

// shortcut: the second word carries the ink markup in both languages, give it its own flag if a headline changes
const INK_WORD_INDEX = 1;

function HeroHeadline({ text, inkWords }: { text: string; inkWords: readonly string[] }) {
    return (
        <h1 className="text-5xl lg:text-6xl tracking-tight leading-[1.1] text-balance text-white">
            {text.replace("-", "\u2011").split(" ").map((word, i) => (
                <Fragment key={i}>
                    {i > 0 && " "}
                    {i === INK_WORD_INDEX ? (
                        <InkWord words={inkWords} index={i} />
                    ) : (
                        <span
                            className="hero-word -my-[0.08em] inline-block overflow-hidden py-[0.08em] align-bottom"
                            style={{ "--i": i } as React.CSSProperties}
                        >
                            <span>{word}</span>
                        </span>
                    )}
                </Fragment>
            ))}
        </h1>
    );
}
