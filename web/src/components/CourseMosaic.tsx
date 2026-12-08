import BookmarkButton from "@/components/BookmarkButton";
import CourseCard from "@/components/CourseCard";
import {
  getCoursePlacements,
  getMosaicRowCount,
  type MosaicItem,
} from "@/components/mosaicLayout";
import { useBookmarks } from "@/data/bookmarks";
import { dictionaries, type Language } from "@/i18n";
import { Link } from "react-router-dom";

export default function CourseMosaic({
  items,
  group,
  language,
  layoutSeed,
  bookmarkable = false,
}: {
  items: MosaicItem[];
  group?: string;
  // bookmarks belong to the signed-in studio; the public catalog stays the same for everyone
  bookmarkable?: boolean;
  language: Language;
  layoutSeed: string;
}) {
  const placements = getCoursePlacements(items, layoutSeed);
  const bookmarks = useBookmarks();
  const text = dictionaries[language].courses;

  return (
    <section className="flex flex-col gap-4">
      {group && <h2 className="text-xl font-bold text-(--text-900)">{group}</h2>}
      <div
        className="flex w-full flex-col gap-4 font-normal lg:grid lg:grid-cols-4 lg:gap-4"
        style={{
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gridTemplateRows: `repeat(${getMosaicRowCount(items)}, minmax(0, 10rem))`,
        }}
      >
        {placements.map(
          ({ item, column, row, columnSpan, rowSpan }, index) => {
            const { slug } = item;
            const saved = bookmarkable && slug !== undefined && bookmarks.has(slug);
            const card = (
              <CourseCard description={item.description} mosaic name={item.title} patternIndex={index} />
            );
            return (
              <div
                className="group/course relative h-48 w-full lg:h-full"
                key={item.key}
                style={{
                  gridColumn: `${column + 1} / span ${columnSpan}`,
                  gridRow: `${row + 1} / span ${rowSpan}`,
                }}
              >
                {slug ? (
                  <Link
                    className="block size-full rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                    to={`/${language}/courses/${slug}`}
                  >
                    {card}
                  </Link>
                ) : (
                  <div className="size-full">{card}</div>
                )}
                {bookmarkable && slug && (
                  <BookmarkButton
                    active={saved}
                    className={`absolute right-3 bottom-3 z-20 ${saved ? "" : "lg:opacity-0 lg:group-hover/course:opacity-100"}`}
                    label={(saved ? text.bookmarkRemove : text.bookmarkAdd).replace("{name}", item.title)}
                    onToggle={() => bookmarks.toggle(slug)}
                  />
                )}
              </div>
            );
          },
        )}
      </div>
    </section>
  );
}
