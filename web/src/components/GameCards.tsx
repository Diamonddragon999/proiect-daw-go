import type { Dictionary } from "@/i18n";
import LearningAgentLogo from "@/components/LearningAgentLogo";

const cards = [
    {
        number: "01",
        title: "game_1_title",
        values: ["64", "32", "16", "8", "4", "2", "1"],
        position: "left-[1%] top-[6%] z-10 h-[43%] w-[67%] -rotate-[11deg]",
        preview: "sequence",
    },
    {
        number: "02",
        title: "game_2_title",
        values: ["2", "3", "5", "7", "11", "13", "17", "19"],
        position: "right-0 top-[7%] z-20 h-[47%] w-[62%] rotate-[11deg]",
        preview: "primes",
    },
    {
        number: "03",
        title: "game_3_title",
        values: ["AND", "OR", "XOR", "Σ"],
        position: "bottom-[1%] left-0 z-10 h-[45%] w-[68%] -rotate-[8deg]",
        preview: "gates",
    },
    {
        number: "04",
        title: null,
        values: [],
        position: "right-0 bottom-[1%] z-20 h-[44%] w-[66%] rotate-[8deg]",
        preview: "graph",
    },
] as const;

export default function GameCards({ text }: { text: Dictionary }) {
    return (
        <div className="relative isolate mx-auto h-[27rem] w-full max-w-[34rem] [--game-ink:var(--fmi-blue)] dark:[--game-ink:var(--fmi-light-blue)] sm:h-[30rem] 2xl:h-[28rem]">
            {cards.map((card) => (
                <article
                    key={card.number}
                    className={`${card.position} absolute overflow-hidden rounded-[1.4rem] border border-(--border) bg-(--fmi-accent) p-3 text-(--text-900) shadow-2xl sm:rounded-[1.75rem] sm:p-4`}
                >
                    <div className="flex items-center gap-2">
                        <span className="font-mono text-[0.6rem] tracking-widest text-(--game-ink)">
                            {card.number}
                        </span>
                        <span aria-hidden="true" className="h-px flex-1 bg-(--border)" />
                    </div>
                    <h3 className="mt-1.5 line-clamp-2 text-xs leading-tight font-semibold tracking-tight text-(--text-900) sm:text-sm">
                        {card.title ? text.home[card.title] : "y = x²"}
                    </h3>
                    <CardArtwork card={card} />
                </article>
            ))}

            <div
                className="absolute left-[21%] top-[27%] z-30 flex h-[62%] w-[66%] flex-col items-center justify-center overflow-hidden rounded-[2rem] border border-(--border) p-4 text-center shadow-[0_24px_70px_rgba(15,23,42,0.22)] sm:p-6"
                style={{
                    background:
                        "linear-gradient(145deg, var(--fmi-accent), color-mix(in srgb, var(--fmi-light-blue) 32%, var(--fmi-accent)))",
                }}
            >
                <div
                    aria-hidden="true"
                    className="absolute -right-12 -top-14 h-36 w-36 rounded-full bg-(--fmi-light-blue)/20 blur-2xl"
                />
                <LearningAgentLogo className="relative h-20 w-28 sm:h-24 sm:w-32" />
                <h3 className="relative mt-3 text-lg leading-tight font-semibold tracking-tight text-(--text-900) sm:mt-5 sm:text-2xl">
                    {text.home.game_card_title}
                </h3>
            </div>
        </div>
    );
}

type GameCard = (typeof cards)[number];

function CardArtwork({ card }: { card: GameCard }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 240 100"
            className="mt-2 h-14 w-full sm:mt-3 sm:h-[4.5rem]"
            fill="none"
        >
            {card.preview === "sequence" && (
                <>
                    {[25, 50, 75].map((y) => (
                        <path
                            key={y}
                            d={`M8 ${y}H232`}
                            stroke="currentColor"
                            strokeOpacity="0.08"
                        />
                    ))}
                    <polyline
                        points={card.values
                            .map((_, index) => `${15 + index * 34},${12 + index * 12}`)
                            .join(" ")}
                        stroke="var(--game-ink)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="4 5"
                    />
                    {card.values.map((value, index) => {
                        const x = 15 + index * 34;
                        const y = 12 + index * 12;
                        return (
                            <g key={value}>
                                <circle
                                    cx={x}
                                    cy={y}
                                    r="8"
                                    fill={index === 3 ? "var(--game-ink)" : "var(--fmi-accent)"}
                                    stroke="var(--game-ink)"
                                    strokeWidth="1.5"
                                />
                                <text
                                    x={x}
                                    y={y + 2.5}
                                    textAnchor="middle"
                                    fill={index === 3 ? "white" : "var(--game-ink)"}
                                    fontSize="5.5"
                                    fontFamily="monospace"
                                >
                                    {value}
                                </text>
                            </g>
                        );
                    })}
                </>
            )}
            {card.preview === "primes" &&
                card.values.map((value, index) => {
                    const x = 17 + (index % 4) * 55;
                    const y = 10 + Math.floor(index / 4) * 39;
                    return (
                        <g key={value}>
                            <rect
                                x={x}
                                y={y}
                                width="43"
                                height="31"
                                rx="8"
                                fill="var(--game-ink)"
                                fillOpacity={index % 3 === 0 ? "0.16" : "0.06"}
                                stroke="var(--game-ink)"
                                strokeOpacity="0.2"
                            />
                            <text
                                x={x + 21.5}
                                y={y + 20}
                                textAnchor="middle"
                                fill="var(--game-ink)"
                                fontSize="10"
                                fontFamily="monospace"
                                fontWeight="600"
                            >
                                {value}
                            </text>
                        </g>
                    );
                })}
            {card.preview === "graph" && (
                <>
                    <path d="M12 82H228M120 10V88" stroke="currentColor" strokeOpacity="0.18" />
                    <polyline
                        points="20,80 53,47 86,25 120,18 154,25 187,47 220,80"
                        stroke="var(--game-ink)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    {[20, 53, 86, 120, 154, 187, 220].map((x, index) => {
                        const y = [80, 47, 25, 18, 25, 47, 80][index];
                        return (
                            <circle
                                key={x}
                                cx={x}
                                cy={y}
                                r="3"
                                fill="var(--game-ink)"
                            />
                        );
                    })}
                </>
            )}
            {card.preview === "gates" && (
                <>
                    {[31, 99, 167].map((x) => (
                        <path
                            key={x}
                            d={`M${x + 20} 42V57L120 76`}
                            stroke="var(--game-ink)"
                            strokeOpacity="0.45"
                            strokeWidth="1.5"
                        />
                    ))}
                    {card.values.map((value, index) => {
                        const x = index < 3 ? 11 + index * 68 : 99;
                        const y = index < 3 ? 12 : 67;
                        return (
                            <g key={value}>
                                <rect
                                    x={x}
                                    y={y}
                                    width="42"
                                    height="29"
                                    rx="8"
                                    fill={index === 3 ? "var(--game-ink)" : "var(--fmi-accent)"}
                                    stroke="var(--game-ink)"
                                    strokeOpacity={index === 3 ? "1" : "0.35"}
                                />
                                <text
                                    x={x + 21}
                                    y={y + 18}
                                    textAnchor="middle"
                                    fill={index === 3 ? "white" : "var(--game-ink)"}
                                    fontSize="7"
                                    fontFamily="monospace"
                                    fontWeight="600"
                                >
                                    {value}
                                </text>
                            </g>
                        );
                    })}
                </>
            )}
        </svg>
    );
}

