import { ArrowLeft, BookOpen, CircleCheck, FolderGit2, House, CirclePlay } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import BackgroundArtwork from "@/components/BackgroundArtwork";
import CourseMessage, { courseMessageActionClass } from "@/components/CourseMessage";
import { MarkdownFormater } from "@/components/MarkdownFormater";
import { courses, lessons, type Course, type Lesson } from "@/data/courseCatalog";
import { getCourseDescription } from "@/data/courseApi";
import { readLessonProgress } from "@/data/lessonProgress";
import { isLanguage, type Language } from "@/i18n";

type CourseTab = "main" | "repositories" | "lessons";

export default function CourseDetail() {
  const [activeTab, setActiveTab] = useState<CourseTab>("main");
  const { lang, courseId } = useParams();
  if (!isLanguage(lang) || !courseId) return null;

  const course = courses.find((item) => item.slug === courseId);
  if (!course) return <CourseNotFound language={lang} />;

  const courseLessons = lessons
    .filter((lesson) => lesson.courseSlug === course.slug && lesson.language === lang)
    .sort((left, right) => left.order - right.order);
  const firstLessonHref = courseLessons[0]
    ? `/${lang}/courses/${course.slug}/${courseLessons[0].slug}`
    : undefined;

  const displayCorrectPage = (tab: CourseTab) => {
    if (tab === "lessons") {
      return (
        <CourseLessonsWorkspace
          key={course.slug}
          course={course}
          language={lang}
          lessons={courseLessons}
        />
      );
    }
    if (tab === "repositories") {
      return <div>nothing here yet</div>;
    }
    return (
      <div className="flex flex-col gap-2">
        <CourseHero
          course={course}
          firstLessonHref={firstLessonHref}
          language={lang}
          lessonCount={courseLessons.length}
        />
        <div className="p-2">
          <CourseDescription key={course.slug} courseSlug={course.slug} language={lang} />
        </div>
      </div>
    );
  };

  return (
    <main className="course-page min-h-screen bg-background px-4 pb-20 pt-8 text-(--text-900) sm:px-6 sm:pt-10 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <LearningSpacesNavigation
          activeTab={activeTab}
          language={lang}
          onTabChange={setActiveTab}
        />
        {displayCorrectPage(activeTab)}
      </div>
    </main>
  );
}

function LearningSpacesNavigation({
  activeTab,
  language,
  onTabChange,
}: {
  activeTab: CourseTab;
  language: Language;
  onTabChange: (tab: CourseTab) => void;
}) {
  const items = [
    {
      label: language === "ro" ? "Pagina principală" : "Main page",
      tab: "main" as const,
      icon: <House aria-hidden="true" className="size-4" />,
    },
    {
      label: language === "ro" ? "Repository-uri" : "Repositories",
      tab: "repositories" as const,
      icon: <FolderGit2 aria-hidden="true" className="size-4" />,
    },
    {
      label: language === "ro" ? "Lecții" : "Lessons",
      tab: "lessons" as const,
      icon: <BookOpen aria-hidden="true" className="size-4" />,
    },
  ];

  return (
    <div className="course-learning-nav mb-8 flex min-w-0 items-center justify-between gap-4 overflow-x-auto rounded-4xl p-1">
      <Link
        className="course-learning-nav-item course-learning-nav-back inline-flex shrink-0 self-stretch items-center gap-2 rounded-4xl px-4 text-sm font-semibold transition"
        to={`/${language}/courses`}
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {language === "ro" ? "Toate cursurile" : "All courses"}
      </Link>
      <nav
        aria-label={language === "ro" ? "Navigare curs" : "Course navigation"}
        className="flex min-w-max shrink-0 items-center gap-1 rounded-4xl bg-(--navbar-gray) p-1"
        role="tablist"
      >
        {items.map((item) => {
          const isActive = item.tab === activeTab;
          return (
            <button
              aria-selected={isActive}
              className={`course-learning-nav-item inline-flex shrink-0 items-center gap-2 rounded-4xl px-3 py-3 text-sm font-semibold transition ${isActive ? "is-active" : ""}`}
              key={item.tab}
              onClick={() => onTabChange(item.tab)}
              role="tab"
              type="button"
            >
              {item.icon}
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

const DEFAULT_LESSON_CATEGORY = "General";

function groupLessonsByCategory(courseLessons: Lesson[]) {
  const groups = new Map<string, Lesson[]>();
  for (const lesson of courseLessons) {
    const name = lesson.category ?? DEFAULT_LESSON_CATEGORY;
    groups.set(name, [...(groups.get(name) ?? []), lesson]);
  }
  return [...groups].map(([name, groupLessons]) => ({ name, lessons: groupLessons }));
}

function getLessonStatus(language: Language, courseSlug: string, lessonSlug: string) {
  const progress = readLessonProgress(language, courseSlug, lessonSlug);
  if (progress >= 100) return "completed";
  if (progress > 0) return "in-progress";
  return "not-started";
}

const lessonStatusStyles = {
  completed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  "in-progress": "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300",
  "not-started": "bg-(--navbar-gray) text-(--text-600)",
} as const;

function CourseLessonsWorkspace({
  course,
  language,
  lessons: courseLessons,
}: {
  course: Course;
  language: Language;
  lessons: Lesson[];
}) {
  const groups = groupLessonsByCategory(courseLessons);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    groups[0]?.name,
  );
  const activeGroup = groups.find((group) => group.name === selectedCategory) ?? groups[0];

  if (!activeGroup) {
    return (
      <CourseMessage
        title={language === "ro" ? "Nu există lecții încă" : "No lessons yet"}
        description={language === "ro"
          ? "Nu există lecții publicate pentru acest curs în limba română. Ajută-ne să adăugăm prima lecție."
          : "There are no published lessons for this course in English yet. Help us add the first one."}
        action={
          <Link className={courseMessageActionClass} to={`/${language}/contribute`}>
            {language === "ro" ? "Află cum poți contribui" : "Learn how to contribute"}
          </Link>
        }
      />
    );
  }

  const statusLabels = {
    completed: language === "ro" ? "Finalizată" : "Completed",
    "in-progress": language === "ro" ? "În lucru" : "In progress",
    "not-started": language === "ro" ? "Nepornită" : "Not started",
  };

  return (
    <section className="course-lessons grid overflow-hidden rounded-[2rem] bg-(--fmi-blue) text-white shadow-xl lg:grid-cols-[18rem_minmax(0,1fr)]">
      <aside className="relative isolate flex flex-col gap-8 px-6 py-8 sm:px-8 sm:py-10">
        <BackgroundArtwork variant="social-rings" />
        <div className="relative z-10">
          <p className="truncate text-sm font-medium text-white/75">{course.title[language]}</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight">
            {language === "ro" ? "Categorii" : "Categories"}
            <span className="ml-2 text-base font-medium text-white/60">({groups.length})</span>
          </h2>
        </div>
        <nav
          aria-label={language === "ro" ? "Categorii de lecții" : "Lesson categories"}
          className="relative z-10 flex flex-col gap-2"
        >
          {groups.map((group) => {
            const isActive = group.name === activeGroup.name;
            return (
              <button
                aria-pressed={isActive}
                className={`flex min-w-0 items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition ${
                  isActive
                    ? "bg-white text-(--fmi-blue) shadow-md"
                    : "text-white/85 hover:bg-white/10 hover:text-white"
                }`}
                key={group.name}
                onClick={() => setSelectedCategory(group.name)}
                type="button"
              >
                <span className="truncate">{group.name}</span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                    isActive ? "bg-(--fmi-blue)/10 text-(--fmi-blue)" : "bg-white/15 text-white"
                  }`}
                >
                  {group.lessons.length}
                </span>
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="m-3 rounded-[1.5rem] bg-(--fmi-accent) px-5 py-6 text-(--text-900) shadow-sm sm:px-8 sm:py-8">
        <div className="flex items-end justify-between gap-4 border-b border-(--border) pb-5">
          <div className="min-w-0">
            <h3 className="truncate text-2xl font-bold tracking-tight">{activeGroup.name}</h3>
            <p className="mt-1 text-sm text-(--text-600)">
              {language === "ro"
                ? `${activeGroup.lessons.length} lecții`
                : `${activeGroup.lessons.length} lessons`}
            </p>
          </div>
        </div>
        <ul className="mt-2 divide-y divide-(--border)">
          {activeGroup.lessons.map((lesson) => {
            const status = getLessonStatus(language, course.slug, lesson.slug);
            return (
              <li key={lesson.slug}>
                <Link
                  className="group flex items-center gap-4 rounded-2xl px-3 py-4 transition hover:bg-(--navbar-gray)"
                  to={`/${language}/courses/${course.slug}/${lesson.slug}`}
                >
                  <span
                    aria-hidden="true"
                    className={`grid size-8 shrink-0 place-items-center rounded-full border-2 ${
                      status === "completed"
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-(--border) text-transparent"
                    }`}
                  >
                    <CircleCheck className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-(--text-900) group-hover:text-(--fmi-blue)">
                      {lesson.title}
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-(--text-600)">
                      {lesson.description}
                    </span>
                  </span>
                  <span
                    className={`hidden shrink-0 rounded-full px-3 py-1 text-xs font-semibold sm:inline-block ${lessonStatusStyles[status]}`}
                  >
                    {statusLabels[status]}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

type DescriptionState =
  | { status: "loading" }
  | { status: "loaded"; description: string | null }
  | { status: "error" };

function CourseDescription({ courseSlug, language }: { courseSlug: string; language: Language }) {
  const [state, setState] = useState<DescriptionState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getCourseDescription(courseSlug)
      .then((description) => {
        if (!cancelled) setState({ status: "loaded", description });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          console.error("Failed to load course description", error);
          setState({ status: "error" });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [courseSlug, attempt]);

  if (state.status === "loading") {
    return <p role="status" className="px-2 py-4 text-(--text-600)">{language === "ro" ? "Se încarcă descrierea cursului…" : "Loading course description…"}</p>;
  }
  if (state.status === "error") {
    return (
      <CourseMessage
        error
        title={language === "ro" ? "Descrierea cursului nu a putut fi încărcată" : "Couldn't load the course description"}
        description={language === "ro" ? "Verifică conexiunea și încearcă din nou." : "Check your connection and try again."}
        action={
          <button className={courseMessageActionClass} type="button" onClick={() => {
            setState({ status: "loading" });
            setAttempt((value) => value + 1);
          }}>
            {language === "ro" ? "Încearcă din nou" : "Try again"}
          </button>
        }
      />
    );
  }
  if (!state.description) {
    return (
      <CourseMessage
        title={language === "ro" ? "Acest curs nu are încă o descriere" : "This course doesn't have a description yet"}
        description={language === "ro" ? "Ajută-ne să scriem o prezentare pentru acest curs." : "Help us write an overview for this course."}
        action={
          <Link className={courseMessageActionClass} to={`/${language}/contribute`}>
            {language === "ro" ? "Află cum poți contribui" : "Learn how to contribute"}
          </Link>
        }
      />
    );
  }
  return <MarkdownFormater>{state.description}</MarkdownFormater>;
}

function CourseNotFound({ language }: { language: Language }) {
  return (
    <main className="min-h-screen bg-background px-6 py-32">
      <div className="mx-auto max-w-4xl">
        <CourseMessage
          title={language === "ro" ? "Cursul nu a fost găsit" : "Course not found"}
          description={language === "ro" ? "Verifică adresa sau explorează lista de cursuri." : "Check the address or explore the course list."}
          action={<Link className={courseMessageActionClass} to={`/${language}/courses`}>{language === "ro" ? "Toate cursurile" : "All courses"}</Link>}
        />
      </div>
    </main>
  );
}

function CourseHero({
  course,
  firstLessonHref,
  language,
  lessonCount,
}: {
  course: Course;
  firstLessonHref?: string;
  language: Language;
  lessonCount: number;
}) {
  const term = [course.academicYear, course.semester].filter(Boolean).join(" · ");

  return (
    <section className="course-hero relative isolate overflow-hidden rounded-[2rem] bg-(--fmi-blue) px-6 py-8 text-white sm:px-10 sm:py-12 lg:px-14">
      <BackgroundArtwork variant="social-rings" />
      <div className="relative z-10">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            {course.title[language]}
          </h1>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {firstLessonHref && (
              <Link
                className="course-hero-button inline-flex items-center gap-2 rounded-md px-5 py-3 text-sm font-bold"
                to={firstLessonHref}
              >
                <CirclePlay aria-hidden="true" className="size-4" />
                {language === "ro" ? "Începe să înveți" : "Start learning"}
              </Link>
            )}
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-5 border-t border-white/20 pt-5 sm:flex-row sm:items-end sm:justify-between">
          {term && <p className="text-sm font-semibold text-white">{term}</p>}
          <CourseStats course={course} language={language} lessonCount={lessonCount} />
        </div>
      </div>
    </section>
  );
}

function CourseStats({
  course,
  language,
  lessonCount,
}: {
  course: Course;
  language: Language;
  lessonCount: number;
}) {
  const stats = [
    {
      label: language === "ro" ? "Lecții" : "Lessons",
      value: String(lessonCount),
    },
    {
      label: language === "ro" ? "Repository-uri" : "Repositories",
      value: String(course.sources.length),
    },
  ];

  return (
    <dl className="ml-auto flex max-w-full items-center justify-end divide-x divide-white/20">
      {stats.map((stat) => (
        <div className="flex min-w-0 items-center gap-2 px-5 first:pl-0 last:pr-0" key={stat.label}>
          <dt className="text-sm font-medium text-white/75">{stat.label}</dt>
          <dd className="text-sm font-bold text-white">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
