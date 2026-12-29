import { FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { lessons } from "@/data/courseCatalog";

export default function AdminLessons() {
  return (
    <main className="mx-auto min-h-screen max-w-[1600px] px-2 py-6 sm:px-2 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Lessons</h1>
        <Link
          to="/en/studio/editor"
          className="rounded-full bg-(--fmi-blue) px-5 py-2.5 text-sm font-semibold text-white"
        >
          Open lesson editor
        </Link>
      </header>

      <section className="mt-6 overflow-hidden rounded-3xl border border-(--border) bg-(--fmi-accent) shadow-sm">
        <div className="divide-y divide-(--border)">
          {lessons.map((lesson) => (
            <article key={`${lesson.courseSlug}-${lesson.language}-${lesson.slug}`} className="flex items-center gap-4 p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-(--navbar-gray) text-(--fmi-blue)">
                <FileText aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold">{lesson.title}</p>
                <p className="truncate text-sm text-(--text-600)">
                  {lesson.courseSlug} · {lesson.language.toUpperCase()}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
