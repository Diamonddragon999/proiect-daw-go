type CoursePattern =
  | "contours"
  | "ribbon"
  | "scatter"
  | "fold"
  | "echo"
  | "cells"
  | "arc"
  | "stacks"
  | "waves";

const coursePatterns: CoursePattern[] = [
  "contours",
  "ribbon",
  "scatter",
  "fold",
  "echo",
  "cells",
  "arc",
  "stacks",
  "waves",
];

export default function BackgroundArtwork(
  props:
    | { variant: "course-pattern"; patternIndex?: number }
    | { variant: "dashboard-books" }
    | { variant: "community-ring" }
    | { variant: "social-rings" },
) {
  switch (props.variant) {
    case "course-pattern":
      return (
        <CoursePatternArtwork
          pattern={coursePatterns[(props.patternIndex ?? 0) % coursePatterns.length]}
        />
      );
    case "dashboard-books":
      return <DashboardBooksArtwork />;
    case "community-ring":
      return (
        <div
          aria-hidden="true"
          className="absolute -top-20 -right-16 -z-10 size-64 rounded-full border-[36px] border-(--fmi-light-blue)/30"
        />
      );
    case "social-rings":
      return (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-32 size-72 rounded-full border-[42px] border-white/5"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 right-1/4 size-56 rounded-full border border-white/10"
          />
        </>
      );
  }
}

function CoursePatternArtwork({ pattern }: { pattern: CoursePattern }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute -right-5 -bottom-5 h-[92%] w-[52%] text-(--fmi-blue)/45 transition duration-500 group-hover:rotate-2 group-hover:scale-105 group-hover:text-(--fmi-blue)/65 motion-reduce:transform-none dark:text-(--fmi-light-blue)/40 dark:group-hover:text-(--fmi-light-blue)/60"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      viewBox="0 0 180 150"
    >
      {pattern === "contours" && (
        <>
          <g stroke="currentColor" strokeWidth="1.6">
            <path d="M10 128C47 117 36 70 73 60s34 31 67 13 28-38 47-59" opacity="0.35" />
            <path d="M2 145C48 131 26 83 69 72s42 30 72 12 31-38 48-55" opacity="0.52" />
            <path d="M26 150c49-10 31-57 59-57s31 24 60 8 31-31 42-52" opacity="0.72" />
            <path d="M52 151c35-5 36-40 53-40 21 0 27 17 49 5 18-10 25-24 35-39" opacity="0.9" />
          </g>
          <g fill="currentColor" opacity="0.55">
            <path d="M114 27c7-8 19-5 18 6-1 10-13 13-20 6-4-4-3-8 2-12Z" />
            <circle cx="66" cy="126" r="4" />
          </g>
        </>
      )}
      {pattern === "ribbon" && (
        <>
          <g fill="currentColor">
            <path d="M-9 119C35 62 81 89 108 47c18-28 45-29 79-19v20c-35-13-49-2-61 18-29 51-84 12-126 76Z" opacity="0.12" />
            <path d="M14 142c29-61 72-35 101-73 18-23 35-25 69-20v11c-30-4-41 2-56 22-34 47-78 14-102 69Z" opacity="0.22" />
          </g>
          <path d="M28 153c23-47 59-32 87-63 20-23 39-23 65-15" stroke="currentColor" strokeLinecap="round" strokeWidth="2" opacity="0.75" />
          <path d="M93 28c12-8 27-3 27 11 0 13-15 20-26 12-7-5-7-17-1-23Z" fill="currentColor" opacity="0.5" />
        </>
      )}
      {pattern === "scatter" && (
        <>
          <g fill="currentColor">
            <path d="m117 12 26 5-14 24-18-17Z" opacity="0.32" />
            <path d="m53 67 37-18 10 31-39 15Z" opacity="0.16" />
            <path d="m103 99 48-14 18 30-52 24Z" opacity="0.28" />
            <circle cx="42" cy="130" r="8" opacity="0.42" />
            <circle cx="161" cy="52" r="5" opacity="0.68" />
            <circle cx="88" cy="42" r="3" opacity="0.9" />
          </g>
          <path d="m15 109 15 8m-9-18 17 14m117 28 12 5m-4-15 17 8" stroke="currentColor" strokeLinecap="round" strokeWidth="2" opacity="0.55" />
        </>
      )}
      {pattern === "fold" && (
        <>
          <path d="M22 144 67 23l24 67 67-72-27 137-45-33-64 22Z" fill="currentColor" opacity="0.09" />
          <path d="m67 23 19 99 72-104M22 144l69-54 40 65" stroke="currentColor" strokeWidth="1.7" opacity="0.55" />
          <path d="M91 90 158 18m-27 137-40-33" stroke="currentColor" strokeLinecap="round" strokeWidth="1.2" opacity="0.9" />
        </>
      )}
      {pattern === "echo" && (
        <>
          <path d="M30 151c12-65 36-78 68-79 23-1 39-20 52-53" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
          <path d="M48 153c7-51 27-63 55-66 25-2 39-19 55-48" stroke="currentColor" strokeWidth="2.3" opacity="0.48" />
          <path d="M70 153c4-34 19-47 41-52 24-5 36-18 48-38" stroke="currentColor" strokeWidth="3.1" opacity="0.66" />
          <path d="M94 155c1-20 12-31 29-36 17-5 27-15 36-27" stroke="currentColor" strokeWidth="4" opacity="0.84" />
        </>
      )}
      {pattern === "cells" && (
        <>
          <g fill="currentColor">
            <path d="M28 30c18-17 39-11 40 8 1 15-16 25-31 18-12-6-18-17-9-26Z" opacity="0.1" />
            <path d="M85 18c24-13 43 5 36 25-6 18-27 22-40 10-12-11-8-28 4-35Z" opacity="0.2" />
            <path d="M132 57c28-12 47 15 36 35-9 17-37 12-47-4-8-12 0-26 11-31Z" opacity="0.12" />
            <path d="M58 74c23-15 47-1 43 22-4 20-29 27-45 14-14-11-12-28 2-36Z" opacity="0.26" />
            <path d="M103 116c19-14 45-4 43 17-2 19-26 28-41 17-12-9-13-26-2-34Z" opacity="0.1" />
          </g>
          <g fill="currentColor">
            <circle cx="51" cy="40" r="3.5" opacity="0.65" />
            <circle cx="105" cy="34" r="5" opacity="0.45" />
            <circle cx="150" cy="74" r="3" opacity="0.7" />
            <circle cx="80" cy="92" r="4" opacity="0.7" />
            <circle cx="126" cy="133" r="3" opacity="0.5" />
          </g>
        </>
      )}
      {pattern === "arc" && (
        <>
          <path d="M24 139a88 88 0 0 1 156-48" stroke="currentColor" strokeWidth="22" strokeLinecap="round" opacity="0.08" />
          <path d="M38 142a72 72 0 0 1 126-42" stroke="currentColor" strokeWidth="14" strokeLinecap="round" opacity="0.18" />
          <path d="M54 145a55 55 0 0 1 94-36" stroke="currentColor" strokeWidth="8" strokeLinecap="round" opacity="0.3" />
          <path d="M74 143a34 34 0 0 1 59-23" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <circle cx="146" cy="108" r="5" fill="currentColor" opacity="0.75" />
        </>
      )}
      {pattern === "stacks" && (
        <>
          <g fill="currentColor" stroke="currentColor" strokeWidth="1.2">
            <path d="m24 135 45-25 28 17-45 28Z" opacity="0.12" />
            <path d="m61 101 41-23 27 16-42 26Z" opacity="0.2" />
            <path d="m96 65 37-22 25 15-38 24Z" opacity="0.3" />
            <path d="m124 31 31-18 20 12-32 20Z" opacity="0.42" />
          </g>
          <g stroke="currentColor" strokeWidth="1.3" opacity="0.65">
            <path d="M24 135v-17l45-25v17ZM61 101V86l41-23v15ZM96 65V52l37-22v13Z" fill="currentColor" fillOpacity="0.08" />
          </g>
        </>
      )}
      {pattern === "waves" && (
        <>
          <path d="M5 118c26-33 47-35 70-9s45 22 67-9 34-31 52-8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.32" />
          <path d="M2 135c29-31 51-28 73-3s43 23 65-5 33-31 50-11" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" opacity="0.5" />
          <path d="M15 151c25-22 45-18 64 2s40 16 58-6 29-22 43-8" stroke="currentColor" strokeWidth="5" strokeLinecap="round" opacity="0.72" />
          <path d="M20 84c22-25 39-28 58-8s39 19 57-5 33-24 49-8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.42" />
        </>
      )}
    </svg>
  );
}

function DashboardBooksArtwork() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full text-(--fmi-light-blue)/45"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 1000 180"
    >
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5">
        <BookArtwork x={145} y={48} rotation={-8} />
        <BookArtwork x={435} y={58} rotation={6} />
        <BookArtwork x={750} y={38} rotation={-5} />
      </g>
      <g stroke="white" strokeLinecap="round" strokeOpacity="0.24" strokeWidth="3">
        <path d="m156 68 18-3m-18 12 18-3m-18 12 18-3m37-14 17 3m-17 8 17 3m-17 8 17 3" />
        <path d="m446 78 18-3m-18 12 18-3m-18 12 18-3m37-14 17 3m-17 8 17 3m-17 8 17 3" />
        <path d="m761 58 18-3m-18 12 18-3m-18 12 18-3m37-14 17 3m-17 8 17 3m-17 8 17 3" />
      </g>
    </svg>
  );
}

function BookArtwork({
  x,
  y,
  rotation,
}: {
  x: number;
  y: number;
  rotation: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotation} 42 38)`}>
      <path d="M4 10c13-6 26-5 38 2v58c-12-7-25-8-38-2V10Z" />
      <path d="M42 12c12-7 25-8 38-2v58c-13-6-26-5-38 2V12Z" />
      <path d="M42 12v58" />
    </g>
  );
}
