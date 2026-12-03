import BackgroundArtwork from "@/components/BackgroundArtwork";

export default function CourseCard({
  name,
  description,
  mosaic = false,
  patternIndex = 0,
}: {
  name: string;
  description?: string;
  mosaic?: boolean;
  patternIndex?: number;
}) {
  return (
    <article
      className={`group relative isolate flex h-full min-h-40 w-full overflow-hidden rounded-[2rem] bg-(--fmi-accent) p-6 text-left shadow-md transition duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md focus-within:ring-2 focus-within:ring-sky-500/40 sm:rounded-full sm:shadow-xl sm:hover:shadow-lg ${
        mosaic
          ? "lg:min-h-0 lg:rounded-3xl lg:border-0 lg:p-2 lg:shadow-none"
          : ""
      }`}
    >
      <BackgroundArtwork patternIndex={patternIndex} variant="course-pattern" />
      <div className="relative z-10 flex max-w-[88%] flex-col justify-center gap-2 sm:max-w-[76%] lg:max-w-[92%]">
        <h2 className="text-xl font-bold leading-tight tracking-tight text-(--text-900) sm:text-2xl lg:text-xl">
          {name}
        </h2>
        {description && (
          <p className="line-clamp-2 text-sm leading-relaxed text-(--text-600) sm:text-base lg:text-sm lg:leading-5">
            {description}
          </p>
        )}
      </div>
    </article>
  );
}
