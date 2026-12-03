import { Link } from "react-router-dom";
import heroImg from "@/assets/image.png";
import type { Dictionary, Language } from "@/i18n";


export default function Hero({ text, language }: { text: Dictionary; language: Language }) {
    return (
        <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-(--fmi-blue) text-white selection:bg-white selection:text-black">
            <main className="flex flex-1 items-center justify-center px-6 pt-28 pb-10">
                <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center w-full">
                    <div className="flex flex-col items-center gap-6 text-center lg:items-start lg:text-left">
                        <div className="gap-2 flex flex-col">
                        <h1 className="text-5xl lg:text-6xl tracking-tight leading-[1.1] text-balance text-white">
                           {text.hero.main_text.replace("-","\u2011")}
                        </h1>
                        <p className="mx-auto max-w-xl text-lg text-(--text-white-900) leading-relaxed lg:mx-0">
                            {text.hero.secondary_text.replace("-","\u2011")}
                        </p>
                        </div>
                        <div className="flex flex-nowrap justify-center gap-3 pt-2 lg:justify-start">
                            <Link to={`/${language}/courses`} className="whitespace-nowrap rounded-4xl bg-(--navbar-gray) px-4 py-3 text-sm font-normal text-(--text-900) shadow-lg transition-all duration-200 hover:bg-(--navbar-gray-highlight) cursor-pointer sm:px-6.5 sm:py-3.5 sm:text-base">
                                {text.hero.cta_courses}
                            </Link>
                            <Link to={`/${language}/contribute`} className="whitespace-nowrap rounded-4xl border border-(--navbar-gray) px-4 py-3 text-sm font-normal text-(--text-white-900) backdrop-blur-md transition-all duration-200 hover:bg-(--navbar-gray-highlight)/50 dark:border-(--fmi-accent) dark:hover:bg-slate-700/80 cursor-pointer sm:px-6.5 sm:py-3.5 sm:text-base">
                                {text.hero.cta_contribute}
                            </Link>
                        </div>
                    </div>
                    <div className="flex items-center justify-center">
                        <div className="w-full max-w-md mx-auto">
                            <img src={heroImg} alt="FMI Platform Preview" className="w-full h-auto" />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}