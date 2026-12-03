import {
  ArrowLeft,
  BookOpen,
  BookOpenCheck,
  ChevronRight,
  CirclePlay,
  ExternalLink,
  FolderGit2,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import type { ReactNode } from "react";
import { API_URL, useFetch } from "@/hooks/useFetch";
import {
  courses,
  getGitHubTreeUrl,
  lessons,
  type Course,
  type CourseSource,
  type Lesson,
} from "@/data/courseCatalog";
import { isLanguage, type Language } from "@/i18n";


function useCourseDescription(title: string | undefined) {
  const data = useFetch<{ description?: string }>(
    title ? `${API_URL}/courses?name=${encodeURIComponent(title)}` : null,
    [title],
  );
  return data?.description ?? "";
}

export default function CourseDetail() {
  const { lang, courseId } = useParams();

  const course = courses.find((item) => item.slug === courseId);
  const courseDescription = useCourseDescription(isLanguage(lang) ? course?.title[lang] : undefined,);

  if (!isLanguage(lang) || !courseId) return null;
  if (!course) return <CourseNotFound language={lang} />;

  const courseLessons = lessons
    .filter(
      (lesson) =>
        lesson.courseSlug === course.slug && lesson.language === lang,
    )
    .sort((left, right) => left.order - right.order);

  return (

    <main className="min-h-screen bg-background flex flex-row py-12 px-28">
        <div className="flex flex-col items-center gap-2">
          <CourseHero
            course={course}
            language={lang}
            lessonCount={courseLessons.length}
          />
          <h1>Course Description</h1>
          <p>{courseDescription}</p>
        </div>
        <div className="flex flex-col items-baseline w-full  py-4 px-8">
          <CourseMetadata
            course={course}
            language={lang}
            lessonCount={courseLessons.length}
          />
        </div>
    </main>
  );
}

function CourseNotFound({ language }: { language: Language }) {
  return (
    <main className="min-h-screen bg-background px-6 py-12">
      <p className="mx-auto max-w-4xl text-(--text-600)">
        {language === "ro" ? "Cursul nu a fost găsit." : "Course not found."}
      </p>
    </main>
  );
}

function CourseMetadata({
  course,
  language,
  lessonCount,
}: {
  course: Course;
  language: Language;
  lessonCount: number;
}){
  return (
    <div>
          <span className="w-fit rounded-4xl bg-(--fmi-accent) px-3 py-1 text-sm text-(--text-800)">
            {course.category[language]}
          </span>

        <div className="mt-2 flex flex-col gap-x-6 gap-y-3 pt-5 text-base text-(--text-700)">
          <CourseStat
            icon={<FolderGit2 aria-hidden="true" className="size-4" />}
            label={language === "ro" ? "surse" : "sources"}
            value={course.sources.length}
          />
          <CourseStat
            icon={<BookOpen aria-hidden="true" className="size-4" />}
            label={language === "ro" ? "lecții" : "lessons"}
            value={lessonCount}
          />
        </div>
    </div>
  );
}

function BackToCourses({ language }: { language: Language }) {
  return (
    <Link
      className="group col-span-full inline-flex w-fit items-center gap-2 rounded-4xl bg-(--fmi-accent) px-4 py-2 text-sm font-semibold text-(--text-800) transition hover:bg-(--navbar-gray)"
      to={`/${language}/courses`}
    >
      <ArrowLeft
        aria-hidden="true"
        className="size-4 transition group-hover:-translate-x-0.5"
      />
      {language === "ro" ? "Toate cursurile" : "All courses"}
    </Link>
  );
}

function CourseHero({
  course,
  language,
  lessonCount,
}: {
  course: Course;
  language: Language;
  lessonCount: number;
}) {
  return (
    <header className="bg-(--fmi-blue) px-6 py-4 shadow-xl rounded-4xl w-[50vw] h-[50vh]">
      <div className="flex w-full flex-col gap-4 justify-between h-full">
        <BackToCourses language={language} />
        <div className="flex flex-row justify-between items-center">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-(--text-white-900)">
            {course.title[language]}
          </h1>
        </div>
      </div>
    </header>
  );
}

function CourseStat({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: number;
}) {
  return (
    <span className="inline-flex items-center gap-2">
      {icon}
      {value} {label}
    </span>
  );
}

function CourseLessons({
  courseHref,
  language,
  lessons: courseLessons,
}: {
  courseHref: string;
  language: Language;
  lessons: Lesson[];
}) {
  return (
    <aside className="flex max-h-[34rem] min-h-0 w-full flex-col gap-4 overflow-hidden rounded-2xl border border-(--border) bg-(--fmi-accent) p-5 sm:p-6 lg:col-start-2 lg:row-start-2">
      <div className="flex items-baseline justify-between gap-4 border-b border-(--border) pb-3">
        <h2 className="text-xl font-bold text-(--text-900)">
          {language === "ro" ? "Lecții" : "Lessons"}
        </h2>
        <span className="text-sm text-(--text-500)">{courseLessons.length}</span>
      </div>
      <ol className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
        {courseLessons.map((lesson, index) => (
          <CourseLesson
            index={index}
            key={lesson.slug}
            language={language}
            lesson={lesson}
            lessonHref={`${courseHref}/${lesson.slug}`}
          />
        ))}
      </ol>
    </aside>
  );
}

function CourseLesson({
  index,
  language,
  lesson,
  lessonHref,
}: {
  index: number;
  language: Language;
  lesson: Lesson;
  lessonHref: string;
}) {
  return (
    <li>
      <Link
        className="group flex items-start gap-3 rounded-lg border border-(--border) bg-background p-3 transition-colors hover:bg-(--navbar-gray)"
        to={lessonHref}
      >
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-(--navbar-gray) text-(--text-600)">
          <CirclePlay aria-hidden="true" className="size-[18px]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="mb-1 block text-sm text-(--text-500)">
            {language === "ro" ? `Lecția ${index + 1}` : `Lesson ${index + 1}`}
          </span>
          <span className="block text-base font-semibold leading-5 text-(--text-900)">
            {lesson.title}
          </span>
          <span className="mt-1 block text-sm leading-5 text-(--text-600)">
            {lesson.description}
          </span>
        </span>
        <ChevronRight
          aria-hidden="true"
          className="mt-1 size-4 shrink-0 text-(--text-500) group-hover:text-(--text-800)"
        />
      </Link>
    </li>
  );
}

function CourseDescription({
  course,
  hasLessons,
  language,
}: {
  course: Course;
  hasLessons: boolean;
  language: Language;
}) {
  const description = course.description[language];
  const fallback =
    language === "ro"
      ? "Răsfoiește lecțiile și materialele disponibile pentru acest curs."
      : "Browse the lessons and course materials available for this subject.";

  return (
    <section
      className={`flex min-w-0 flex-col gap-3 py-1 ${
        hasLessons ? "lg:col-start-1 lg:row-start-3" : "lg:col-span-full"
      }`}
    >
      <h2 className="text-2xl font-bold tracking-tight text-(--text-900)">
        {language === "ro" ? "Despre curs" : "About this course"}
      </h2>
      <p className="max-w-3xl text-base leading-7 text-(--text-600) sm:text-lg sm:leading-8">
        {description && description !== course.category[language]
          ? description
          : fallback}
      </p>
    </section>
  );
}

function CourseSources({
  language,
  sources,
}: {
  language: Language;
  sources: CourseSource[];
}) {
  return (
    <section className="col-span-full flex min-w-0 flex-col gap-6">
      {sources.map((source) => (
        <CourseSourceCard key={source.id} language={language} source={source} />
      ))}
      {sources.length === 0 && (
        <p className="rounded-2xl border border-(--border) bg-(--fmi-accent) p-6 text-(--text-600)">
          {language === "ro"
            ? "Nu există încă materiale externe."
            : "No external materials are available yet."}
        </p>
      )}
    </section>
  );
}

function CourseSourceCard({
  language,
  source,
}: {
  language: Language;
  source: CourseSource;
}) {
  return (
    <article className="flex flex-col gap-5 rounded-2xl border border-(--border) bg-(--fmi-accent) p-5 sm:p-6">
      <div className="flex flex-col gap-3 border-b border-(--border) pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-(--navbar-gray) text-(--text-600)">
            <FolderGit2 aria-hidden="true" className="size-5" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-(--text-500)">
              {language === "ro"
                ? "Materiale externe"
                : "External materials"}
            </p>
            <h2 className="text-lg font-bold text-(--text-900)">
              {source.label}
            </h2>
          </div>
        </div>
        <a
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-(--border) px-4 py-2 text-sm font-semibold text-(--text-800) transition hover:bg-(--navbar-gray)"
          href={getGitHubTreeUrl(source)}
          rel="noreferrer"
          target="_blank"
        >
          {language === "ro" ? "Vezi repository-ul" : "View repository"}
          <ExternalLink
            aria-hidden="true"
            className="size-3.5 text-(--text-500)"
          />
        </a>
      </div>
      {source.folders.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {source.folders.map((folder) => (
            <CourseSourceFolder folder={folder} key={folder.path} source={source} />
          ))}
        </ul>
      )}
    </article>
  );
}

function CourseSourceFolder({
  folder,
  source,
}: {
  folder: CourseSource["folders"][number];
  source: CourseSource;
}) {
  return (
    <li>
      <a
        className="group flex h-full items-center gap-3 rounded-xl border border-(--border) bg-background p-4 transition hover:bg-(--navbar-gray)"
        href={getGitHubTreeUrl(source, folder.path)}
        rel="noreferrer"
        target="_blank"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-(--text-900)">
            {folder.label}
          </span>
          <span className="block truncate text-xs text-(--text-500)">
            {folder.path}
          </span>
        </span>
        <ChevronRight
          aria-hidden="true"
          className="size-4 shrink-0 text-(--text-500) transition group-hover:translate-x-0.5"
        />
      </a>
    </li>
  );
}
