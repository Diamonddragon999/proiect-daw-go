import { useEffect, useState } from "react";

const KEY = "fmi-lib:bookmarked-courses";
const EVENT = "fmi-lib:bookmarks";

function read(): string[] {
	try {
		const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
		return Array.isArray(saved) ? saved.filter((slug): slug is string => typeof slug === "string") : [];
	} catch {
		return [];
	}
}

export function useBookmarks() {
	const [slugs, setSlugs] = useState(read);
	useEffect(() => {
		const sync = () => setSlugs(read());
		window.addEventListener(EVENT, sync);
		window.addEventListener("storage", sync);
		return () => {
			window.removeEventListener(EVENT, sync);
			window.removeEventListener("storage", sync);
		};
	}, []);
	const toggle = (slug: string) => {
		const current = read();
		const next = current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug];
		localStorage.setItem(KEY, JSON.stringify(next));
		window.dispatchEvent(new Event(EVENT));
	};
	return { slugs, has: (slug: string) => slugs.includes(slug), toggle };
}
