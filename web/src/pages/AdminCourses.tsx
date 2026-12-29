import { BookOpen } from "lucide-react";
import { courses } from "@/data/courseCatalog";

export default function AdminCourses() {
  return (
    <main className="mx-auto min-h-screen max-w-[1600px] px-2 py-6 sm:px-2 sm:py-8">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Courses</h1>
      </header>

      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        {courses.map((course) => (
          <article key={course.slug} className="rounded-3xl border border-(--border) bg-(--fmi-accent) p-5 shadow-sm">
            <div className="flex items-start gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-(--navbar-gray) text-(--fmi-blue)">
                <BookOpen aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0">
                <h2 className="font-semibold">{course.title.en}</h2>
                <p className="mt-1 line-clamp-2 text-sm leading-6 text-(--text-600)">{course.description.en}</p>
                <p className="mt-3 text-xs text-(--text-500)">
                  {[course.academicYear, course.semester].filter(Boolean).join(" · ") || "No schedule"}
                </p>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
