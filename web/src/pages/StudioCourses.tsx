import { useParams } from "react-router-dom";
import CourseSearch from "@/components/CourseSearch";
import { courses } from "@/data/courseCatalog";
import { dictionaries, isLanguage } from "@/i18n";

export default function StudioCourses() {
	const { lang } = useParams();
	if (!isLanguage(lang)) return null;

	const text = dictionaries[lang].courses;

	return (
		<main className="min-h-screen bg-background">
			<div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-12 px-0 pb-8 pt-8 sm:gap-8">
				<header className="flex w-full flex-col items-center gap-4 p-2 text-center sm:gap-2">
					<h1 className="text-4xl font-bold text-(--text-900)">{text.title}</h1>
					<p className="text-lg text-(--text-600)">{text.description}</p>
				</header>
				<CourseSearch
					courses={courses}
					emptyMessage={text.empty}
					language={lang}
					layoutSeed="fmi-lib-studio-course-catalog"
					noResultsMessage={text.noResults}
					placeholder={text.search}
				/>
			</div>
		</main>
	);
}
