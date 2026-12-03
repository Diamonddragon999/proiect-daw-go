import CourseCard from "@/components/CourseCard";
import {
  getCoursePlacements,
  getMosaicRowCount,
} from "@/components/mosaicLayout";
import type { Course } from "@/data/courseCatalog";
import type { Language } from "@/i18n";
import { Link } from "react-router-dom";

export default function CourseMosaic({
  courses,
  group,
  language,
  layoutSeed,
}: {
  courses: Course[];
  group: string;
  language: Language;
  layoutSeed: string;
}) {
  const placements = getCoursePlacements(courses, layoutSeed, language);

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-bold text-(--text-900)">{group}</h2>
      <div
        className="flex w-full flex-col gap-4 font-normal lg:grid lg:grid-cols-4 lg:gap-4"
        style={{
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gridTemplateRows: `repeat(${getMosaicRowCount(courses)}, minmax(0, 10rem))`,
        }}
      >
        {placements.map(
          ({ course, column, row, columnSpan, rowSpan }, index) => (
            <Link
              className="block h-48 w-full rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 lg:h-full lg:rounded-3xl"
              key={course.slug}
              style={{
                gridColumn: `${column + 1} / span ${columnSpan}`,
                gridRow: `${row + 1} / span ${rowSpan}`,
              }}
              to={`/${language}/courses/${course.slug}`}
            >
              <CourseCard
                description={course.description[language]}
                mosaic
                name={course.title[language]}
                patternIndex={index}
              />
            </Link>
          ),
        )}
      </div>
    </section>
  );
}
