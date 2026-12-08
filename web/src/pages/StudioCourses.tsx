import { useState } from "react";
import { ArrowDown, Bookmark } from "lucide-react";
import { useParams } from "react-router-dom";
import CourseCarousel from "@/components/CourseCarousel";
import CourseMosaic from "@/components/CourseMosaic";
import CourseSearch, { CourseSearchInput } from "@/components/CourseSearch";
import { useBookmarks } from "@/data/bookmarks";
import { courseToItem, localize, resolveCourseRefs, useCatalogPage, type CatalogSection } from "@/data/catalogPage";
import { courses } from "@/data/courseCatalog";
import { dictionaries, isLanguage, type Language } from "@/i18n";

const sectionTitle = "text-2xl font-bold text-(--text-900) sm:text-3xl";

export default function StudioCourses() {
	const { lang } = useParams();
	const config = useCatalogPage();
	const bookmarks = useBookmarks();
	const [query, setQuery] = useState("");
	if (!isLanguage(lang)) return null;

	const text = dictionaries[lang].courses;
	// a search always answers from the full catalog; the curated rows would only push the results out of sight
	const searching = query.trim() !== "";

	const renderSection = (section: CatalogSection, index: number) => {
		const key = `${section.type}-${index}`;
		switch (section.type) {
			case "carousel": {
				const items = resolveCourseRefs(section.courses, lang, { catalogOnly: true });
				if (items.length === 0) return null;
				return (
					<CourseCarousel
						items={items}
						key={key}
						language={lang}
						title={localize(section.title, lang, text.featuredTitle)}
					/>
				);
			}
			case "bookmarked": {
				const items = courses.filter((course) => bookmarks.has(course.slug)).map((course) => courseToItem(course, lang));
				return (
					<section className="flex w-full flex-col gap-4 px-2 sm:px-4" key={key}>
						<h2 className={sectionTitle}>{localize(section.title, lang, text.bookmarkedTitle)}</h2>
						{items.length > 0 ? (
							<CourseMosaic bookmarkable items={items} language={lang} layoutSeed="fmi-lib-bookmarked-courses" />
						) : (
							<BookmarkedEmpty
								description={localize(section.empty, lang, text.bookmarkedEmpty)}
								language={lang}
							/>
						)}
					</section>
				);
			}
			case "mosaic": {
				const items = resolveCourseRefs(section.courses, lang);
				if (items.length === 0) return null;
				return (
					<section className="flex w-full flex-col gap-4 px-2 sm:px-4" key={key}>
						{section.title !== undefined && <h2 className={sectionTitle}>{localize(section.title, lang, "")}</h2>}
						<CourseMosaic bookmarkable items={items} language={lang} layoutSeed={`fmi-lib-studio-mosaic-${index}`} />
					</section>
				);
			}
			case "catalog":
				return <CatalogBrowser key={key} language={lang} query={query} title={localize(section.title, lang, text.all)} />;
		}
	};

	const catalogTitle = localize(
		config.sections.find((section) => section.type === "catalog")?.title,
		lang,
		text.all,
	);

	return (
		<main className="min-h-screen bg-background">
			<div className="flex w-full flex-col items-center gap-8 pt-6 pb-8 md:pt-8">
				<header className="flex w-full flex-col items-center gap-4 px-2 sm:flex-row sm:justify-between sm:px-4">
					<h1 className="text-center text-5xl font-semibold tracking-tight text-(--text-900) sm:text-left sm:text-4xl sm:font-bold lg:text-5xl">{text.title}</h1>
					<CourseSearchInput
						className="w-full sm:w-96"
						onChange={setQuery}
						placeholder={text.search}
						value={query}
					/>
				</header>
				{searching ? (
					<div className="mx-auto flex w-full max-w-7xl flex-col items-center">
						<CatalogBrowser language={lang} query={query} title={catalogTitle} />
					</div>
				) : (
					config.sections.map((section, index) => {
						const node = renderSection(section, index);
						return section.type === "carousel" || node === null ? (
							node
						) : (
							<div className="mx-auto flex w-full max-w-7xl flex-col items-center" key={`${section.type}-${index}`}>
								{node}
							</div>
						);
					})
				)}
			</div>
		</main>
	);
}

function CatalogBrowser({ language, query, title }: { language: Language; query: string; title: string }) {
	const text = dictionaries[language].courses;
	return (
		<section className="flex w-full scroll-mt-6 flex-col items-center gap-6" id="all-courses">
			<h2 className={`w-full px-2 sm:px-4 ${sectionTitle}`}>{title}</h2>
			<CourseSearch
				bookmarkable
				courses={courses}
				emptyMessage={text.empty}
				language={language}
				layoutSeed="fmi-lib-studio-course-catalog"
				noResultsMessage={text.noResults}
				placeholder={text.search}
				query={query}
			/>
		</section>
	);
}

function BookmarkedEmpty({ description, language }: { description: string; language: Language }) {
	const text = dictionaries[language].courses;
	return (
		<div className="relative isolate flex flex-col items-center gap-6 overflow-hidden rounded-[2rem] border border-(--border) bg-(--fmi-accent) px-6 py-10 text-center sm:flex-row sm:gap-10 sm:px-12 sm:text-left">
			<span
				aria-hidden="true"
				className="pointer-events-none absolute -top-16 -right-16 -z-10 size-56 rounded-full border-[28px] border-(--fmi-blue)/[0.07] dark:border-(--fmi-light-blue)/10"
			/>
			<div aria-hidden="true" className="relative h-32 w-48 shrink-0">
				<span className="absolute top-3 left-0 h-24 w-32 -rotate-12 rounded-2xl bg-(--navbar-gray) ring-1 ring-(--border)" />
				<span className="absolute top-1 right-1 h-24 w-32 rotate-9 rounded-2xl bg-(--navbar-gray-highlight)/60 ring-1 ring-(--border)" />
				<span className="absolute top-4 left-8 flex h-24 w-32 flex-col justify-end gap-2 rounded-2xl bg-(--fmi-blue) p-3 shadow-xl">
					<span className="h-2 w-16 rounded-full bg-white/80" />
					<span className="h-1.5 w-10 rounded-full bg-white/40" />
					<span className="absolute -top-3 -right-3 grid size-9 place-items-center rounded-full bg-white text-(--fmi-blue) shadow-lg ring-4 ring-(--fmi-accent)">
						<Bookmark className="size-4 fill-current" />
					</span>
				</span>
			</div>
			<div className="flex min-w-0 flex-1 flex-col items-center gap-2 sm:items-start">
				<h3 className="text-xl font-semibold tracking-tight text-(--text-900)">{text.bookmarkedEmptyTitle}</h3>
				<p className="max-w-md text-(--text-600)">{description}</p>
				<button
					className="group mt-3 inline-flex items-center gap-2 rounded-full bg-(--fmi-blue) px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-[filter,scale] hover:brightness-110 active:scale-[0.97]"
					onClick={() => document.getElementById("all-courses")?.scrollIntoView({ behavior: "smooth", block: "start" })}
					type="button"
				>
					{text.bookmarkedBrowse}
					<ArrowDown aria-hidden="true" className="size-4 transition-transform group-hover:translate-y-0.5" />
				</button>
			</div>
		</div>
	);
}
