import { Link } from "react-router-dom";
import BackgroundArtwork from "@/components/BackgroundArtwork";
import GameCards from "@/components/GameCards";
import LearningAgentLogo from "@/components/LearningAgentLogo";
import TopicCarousel from "@/components/TopicCarousel";
import { courses, lessons } from "@/data/courseCatalog";
import { dictionaries, type Dictionary, type Language } from "@/i18n";

const agentPoints = [
    { title: "agent_point_1_title", body: "agent_point_1_body" },
    { title: "agent_point_2_title", body: "agent_point_2_body" },
    { title: "agent_point_3_title", body: "agent_point_3_body" },
] as const;

export default function HomeExperience({
    text,
    language,
}: {
    text: Dictionary;
    language: Language;
}) {
    const lessonCount = lessons.filter((lesson) => lesson.language === language).length;
    const stats = [
        { value: courses.length, label: text.home.stat_courses },
        { value: lessonCount, label: text.home.stat_lessons },
        { value: Object.keys(dictionaries).length, label: text.home.stat_languages },
    ];
    return (
        <div id="discover">
            <section className="scroll-mt-24 px-6 pt-20 pb-20 sm:pt-28 sm:pb-28">
                <div className="mx-auto max-w-6xl">
                    <div className="mx-auto max-w-3xl text-center">
                            <h2 className="text-4xl leading-[1.05] font-normal tracking-tight text-(--text-900) text-balance sm:text-5xl lg:text-6xl">
                                {text.home.courses_title}
                            </h2>
                            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-(--text-600)">
                                {text.home.courses_description}
                            </p>
                    </div>

                    <div className="mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-6 border-y border-(--border) py-8 text-center sm:grid-cols-3">
                        {stats.map((stat) => (
                            <div key={stat.label} className="last:col-span-2 last:justify-self-center sm:last:col-span-1">
                                <p className="text-3xl font-semibold tracking-tight text-(--text-900) sm:text-4xl">
                                    {stat.value}
                                </p>
                                <p className="mx-auto mt-2 max-w-[24ch] text-sm leading-relaxed text-(--text-600)">
                                    {stat.label}
                                </p>
                            </div>
                        ))}
                    </div>

                </div>
            </section>

            <TopicCarousel text={text} language={language} />

            <section className="px-6 pt-10 pb-16 sm:pt-12 sm:pb-24">
                <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
                    <div className="max-w-xl">
                        <h2 className="text-4xl leading-[1.02] font-normal tracking-tight text-(--text-900) text-balance sm:text-5xl lg:text-6xl">
                            {text.home.game_title}
                        </h2>
                        <p className="mt-6 text-xl leading-relaxed text-(--text-600)">
                            {text.home.game_description}
                        </p>
                    </div>

                    <GameCards text={text} />

                </div>
            </section>

            <section className="px-6 pt-4 pb-16 sm:pb-24">
                <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
                    <div className="order-2 flex items-center justify-center lg:order-1">
                        <LearningAgentLogo className="h-auto w-full max-w-[20rem] sm:max-w-[28rem]" />
                    </div>
                    <div className="order-1 max-w-xl lg:order-2">
                        <h2 className="text-4xl leading-[1.05] font-normal tracking-tight text-(--text-900) text-balance sm:text-5xl">
                            {text.home.agent_title}
                        </h2>
                        <ul className="mt-8 grid gap-4 border-t border-(--border) pt-7">
                            {agentPoints.map((point) => (
                                <li key={point.title} className="flex gap-3 text-base leading-relaxed text-(--text-600)">
                                    <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-(--fmi-blue)" />
                                    <span>
                                        <strong className="font-semibold text-(--text-900)">{text.home[point.title]}</strong>{" "}
                                        {text.home[point.body]}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            <section className="px-3 pt-12 pb-20 sm:px-5 sm:pt-16 sm:pb-28">
                <div className="mx-auto max-w-7xl">
                    <header className="mx-auto mb-12 max-w-3xl text-center sm:mb-14">
                        <h2 className="text-4xl leading-[1.05] font-normal tracking-tight text-(--text-900) text-balance sm:text-5xl">
                            {text.home.community_title}
                        </h2>
                        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-(--text-600)">
                            {text.home.community_description}
                        </p>
                    </header>

                    <div className="mx-auto grid max-w-5xl gap-5 sm:grid-cols-2 sm:gap-7">
                        {text.contribute.ways.slice(0, 2).map((way) => (
                            <article
                                key={way.title}
                                className="flex min-h-48 flex-col rounded-[1.5rem] border border-(--border) bg-(--fmi-accent) p-6 text-left sm:p-7"
                            >
                                <h3 className="mb-3 text-xl font-semibold tracking-tight text-(--text-900)">
                                    {way.title}
                                </h3>
                                <p className="text-sm leading-relaxed text-(--text-600)">
                                    {way.description}
                                </p>
                            </article>
                        ))}
                    </div>

                    <div className="mt-12 flex flex-col items-center text-center sm:mt-14">
                        <p className="max-w-xl text-xl leading-snug font-medium tracking-tight text-(--text-900) sm:text-2xl">
                            {text.home.contribute_panel_title}
                        </p>
                        <Link
                            to={`/${language}/contribute`}
                            className="mt-6 inline-flex items-center gap-2 rounded-4xl bg-(--fmi-blue) px-6.5 py-3.5 font-semibold text-white transition-opacity hover:opacity-90"
                        >
                            {text.home.contribute_cta}
                            <ArrowIcon />
                        </Link>
                    </div>
                </div>
            </section>

            <section className="mb-4 px-3 pb-0 pt-10 sm:mb-6 sm:px-5 sm:pt-14">
                <div className="relative isolate mx-auto flex min-h-[28rem] max-w-7xl flex-col justify-center overflow-hidden rounded-[2rem] bg-(--fmi-blue) px-5 py-14 text-center text-white sm:min-h-[32rem] sm:px-10 sm:py-20">
                    <BackgroundArtwork variant="social-rings" />
                    <div className="relative z-10">
                    <h2 className="mx-auto max-w-3xl text-4xl leading-[1.05] font-normal tracking-tight text-white text-balance sm:text-5xl">
                        {text.home.account_title}
                    </h2>
                    <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-white/75">
                        {text.home.account_description}
                    </p>
                    <Link
                        to={`/${language}/login`}
                        className="group mt-8 inline-flex items-center gap-3 rounded-4xl bg-white px-7 py-4 font-semibold text-(--fmi-blue) transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                        {text.home.account_cta}
                        <ArrowIcon className="transition-transform group-hover:translate-x-1" />
                    </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}

function ArrowIcon({ className = "" }: { className?: string }) {
    return (
        <svg
            aria-hidden="true"
            className={className}
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
        </svg>
    );
}

