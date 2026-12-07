export default function LearningAgentLogo({
    className = "",
    animated = true,
}: {
    className?: string;
    animated?: boolean;
}) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 120 88"
            className={`[--game-ink:var(--fmi-blue)] dark:[--game-ink:var(--fmi-light-blue)] ${animated ? "doxys-logo-animated" : ""} ${className}`}
            fill="none"
        >
            <g stroke="var(--game-ink)">
                <g className="doxys-logo-rings">
                    <path d="M60 14C76 13 91 28 90 44C91 60 76 75 60 74C44 75 29 60 30 44C29 28 44 13 60 14Z" strokeOpacity=".08" strokeWidth="7" />
                    <path d="M60 25C71 25 79 33 79 44C79 55 71 63 60 63C49 63 41 55 41 44C41 33 49 25 60 25Z" strokeOpacity=".1" strokeWidth="5" />
                    <path d="M60 7C80 7 97 24 97 44C97 64 80 81 60 81C40 81 23 64 23 44C23 24 40 7 60 7Z" strokeOpacity=".2" strokeWidth=".7" />
                    <path d="M60 10C78 9 95 26 94 44C95 62 78 79 60 78C42 79 25 62 26 44C25 26 42 9 60 10Z" strokeOpacity=".5" strokeWidth="1.2" />
                    <path d="M60 15C76 14 90 28 89 44C90 60 76 74 60 73C44 74 30 60 31 44C30 28 44 14 60 15Z" strokeOpacity=".25" strokeWidth=".7" />
                    <path d="M60 20C73 19 85 31 84 44C85 57 73 69 60 68C47 69 35 57 36 44C35 31 47 19 60 20Z" strokeOpacity=".65" strokeWidth="1.2" />
                    <path d="M60 23C72 23 81 32 81 44C81 56 72 65 60 65C48 65 39 56 39 44C39 32 48 23 60 23Z" strokeOpacity=".25" strokeWidth=".7" />
                    <path d="M60 29C68 28.5 75.5 36 75 44C75.5 52 68 59.5 60 59C52 59.5 44.5 52 45 44C44.5 36 52 28.5 60 29Z" strokeOpacity=".6" strokeWidth="1" />
                </g>
                <circle className="doxys-logo-ping" cx="60" cy="44" r="9" strokeOpacity=".5" strokeWidth="1" />
                <circle className="doxys-logo-core" cx="60" cy="44" r="9" fill="var(--game-ink)" fillOpacity=".1" strokeOpacity=".8" strokeWidth="1.2" />
            </g>
        </svg>
    );
}
