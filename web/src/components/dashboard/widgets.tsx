import { ArrowUpRight, BarChart3, BookMarked, BookOpen, PencilRuler, UsersRound, Zap, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import DashboardCard from "@/components/dashboard/DashboardCard";
import type { WidgetDefinition } from "@/components/dashboard/DashboardBoard";
import { courses, lessons } from "@/data/courseCatalog";
import { STAT_PERIODS, statLabels, useDashboardPrefs, WIDGET_WIDTHS, type DashboardWidget, type StatPeriod, type StatType } from "@/data/dashboardPrefs";
import { readLastLesson, readLessonProgress } from "@/data/lessonProgress";
import { dictionaries, type Language } from "@/i18n";

// shortcut: demo numbers, replace with real stats once the backend tracks them
const STATS: Record<StatType, Record<StatPeriod, number[]>> = {
	lessons: {
		today: [0, 1, 0, 1, 0, 1],
		weekly: [2, 3, 1, 4, 2, 3, 3],
		monthly: [12, 18, 14, 18],
		yearly: [14, 18, 16, 23, 19, 21, 17, 26, 24, 22, 20, 28],
	},
	courses: {
		today: [0, 1, 0, 0, 0, 0],
		weekly: [0, 1, 0, 1, 0, 0, 1],
		monthly: [1, 3, 2, 2],
		yearly: [1, 2, 1, 2, 2, 1, 2, 1, 2, 2, 1, 2],
	},
	studyTime: {
		today: [0.1, 0.2, 0.1, 0.3, 0.1, 0.2],
		weekly: [0.5, 1.2, 0.8, 1.1, 0.7, 0.9, 0.8],
		monthly: [5, 7, 6, 6],
		yearly: [12, 14, 15, 13, 16, 17, 12, 15, 18, 16, 19, 13],
	},
};

function ProgressBar({
	value,
	label,
	className = "h-2.5 flex-1 bg-(--navbar-gray-highlight)",
	fill = "bg-(--fmi-blue)",
}: {
	value: number;
	// without a label the bar is decorative and hidden from assistive tech
	label?: string;
	className?: string;
	fill?: string;
}) {
	return (
		<span
			aria-hidden={label ? undefined : true}
			aria-label={label}
			aria-valuemax={label ? 100 : undefined}
			aria-valuemin={label ? 0 : undefined}
			aria-valuenow={label ? value : undefined}
			className={`block overflow-hidden rounded-full ${className}`}
			role={label ? "progressbar" : undefined}
		>
			<span className={`block h-full rounded-full transition-[width] ${fill}`} style={{ width: `${Math.min(100, value)}%` }} />
		</span>
	);
}

function StatsWidget({ language }: { language: Language }) {
	const text = dictionaries[language].dashboard;
	// the stat type is picked in Settings → Dashboard, the period right here; both are remembered
	const [{ statType, statPeriod: period }, update] = useDashboardPrefs();
	const values = STATS[statType][period];
	const chartMax = Math.max(...values, 1) * 1.12;
	const labels = statLabels(text);
	const chartLabel = text.chart_label.replace("{type}", labels[statType]).replace("{period}", text.period_names[period]);

	return (
		<DashboardCard
			aside={
				<div aria-label={text.stats_period} className="flex rounded-full bg-(--navbar-gray) p-1" role="group">
					{STAT_PERIODS.map((option) => (
						<button
							aria-pressed={period === option}
							className={`rounded-full px-3 py-1.5 text-xs transition-colors ${period === option ? "bg-(--navbar-gray-highlight) font-semibold text-(--text-900)" : "text-(--text-800) hover:bg-(--navbar-gray-highlight)/50"}`}
							key={option}
							onClick={() => update({ statPeriod: option })}
							type="button"
						>
							{labels[option]}
						</button>
					))}
				</div>
			}
			subtitle={labels[statType]}
			title={text.your_stats}
		>
			{/* HTML rather than SVG so the bars stretch into whatever height the board gives the card while the labels keep their size */}
			<div
				aria-label={chartLabel}
				className="mt-1 grid min-h-32 flex-1 grid-cols-[1.75rem_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] gap-x-2 gap-y-2"
				role="img"
			>
				<div aria-hidden="true" className="relative text-right text-xs text-(--text-500)">
					{[1, 0.5, 0].map((fraction) => (
						<span className="absolute right-0 -translate-y-1/2" key={fraction} style={{ top: `${(1 - fraction) * 100}%` }}>
							{Math.round(chartMax * fraction)}
						</span>
					))}
				</div>
				<div className="relative flex border-b border-(--fmi-blue)/20">
					{[0, 50].map((top) => (
						<span aria-hidden="true" className="absolute inset-x-0 border-t border-dashed border-(--fmi-blue)/10" key={top} style={{ top: `${top}%` }} />
					))}
					{values.map((value, index) => (
						<div className="flex flex-1 justify-center" key={index} title={`${text.axis[period][index]}: ${value}`}>
							<div className={`flex w-[78%] items-end overflow-hidden bg-(--fmi-blue)/6 ${values.length <= 4 ? "rounded-md" : "rounded-lg"}`}>
								<div
									className="w-full rounded-[inherit] bg-linear-to-b from-(--fmi-blue)/90 to-(--fmi-blue)/45 transition-[height] duration-300"
									style={{ height: `max(${(value / chartMax) * 100}%, 2px)` }}
								/>
							</div>
						</div>
					))}
				</div>
				<div aria-hidden="true" className="col-start-2 flex text-xs text-(--text-500)">
					{values.map((_, index) => (
						<span className="flex-1 truncate text-center" key={index}>
							{text.axis[period][index]}
						</span>
					))}
				</div>
			</div>
		</DashboardCard>
	);
}

function FriendsWidget({ language }: { language: Language }) {
	const text = dictionaries[language].dashboard;
	// shortcut: demo friends until the social backend exists
	const friends = [
		{ name: "Alex Morgan", lessons: 24, initials: "AM" },
		{ name: "Mira Ionescu", lessons: 18, initials: "MI" },
		{ name: "David Pop", lessons: 12, initials: "DP" },
	];

	return (
		<DashboardCard action={{ to: `/${language}/studio/social`, label: text.view_community }} title={text.friends}>
			<ul className="flex flex-1 flex-col">
				{friends.map((friend) => (
					<li className="flex flex-1 items-center gap-3 border-b border-(--border) py-2.5 first:pt-0 last:border-b-0 last:pb-0" key={friend.name}>
						<span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-(--navbar-gray) text-xs font-semibold text-(--text-800)">
							{friend.initials}
						</span>
						<span className="min-w-0 flex-1 truncate text-sm font-medium text-(--text-900)">{friend.name}</span>
						<span className="shrink-0 text-xs text-(--text-500)">
							{friend.lessons} {text.lessons_unit}
						</span>
					</li>
				))}
			</ul>
		</DashboardCard>
	);
}

function CoursesWidget({ language }: { language: Language }) {
	const text = dictionaries[language].dashboard;
	const rows = courses
		.slice(0, 3)
		.map((course) => {
			const progresses = lessons
				.filter((lesson) => lesson.language === language && lesson.courseSlug === course.slug)
				.map((lesson) => readLessonProgress(language, lesson.courseSlug, lesson.slug));
			const progress = progresses.length ? Math.round(progresses.reduce((sum, value) => sum + value, 0) / progresses.length) : 0;
			return { course, lessonCount: progresses.length, progress, completed: progresses.filter((value) => value >= 100).length };
		})
		.sort((left, right) => right.progress - left.progress);

	return (
		<DashboardCard action={{ to: `/${language}/studio/courses`, label: text.view_all_courses }} className="@container" title={text.your_courses}>
			<div className="flex flex-1 flex-col">
				{rows.map(({ course, lessonCount, progress, completed }) => (
					<Link
						className="group/course grid flex-1 grid-cols-1 content-center gap-2 border-b border-(--border) py-4 first:pt-0 last:border-b-0 last:pb-0 @lg:grid-cols-[minmax(0,1.2fr)_minmax(7rem,0.8fr)_minmax(6rem,auto)] @lg:items-center @lg:gap-5"
						key={course.slug}
						to={`/${language}/courses/${course.slug}`}
					>
						<span className="min-w-0 truncate font-semibold text-(--text-900) group-hover/course:text-(--fmi-blue)">{course.title[language]}</span>
						<span className="flex items-center gap-3">
							<ProgressBar label={`${course.title[language]} ${text.progress}`} value={progress} />
							<span className="w-10 text-right text-xs font-semibold text-(--text-700)">{progress}%</span>
						</span>
						<span className="text-xs text-(--text-600) @lg:text-right">
							{completed}/{lessonCount} {text.lessons_unit}
						</span>
					</Link>
				))}
			</div>
		</DashboardCard>
	);
}

function LastLessonWidget({ language }: { language: Language }) {
	const text = dictionaries[language].dashboard;
	const last = readLastLesson(language);
	const lesson = last
		? lessons.find((item) => item.language === language && item.courseSlug === last.courseSlug && item.slug === last.lessonSlug)
		: undefined;
	const course = lesson && courses.find((entry) => entry.slug === lesson.courseSlug);
	const progress = lesson ? readLessonProgress(language, lesson.courseSlug, lesson.slug) : 0;

	return (
		<DashboardCard title={text.last_lesson}>
			{lesson ? (
				<Link
					className="group flex flex-1 flex-col justify-between gap-6 rounded-3xl bg-(--fmi-blue) p-5 text-white shadow-lg transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--fmi-light-blue)"
					to={`/${language}/courses/${lesson.courseSlug}/${lesson.slug}`}
				>
					<span className="flex items-start gap-3">
						<span className="min-w-0 flex-1">
							<span className="line-clamp-2 text-xl font-semibold leading-tight">{lesson.title}</span>
							<span className="mt-1.5 block truncate text-sm text-(--text-white-800)">{course?.title[language] ?? lesson.courseSlug}</span>
						</span>
						<span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
							<ArrowUpRight aria-hidden="true" className="size-5" />
						</span>
					</span>
					<span className="flex flex-col gap-2">
						<span className="flex items-center justify-between text-sm">
							<span className="text-(--text-white-800)">{text.last_lesson_continue}</span>
							<span className="font-semibold">{progress}%</span>
						</span>
						<ProgressBar className="h-2 bg-white/20" fill="bg-white" label={text.lesson_reading_progress} value={progress} />
					</span>
				</Link>
			) : (
				<div className="flex flex-1 flex-col items-start justify-center gap-3 rounded-3xl bg-(--navbar-gray) p-5">
					<p className="text-sm text-(--text-600)">{text.last_lesson_empty}</p>
					<Link className="rounded-full bg-(--fmi-blue) px-4 py-2 text-sm font-medium text-white transition-[filter] hover:brightness-110" to={`/${language}/courses`}>
						{text.browse_courses}
					</Link>
				</div>
			)}
		</DashboardCard>
	);
}

function QuickAction({ to, title, icon: Icon }: { to: string; title: string; icon: LucideIcon }) {
	return (
		<Link
			className="group flex min-h-28 w-full flex-col justify-between rounded-3xl border border-(--border) bg-(--fmi-accent) p-4 text-(--text-900) shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--fmi-light-blue)"
			to={to}
		>
			<span className="flex items-start justify-between gap-3">
				<span className="grid size-10 place-items-center rounded-2xl bg-(--fmi-blue) text-white shadow-sm">
					<Icon aria-hidden="true" className="size-5" />
				</span>
				<ArrowUpRight aria-hidden="true" className="size-4 text-(--text-500) transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
			</span>
			<span className="text-base font-semibold leading-tight">{title}</span>
		</Link>
	);
}

function ActionsWidget({ language }: { language: Language }) {
	const text = dictionaries[language].dashboard;
	return (
		<DashboardCard bare title={text.quick_actions}>
			<div className="grid flex-1 grid-cols-2 gap-3">
				<QuickAction icon={BookOpen} title={text.browse_courses} to={`/${language}/studio/courses`} />
				<QuickAction icon={PencilRuler} title={text.create_lesson} to={`/${language}/studio/editor`} />
			</div>
		</DashboardCard>
	);
}

export function dashboardWidgets(language: Language): Record<DashboardWidget, WidgetDefinition> {
	const text = dictionaries[language].dashboard;
	const define = (id: DashboardWidget, title: string, icon: LucideIcon, content: React.ReactNode, maxStretch?: number): WidgetDefinition => ({
		title,
		icon,
		width: WIDGET_WIDTHS[id],
		maxStretch,
		content,
	});
	// the chart soaks up any height; lists and buttons stop before they look hollow
	return {
		courses: define("courses", text.your_courses, BookOpen, <CoursesWidget language={language} />, 1.8),
		stats: define("stats", text.your_stats, BarChart3, <StatsWidget language={language} />),
		actions: define("actions", text.quick_actions, Zap, <ActionsWidget language={language} />, 1.15),
		friends: define("friends", text.friends, UsersRound, <FriendsWidget language={language} />, 1.6),
		lastLesson: define("lastLesson", text.last_lesson, BookMarked, <LastLessonWidget language={language} />, 1.6),
	};
}
