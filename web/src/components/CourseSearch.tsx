import CourseMosaic from "@/components/CourseMosaic";
import { courseToItem } from "@/data/catalogPage";
import type { Course } from "@/data/courseCatalog";
import type { Language } from "@/i18n";
import { useState } from "react";

interface CourseSearchProps {
  courses: Course[];
  language: Language;
  layoutSeed: string;
  placeholder: string;
  emptyMessage: string;
  noResultsMessage: string;
  bookmarkable?: boolean;
  // when set, the page owns the search box (see CourseSearchInput) and this component only filters
  query?: string;
}

export default function CourseSearch({
  courses,
  language,
  layoutSeed,
  placeholder,
  emptyMessage,
  noResultsMessage,
  bookmarkable = false,
  query: controlledQuery,
}: CourseSearchProps) {
  const [ownQuery, setQuery] = useState("");
  const query = controlledQuery ?? ownQuery;
  const filteredCourses = filterCourses(courses, query, language);
  const courseGroups = groupCoursesByCategory(filteredCourses, language);

  return (
    <>
      {controlledQuery === undefined && (
        <CourseSearchInput
          onChange={setQuery}
          placeholder={placeholder}
          value={query}
        />
      )}

      <div aria-live="polite" className="w-full p-2 flex flex-col gap-6 sm:gap-4 sm:p-4">
        {courses.length === 0 ? (
          <p className="text-(--text-600)">{emptyMessage}</p>
        ) : filteredCourses.length === 0 ? (
          <p className="text-(--text-600)">{noResultsMessage}</p>
        ) : (
          [...courseGroups].map(([group, groupedCourses]) => (
            <CourseMosaic
              bookmarkable={bookmarkable}
              items={groupedCourses.map((course) => courseToItem(course, language))}
              group={group}
              key={group}
              language={language}
              layoutSeed={layoutSeed}
            />
          ))
        )}
      </div>
    </>
  );
}

export function CourseSearchInput({
  value,
  placeholder,
  onChange,
  className = "w-[50vw] min-w-70",
}: {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <label className="sr-only" htmlFor="course-search">
        {placeholder}
      </label>
      <span className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-slate-500">
        <SearchIcon />
      </span>
      <input
        autoComplete="off"
        className="border border-(--navbar-gray) rounded-3xl w-full h-12 pl-14 pr-6 bg-(--fmi-accent) shadow-md focus:outline-none focus:ring-0 focus:border-(--navbar-gray)"
        id="course-search"
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        type="search"
        value={value}
      />
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
      />
    </svg>
  );
}

function filterCourses(
  courses: Course[],
  query: string,
  language: Language,
): Course[] {
  const normalizedQuery = normalizeSearchText(query.trim());
  if (!normalizedQuery) return courses;

  return courses.filter((course) =>
    [
      course.title[language],
      course.description[language],
      course.category[language],
      course.slug,
    ].some((value) => normalizeSearchText(value).includes(normalizedQuery)),
  );
}

function groupCoursesByCategory(
  courses: Course[],
  language: Language,
): Map<string, Course[]> {
  const groups = new Map<string, Course[]>();
  for (const course of courses) {
    const category = course.category[language];
    const groupedCourses = groups.get(category) ?? [];
    groupedCourses.push(course);
    groups.set(category, groupedCourses);
  }
  return groups;
}

function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase();
}
