import type { ReactNode } from "react";
import BackgroundArtwork from "@/components/BackgroundArtwork";

export default function CourseMessage({
  title,
  description,
  action,
  error = false,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  error?: boolean;
}) {
  return (
    <section
      role={error ? "alert" : undefined}
      className="grid min-h-64 grid-cols-[minmax(2.5rem,1fr)_minmax(0,36rem)_minmax(2.5rem,1fr)] items-center overflow-hidden py-10 sm:py-14"
    >
      <div aria-hidden="true" className="relative h-full min-h-40 scale-x-[-1]">
        <BackgroundArtwork variant="course-pattern" patternIndex={0} />
      </div>
      <div className="px-2 text-center sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight text-(--text-900)">{title}</h2>
        <p className="mt-3 leading-relaxed text-(--text-600)">{description}</p>
        {action && <div className="mt-6">{action}</div>}
      </div>
      <div aria-hidden="true" className="relative h-full min-h-40">
        <BackgroundArtwork variant="course-pattern" patternIndex={4} />
      </div>
    </section>
  );
}

export const courseMessageActionClass =
  "inline-flex rounded-full bg-(--fmi-blue) px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fmi-blue)";
