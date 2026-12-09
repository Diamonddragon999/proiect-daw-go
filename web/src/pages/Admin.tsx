import {
  ArrowUpRight,
  BookOpen,
  FileText,
  LayoutDashboard,
  Plus,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { courses, lessons } from "@/data/courseCatalog";

const metrics = [
  { label: "Courses", value: courses.length, icon: BookOpen, detail: "In your catalog" },
  { label: "Lessons", value: lessons.length, icon: FileText, detail: "Across all courses" },
];

const destinations = [
  {
    title: "Course catalog",
    description: "Organize courses and shape the learning experience.",
    detail: `${courses.length} courses`,
    icon: BookOpen,
    href: "/en/studio/courses",
    action: "Manage courses",
  },
  {
    title: "Content studio",
    description: "Create and edit lessons for your learners.",
    detail: `${lessons.length} lessons`,
    icon: LayoutDashboard,
    href: "/en/studio/editor",
    action: "Open editor",
  },
];

export default function Admin() {
  return (
    <main className="min-h-screen bg-background px-4 py-6 text-(--text-900) sm:px-8 sm:py-10">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between gap-4">
          <Link to="/admin" className="flex items-center gap-3" aria-label="Doxys admin home">
            <span className="grid size-11 place-items-center rounded-2xl bg-(--fmi-blue) text-white shadow-sm">
              <Sparkles aria-hidden="true" className="size-5" />
            </span>
            <span>
              <span className="block text-sm font-semibold tracking-wide text-(--text-600)">DOXYS</span>
              <span className="block text-xs text-(--text-500)">Administration</span>
            </span>
          </Link>
          <Link
            to="/en"
            className="rounded-full border border-(--border) bg-(--fmi-accent) px-4 py-2.5 text-sm font-medium text-(--text-700) transition-colors hover:bg-(--navbar-gray)"
          >
            View website
          </Link>
        </header>

        <section className="relative mt-8 overflow-hidden rounded-[2rem] bg-(--fmi-blue) px-6 py-8 text-white sm:px-10 sm:py-10">
          <span aria-hidden="true" className="pointer-events-none absolute -right-12 -top-28 size-80 rounded-full border-[48px] border-white/[0.08]" />
          <span aria-hidden="true" className="pointer-events-none absolute -bottom-36 right-40 size-64 rounded-full border-[36px] border-white/[0.06]" />
          <div className="relative max-w-2xl">
            <p className="flex items-center gap-2 text-sm font-medium text-white/75">
              <Sparkles aria-hidden="true" className="size-4" />
              Your workspace
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Admin dashboard</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
              A quick overview of your learning library and the tools to keep it growing.
            </p>
            <Link
              to="/en/studio/editor"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-(--fmi-blue) shadow-sm transition-transform hover:-translate-y-0.5"
            >
              <Plus aria-hidden="true" className="size-4" />
              Create a lesson
              <ArrowUpRight aria-hidden="true" className="ml-1 size-4" />
            </Link>
          </div>
        </section>

        <section aria-label="Library overview" className="mt-6 grid gap-4 sm:grid-cols-2">
          {metrics.map(({ label, value, icon: Icon, detail }) => (
            <article
              key={label}
              className="rounded-3xl border border-(--border) bg-(--fmi-accent) p-5 shadow-sm sm:p-6"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-(--text-600)">{label}</p>
                  <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
                  <p className="mt-1 text-sm text-(--text-500)">{detail}</p>
                </div>
                <span className="grid size-11 place-items-center rounded-2xl bg-(--navbar-gray) text-(--fmi-blue)">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
              </div>
            </article>
          ))}
        </section>

        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-(--fmi-blue)">GET THINGS DONE</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight">Manage your content</h2>
            </div>
            <p className="text-sm text-(--text-600)">Choose a workspace to continue</p>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {destinations.map(({ title, description, detail, icon: Icon, href, action }) => (
              <Link
                key={title}
                to={href}
                className="group rounded-3xl border border-(--border) bg-(--fmi-accent) p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fmi-blue)"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="grid size-12 place-items-center rounded-2xl bg-(--navbar-gray) text-(--fmi-blue)">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <ArrowUpRight aria-hidden="true" className="size-5 text-(--text-500) transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </div>
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-1 min-h-12 text-sm leading-6 text-(--text-600)">{description}</p>
                <div className="mt-5 flex items-center justify-between border-t border-(--border) pt-4">
                  <span className="text-sm text-(--text-500)">{detail}</span>
                  <span className="text-sm font-semibold text-(--fmi-blue)">{action}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
