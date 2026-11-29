import type { Language } from "@/i18n";

function getProgressKey(language: Language, courseSlug: string, lessonSlug: string) {
	return `fmi-lib:lesson-progress:${language}:${courseSlug}:${lessonSlug}`;
}

export function readLessonProgress(
	language: Language,
	courseSlug: string,
	lessonSlug: string,
): number {
	const progress = Number(
		localStorage.getItem(getProgressKey(language, courseSlug, lessonSlug)),
	);
	if (!Number.isFinite(progress)) return 0;
	return Math.max(0, Math.min(100, Math.round(progress)));
}

export function saveLessonProgress(
	language: Language,
	courseSlug: string,
	lessonSlug: string,
	progress: number,
): void {
	const normalizedProgress = Math.max(0, Math.min(100, Math.round(progress)));
	localStorage.setItem(
		getProgressKey(language, courseSlug, lessonSlug),
		String(normalizedProgress),
	);
}
