import { useEffect, useState } from "react";
import defaultConfig from "@/content/catalog-page.json";
import type { MosaicItem } from "@/components/mosaicLayout";
import { courses, type Course } from "@/data/courseCatalog";
import type { Language } from "@/i18n";

/** Text as a plain string, or one string per language. */
export type Localized = string | Partial<Record<Language, string>>;

/**
 * A course in a list: a catalog slug or title, or an object. The year and semester tell apart
 * courses that share a title ("Engleza"), and describe a course the catalog does not have.
 */
export type CourseRef = string | { name: string; year?: string; semester?: string; slug?: string };

export type CatalogSection =
	| { type: "carousel"; title?: Localized; description?: Localized; courses: CourseRef[] }
	| { type: "mosaic"; title?: Localized; courses: CourseRef[] }
	| { type: "bookmarked"; title?: Localized; empty?: Localized }
	| { type: "catalog"; title?: Localized };

export interface CatalogPageConfig {
	sections: CatalogSection[];
}

/** Served by the backend; the bundled catalog-page.json is used until it answers, or when it can't. */
export const CATALOG_PAGE_ENDPOINT = "/api/catalog/layout";

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null && !Array.isArray(value);

function isLocalized(value: unknown): value is Localized {
	return typeof value === "string" || (isRecord(value) && Object.values(value).every((v) => typeof v === "string"));
}

function isCourseRef(value: unknown): value is CourseRef {
	if (typeof value === "string") return value.trim() !== "";
	return (
		isRecord(value) &&
		typeof value.name === "string" &&
		["year", "semester", "slug"].every((key) => value[key] === undefined || typeof value[key] === "string")
	);
}

/** Keeps every valid section and drops the rest, so one bad entry never blanks the page. */
export function parseCatalogPage(raw: unknown): CatalogPageConfig | null {
	if (!isRecord(raw) || !Array.isArray(raw.sections)) return null;
	const sections: CatalogSection[] = [];
	for (const entry of raw.sections) {
		if (!isRecord(entry)) continue;
		const title = isLocalized(entry.title) ? entry.title : undefined;
		const refs = Array.isArray(entry.courses) ? entry.courses.filter(isCourseRef) : [];
		switch (entry.type) {
			case "carousel":
				sections.push({
					type: "carousel",
					title,
					description: isLocalized(entry.description) ? entry.description : undefined,
					courses: refs,
				});
				break;
			case "mosaic":
				sections.push({ type: "mosaic", title, courses: refs });
				break;
			case "bookmarked":
				sections.push({ type: "bookmarked", title, empty: isLocalized(entry.empty) ? entry.empty : undefined });
				break;
			case "catalog":
				sections.push({ type: "catalog", title });
				break;
		}
	}
	return sections.length > 0 ? { sections } : null;
}

export function useCatalogPage(): CatalogPageConfig {
	const [config, setConfig] = useState<CatalogPageConfig>(() => parseCatalogPage(defaultConfig) ?? { sections: [{ type: "catalog" }] });
	useEffect(() => {
		const controller = new AbortController();
		fetch(CATALOG_PAGE_ENDPOINT, { signal: controller.signal })
			.then((response) => (response.ok ? response.json() : null))
			.then((body: unknown) => {
				const remote = parseCatalogPage(body);
				if (remote) setConfig(remote);
			})
			.catch(() => undefined);
		return () => controller.abort();
	}, []);
	return config;
}

export function localize(value: Localized | undefined, language: Language, fallback: string): string {
	if (typeof value === "string") return value;
	return value?.[language] ?? value?.en ?? fallback;
}

const normalize = (value: string) =>
	value
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.trim()
		.toLowerCase();

export function courseToItem(course: Course, language: Language): MosaicItem {
	return {
		key: course.slug,
		slug: course.slug,
		title: course.title[language],
		description: course.description[language],
		meta: course.category[language],
		importance: course.importance,
	};
}

function findCourse(ref: CourseRef): Course | undefined {
	const name = normalize(typeof ref === "string" ? ref : (ref.slug ?? ref.name));
	const bySlug = courses.find((course) => course.slug === name);
	if (bySlug) return bySlug;
	if (typeof ref !== "string" && ref.slug) return undefined;
	const title = normalize(typeof ref === "string" ? ref : ref.name);
	const sameTitle = courses.filter((course) => [course.title.en, course.title.ro].some((t) => normalize(t) === title));
	if (typeof ref === "string") return sameTitle[0];
	const year = ref.year && normalize(ref.year);
	const semester = ref.semester && normalize(ref.semester);
	return (
		sameTitle.find(
			(course) =>
				(!year || normalize(course.academicYear ?? "") === year) &&
				(!semester || normalize(course.semester ?? "") === semester),
		) ?? (year || semester ? undefined : sameTitle[0])
	);
}

/** Catalog courses become linked, bookmarkable tiles; an unmatched named course becomes a plain tile. */
export function resolveCourseRefs(refs: CourseRef[], language: Language, { catalogOnly = false } = {}): MosaicItem[] {
	const seen = new Set<string>();
	const items: MosaicItem[] = [];
	for (const ref of refs) {
		const course = findCourse(ref);
		let item: MosaicItem | undefined;
		if (course) item = courseToItem(course, language);
		else if (!catalogOnly && typeof ref !== "string") {
			const meta = [ref.year, ref.semester].filter(Boolean).join(" · ");
			item = { key: `${ref.name}|${meta}`, title: ref.name, description: meta || undefined, meta: meta || undefined };
		}
		if (item && !seen.has(item.key)) {
			seen.add(item.key);
			items.push(item);
		}
	}
	return items;
}
