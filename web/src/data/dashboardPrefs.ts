import { useEffect, useState } from "react";
import type { Board as WidgetBoard } from "@/components/dashboard/layout";
import type { Dictionary } from "@/i18n";

export const DASHBOARD_WIDGETS = ["courses", "stats", "actions", "friends", "lastLesson"] as const;
export type DashboardWidget = (typeof DASHBOARD_WIDGETS)[number];
export type Board = WidgetBoard<DashboardWidget>;
export const STAT_TYPES = ["lessons", "courses", "studyTime"] as const;
export const STAT_PERIODS = ["today", "weekly", "monthly", "yearly"] as const;
export type StatType = (typeof STAT_TYPES)[number];
export type StatPeriod = (typeof STAT_PERIODS)[number];
export type ColumnCount = 1 | 2 | 3;

export type DashboardPrefs = {
	columnCount: ColumnCount;
	density: "comfortable" | "compact";
	greeting: "default" | "time" | "custom";
	customGreeting: string;
	statType: StatType;
	statPeriod: StatPeriod;
	board: Board;
};

const KEY = "fmi-lib:dashboard";
const EVENT = "fmi-lib:dashboard-prefs";
const defaults: DashboardPrefs = {
	columnCount: 2,
	density: "comfortable",
	greeting: "default",
	customGreeting: "",
	statType: "lessons",
	statPeriod: "weekly",
	board: { columns: [["courses", "stats"], ["actions", "friends"]], hidden: ["lastLesson"] },
};

const isWidget = (value: unknown): value is DashboardWidget => DASHBOARD_WIDGETS.includes(value as DashboardWidget);

// Fits any saved board (including the old { main, side, hidden } shape) to `count` columns:
// extra columns fold into the last one, unknown or repeated widgets are dropped, and widgets
// the save has never seen (added in a later version) start hidden.
export function normalizeBoard(raw: unknown, count: ColumnCount): Board {
	const value = (raw ?? {}) as { columns?: unknown; main?: unknown; side?: unknown; hidden?: unknown };
	const list = (v: unknown) => (Array.isArray(v) ? v : []);
	const rawColumns = Array.isArray(value.columns) ? value.columns.map(list) : [list(value.main), list(value.side)];
	const seen = new Set<DashboardWidget>();
	const keep = (items: unknown[]) =>
		items.filter((w): w is DashboardWidget => isWidget(w) && !seen.has(w) && !!seen.add(w));
	const columns = rawColumns.map(keep);
	const hidden = keep(list(value.hidden));
	while (columns.length < count) columns.push([]);
	const fitted = [...columns.slice(0, count - 1), columns.slice(count - 1).flat()];
	return { columns: fitted, hidden: [...hidden, ...DASHBOARD_WIDGETS.filter((w) => !seen.has(w))] };
}

function read(): DashboardPrefs {
	try {
		const { layout, columns, widths: _widths, ...saved } = JSON.parse(localStorage.getItem(KEY) ?? "{}");
		if (!saved.board) {
			// pre-columns saves had layout: "split" | "stacked" and the columns at the top level
			if (layout === "stacked") saved.columnCount = 1;
			if (columns) saved.board = columns;
		}
		const prefs: DashboardPrefs = { ...defaults, ...saved };
		if (![1, 2, 3].includes(prefs.columnCount)) prefs.columnCount = defaults.columnCount;
		if (!STAT_TYPES.includes(prefs.statType)) prefs.statType = defaults.statType;
		if (!STAT_PERIODS.includes(prefs.statPeriod)) prefs.statPeriod = defaults.statPeriod;
		prefs.board = saved.board ? normalizeBoard(saved.board, prefs.columnCount) : normalizeBoard(defaults.board, prefs.columnCount);
		return prefs;
	} catch {
		return defaults;
	}
}

export function useDashboardPrefs() {
	const [prefs, setPrefs] = useState(read);
	useEffect(() => {
		const sync = () => setPrefs(read());
		window.addEventListener(EVENT, sync);
		return () => window.removeEventListener(EVENT, sync);
	}, []);
	const update = (patch: Partial<DashboardPrefs>) => {
		const next = { ...read(), ...patch };
		next.board = normalizeBoard(next.board, next.columnCount);
		localStorage.setItem(KEY, JSON.stringify(next));
		window.dispatchEvent(new Event(EVENT));
	};
	return [prefs, update] as const;
}

// Preferred column widths, relative to a regular widget. Heights aren't declared: the board measures
// each widget's content and shares a column's spare height out in proportion to it.
export const WIDGET_WIDTHS: Record<DashboardWidget, number> = {
	courses: 1.6,
	stats: 1.6,
	lastLesson: 1.2,
	friends: 1,
	actions: 1,
};

export function statLabels(text: Dictionary["dashboard"]): Record<StatType | StatPeriod, string> {
	return {
		lessons: text.lessons,
		courses: text.courses,
		studyTime: text.study_time,
		today: text.today,
		weekly: text.weekly,
		monthly: text.monthly,
		yearly: text.yearly,
	};
}

export function greetingText(prefs: DashboardPrefs, text: Dictionary["dashboard"], name: string) {
	if (prefs.greeting === "custom" && prefs.customGreeting.trim()) return prefs.customGreeting.trim();
	if (prefs.greeting !== "time") return text.welcome;
	const hour = new Date().getHours();
	const base = hour < 12 ? text.greeting_morning : hour < 18 ? text.greeting_afternoon : text.greeting_evening;
	return name.trim() ? `${base}, ${name.trim()}!` : `${base}!`;
}
