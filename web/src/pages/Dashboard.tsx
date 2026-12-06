import {
	ArrowLeft,
	ArrowRight,
	ArrowUpRight,
	Search,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import { courses, lessons } from "@/data/courseCatalog";
import { readLessonProgress } from "@/data/lessonProgress";
import { isLanguage, type Language } from "@/i18n";

function DashboardSearch() {
	const [query, setQuery] = useState("");

	return (
		<div className="relative w-full max-w-80">
			<label className="sr-only" htmlFor="dashboard-search">
				Search lessons
			</label>
			<Search
				aria-hidden="true"
				className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--text-600)"
			/>
			<input
				id="dashboard-search"
				type="search"
				value={query}
				onChange={(event) => setQuery(event.target.value)}
				placeholder="Search lessons..."
				autoComplete="off"
				className="h-10 w-full rounded-3xl border border-white/20 bg-(--fmi-accent) pl-10 pr-4 text-sm text-(--text-900) shadow-md outline-none placeholder:text-(--text-600) focus:border-white/60 focus:ring-2 focus:ring-white/30"
			/>
		</div>
	);
}

function QuickActionCard({
	to,
	title,
	description,
}: {
	to: string;
	title: string;
	description: string;
}) {
	return (
		<Link
			className="group flex min-h-32 w-full flex-col justify-between rounded-3xl border border-(--border) bg-(--fmi-accent) p-4 text-(--text-900) shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--fmi-light-blue)"
			to={to}
		>
			<span className="flex items-start justify-between gap-3">
				<span className="text-base font-semibold leading-tight">{title}</span>
				<span className="grid size-8 place-items-center rounded-full bg-(--navbar-gray) text-(--text-700) transition-colors group-hover:bg-(--navbar-gray-highlight)">
					<ArrowUpRight
						aria-hidden="true"
						className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
					/>
				</span>
			</span>
			<span className="block text-xs leading-snug text-(--text-600)">
				{description}
			</span>
		</Link>
	);
}

type ProgressPeriod = "today" | "weekly" | "monthly" | "yearly";
type ProgressType = "lessons" | "courses" | "studyTime";

function WeeklyProgressCard() {
	const [progressType, setProgressType] = useState<ProgressType>("lessons");
	const [period, setPeriod] = useState<ProgressPeriod>("weekly");
	const statsByType: Record<ProgressType, Record<ProgressPeriod, { value: string; goal: string; values: number[]; labels: string[] }>> = {
		lessons: {
			today: { value: "3", goal: "5 lessons", values: [0, 1, 0, 1, 0, 1], labels: ["08", "10", "12", "14", "16", "18"] },
			weekly: { value: "18", goal: "25 lessons", values: [2, 3, 1, 4, 2, 3, 3], labels: ["M", "T", "W", "T", "F", "S", "S"] },
			monthly: { value: "62", goal: "80 lessons", values: [12, 18, 14, 18], labels: ["W1", "W2", "W3", "W4"] },
			yearly: { value: "248", goal: "300 lessons", values: [14, 18, 16, 23, 19, 21, 17, 26, 24, 22, 20, 28], labels: ["Ja", "Fe", "Ma", "Ap", "Ma", "Ju", "Jl", "Au", "Se", "Oc", "No", "De"] },
		},
		courses: {
			today: { value: "1", goal: "2 courses", values: [0, 1, 0, 0, 0, 0], labels: ["08", "10", "12", "14", "16", "18"] },
			weekly: { value: "3", goal: "4 courses", values: [0, 1, 0, 1, 0, 0, 1], labels: ["M", "T", "W", "T", "F", "S", "S"] },
			monthly: { value: "8", goal: "10 courses", values: [1, 3, 2, 2], labels: ["W1", "W2", "W3", "W4"] },
			yearly: { value: "19", goal: "24 courses", values: [1, 2, 1, 2, 2, 1, 2, 1, 2, 2, 1, 2], labels: ["Ja", "Fe", "Ma", "Ap", "Ma", "Ju", "Jl", "Au", "Se", "Oc", "No", "De"] },
		},
		studyTime: {
			today: { value: "1", goal: "2 hours", values: [0.1, 0.2, 0.1, 0.3, 0.1, 0.2], labels: ["08", "10", "12", "14", "16", "18"] },
			weekly: { value: "6", goal: "8 hours", values: [0.5, 1.2, 0.8, 1.1, 0.7, 0.9, 0.8], labels: ["M", "T", "W", "T", "F", "S", "S"] },
			monthly: { value: "24", goal: "32 hours", values: [5, 7, 6, 6], labels: ["W1", "W2", "W3", "W4"] },
			yearly: { value: "180", goal: "240 hours", values: [12, 14, 15, 13, 16, 17, 12, 15, 18, 16, 19, 13], labels: ["Ja", "Fe", "Ma", "Ap", "Ma", "Ju", "Jl", "Au", "Se", "Oc", "No", "De"] },
		},
	};
	const stat = statsByType[progressType][period];
	const chartMax = Math.max(...stat.values, 1) * 1.12;
	const chartPlot = { x: 28, y: 8, width: 326, height: 54 };
	const slotWidth = chartPlot.width / stat.values.length;
	const progressTypes: Array<{ value: ProgressType; label: string }> = [
		{ value: "lessons", label: "Lessons" },
		{ value: "courses", label: "Courses" },
		{ value: "studyTime", label: "Study time" },
	];
	const periodOptions: Array<{ value: ProgressPeriod; label: string }> = [
		{ value: "today", label: "Today" },
		{ value: "weekly", label: "Weekly" },
		{ value: "monthly", label: "Monthly" },
		{ value: "yearly", label: "Yearly" },
	];

	return (
		<section className="rounded-4xl border border-(--border) bg-(--fmi-accent) p-5 shadow-md lg:flex-1">
			<div className="mb-5 flex flex-wrap items-center justify-between gap-3">
				<h2 className="text-xl font-semibold text-(--text-900)">Your stats</h2>
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div aria-label="Stat type" className="flex flex-wrap gap-1 rounded-full bg-(--navbar-gray) p-1" role="group">
						{progressTypes.map((option) => (
							<button
								aria-pressed={progressType === option.value}
								className={`rounded-full px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${progressType === option.value ? "bg-(--fmi-accent) text-(--text-900) shadow-sm" : "text-(--text-600) hover:text-(--text-900)"}`}
								key={option.value}
								onClick={() => setProgressType(option.value)}
								type="button"
							>
								{option.label}
							</button>
						))}
					</div>
					<div aria-label="Stats period" className="flex flex-wrap gap-1 rounded-full bg-(--navbar-gray) p-1" role="group">
						{periodOptions.map((option) => (
							<button
								aria-pressed={period === option.value}
								className={`rounded-full px-3 py-2 text-xs font-semibold transition-colors ${period === option.value ? "bg-(--fmi-accent) text-(--text-900) shadow-sm" : "text-(--text-600) hover:text-(--text-900)"}`}
								key={option.value}
								onClick={() => setPeriod(option.value)}
								type="button"
							>
								{option.label}
							</button>
						))}
					</div>
				</div>
			</div>
			<div className="mt-3 min-w-0">
				<svg
					aria-label={`${progressTypes.find((option) => option.value === progressType)?.label} by ${period}`}
					className="block h-auto w-full overflow-visible text-(--fmi-blue)"
					role="img"
					viewBox="0 0 360 88"
				>
					<title>{`${progressTypes.find((option) => option.value === progressType)?.label} by ${period}`}</title>
					<defs>
						<linearGradient id="dashboard-chart-bars" x1="0" x2="0" y1="0" y2="1">
							<stop offset="0%" stopColor="currentColor" stopOpacity="0.9" />
							<stop offset="100%" stopColor="currentColor" stopOpacity="0.45" />
						</linearGradient>
					</defs>
					{[0, 0.5, 1].map((fraction) => {
						const y = chartPlot.y + chartPlot.height * (1 - fraction);
						return (
							<g key={fraction}>
								<line
									x1={chartPlot.x}
									x2={chartPlot.x + chartPlot.width}
									y1={y}
									y2={y}
									stroke="currentColor"
									strokeOpacity={fraction === 0 ? "0.2" : "0.1"}
									strokeDasharray={fraction === 0 ? undefined : "3 5"}
								/>
								<text
									x="27"
									y={y + 3}
									textAnchor="end"
									className="fill-(--text-500)"
									fontSize="8"
								>
									{Math.round(chartMax * fraction)}
								</text>
							</g>
						);
					})}
					{stat.values.map((value, index) => {
						const barHeight = (value / chartMax) * chartPlot.height;
						const barWidth = Math.min(64, slotWidth * 0.78);
						const barRadius = stat.values.length <= 4 ? 4 : Math.min(8, barWidth / 2);
						const x = chartPlot.x + index * slotWidth + (slotWidth - barWidth) / 2;
						const trackHeight = chartPlot.height;
						return (
							<g key={`${stat.labels[index]}-${index}`}>
								<rect
									x={x}
									y={chartPlot.y}
									width={barWidth}
									height={trackHeight}
									rx={barRadius}
									fill="currentColor"
									fillOpacity="0.06"
								/>
								<rect
									x={x}
									y={chartPlot.y + chartPlot.height - Math.max(barHeight, 2)}
									width={barWidth}
									height={Math.max(barHeight, 2)}
									rx={barRadius}
									fill="url(#dashboard-chart-bars)"
								/>
								<text
									x={chartPlot.x + index * slotWidth + slotWidth / 2}
									y="81"
									textAnchor="middle"
									className="fill-(--text-500)"
									fontSize="8"
								>
									{stat.labels[index]}
								</text>
								<title>{`${stat.labels[index]}: ${value}`}</title>
							</g>
						);
					})}
				</svg>
			</div>
		</section>
	);
}

function FriendsListCard({ language }: { language: Language }) {
	const friends = [
		{ name: "Alex Morgan", lessons: 24, initials: "AM" },
		{ name: "Mira Ionescu", lessons: 18, initials: "MI" },
		{ name: "David Pop", lessons: 12, initials: "DP" },
	];

	return (
		<div id="friends-list" className="flex w-full flex-col rounded-4xl border border-(--border) bg-(--fmi-accent) p-4 shadow-md lg:flex-1">
			<div className="flex items-center justify-between gap-3">
				<h2 className="font-semibold text-(--text-900) text-xl">Friends</h2>
				<Link
					aria-label="View community"
					className="grid size-9 place-items-center rounded-full text-(--text-600) transition-colors hover:bg-(--navbar-gray) hover:text-(--text-900)"
					to={`/${language}/studio/social`}
				>
					<ArrowUpRight aria-hidden="true" className="size-4" />
				</Link>
			</div>
			<ul className="mt-3 flex flex-col gap-3">
				{friends.map((friend) => (
					<li className="flex items-center gap-3" key={friend.name}>
						<span
							aria-hidden="true"
							className="grid size-9 shrink-0 place-items-center rounded-full bg-(--navbar-gray) text-xs font-semibold text-(--text-800)"
						>
							{friend.initials}
						</span>
						<span className="min-w-0 flex-1 truncate text-sm font-medium text-(--text-900)">
							{friend.name}
						</span>
						<span className="shrink-0 text-xs text-(--text-500)">
							{friend.lessons} lessons
						</span>
					</li>
				))}
			</ul>
		</div>
	);
}

function CurrentCourseCard({ language }: { language: Language }) {
	const courseCards = courses.slice(0, 3).map((course) => {
		const courseLessons = lessons.filter(
			(lesson) => lesson.language === language && lesson.courseSlug === course.slug,
		);
		const progress = courseLessons.length
			? Math.round(
					courseLessons.reduce(
						(total, lesson) => total + readLessonProgress(language, lesson.courseSlug, lesson.slug),
						0,
					) / courseLessons.length,
				)
			: 0;
		const completed = courseLessons.filter(
			(lesson) => readLessonProgress(language, lesson.courseSlug, lesson.slug) >= 100,
		).length;
		return { course, lessonCount: courseLessons.length, progress, completed };
	});
	courseCards.sort((left, right) => right.progress - left.progress);

	return (
		<section className="flex flex-col rounded-4xl border border-(--border) bg-(--fmi-accent) p-5 shadow-md lg:flex-1">
			<div className="mb-4 flex items-end justify-between gap-3">
				<div>
					<h2 className="text-xl font-semibold text-(--text-900)">Your courses</h2>
				</div>
				<Link
					aria-label="View all courses"
					className="grid size-9 shrink-0 place-items-center rounded-full text-(--text-600) transition-colors hover:bg-(--navbar-gray) hover:text-(--text-900)"
					to={`/${language}/studio/courses`}
				>
					<ArrowUpRight aria-hidden="true" className="size-4" />
				</Link>
			</div>
			<div className="flex flex-col">
				{courseCards.map(({ course, lessonCount, progress, completed }) => {
					const subtitle = course.description[language];
					const courseInfo = [
						[course.academicYear, course.semester].filter(Boolean).join(" · "),
						`${completed}/${lessonCount} lessons`,
					].filter(Boolean);

					return (
						<Link
							className="group/course grid grid-cols-1 gap-3 border-b border-(--border) py-4 first:pt-2 last:border-b-0 sm:grid-cols-[minmax(0,1.2fr)_minmax(7rem,0.8fr)_minmax(6rem,auto)] sm:items-center sm:gap-5"
							key={course.slug}
							to={`/${language}/courses/${course.slug}`}
						>
							<span className="min-w-0">
								<span className="block truncate font-semibold text-(--text-900) group-hover/course:text-(--fmi-blue)">{course.title[language]}</span>
								<span className="mt-1 line-clamp-1 block text-xs text-(--text-600)">{subtitle}</span>
							</span>
							<span className="flex items-center gap-3">
								<span
									aria-label={`${course.title[language]} progress`}
									aria-valuemax={100}
									aria-valuemin={0}
									aria-valuenow={progress}
									className="h-2.5 flex-1 overflow-hidden rounded-full bg-(--navbar-gray-highlight)"
									role="progressbar"
								>
									<span className="block h-full rounded-full bg-(--fmi-blue) transition-[width]" style={{ width: `${progress}%` }} />
								</span>
								<span className="w-10 text-right text-xs font-semibold text-(--text-700)">{progress}%</span>
							</span>
							<span className="flex justify-between gap-3 text-xs text-(--text-600) sm:flex-col sm:items-end sm:justify-center">
								{courseInfo.map((info) => <span key={info}>{info}</span>)}
							</span>
						</Link>
					);
				})}
			</div>
		</section>
	);
}

function ResumeLessonsCard({ language }: { language: Language }) {
	const [currentIndex, setCurrentIndex] = useState(0);
	const availableLessons = lessons
		.filter((lesson) => lesson.language === language)
		.sort(
			(left, right) =>
				readLessonProgress(language, right.courseSlug, right.slug) -
					readLessonProgress(language, left.courseSlug, left.slug) ||
				left.courseSlug.localeCompare(right.courseSlug) ||
				left.order - right.order ||
				left.title.localeCompare(right.title),
		);

	if (availableLessons.length === 0) {
		return (
			<section className="flex min-h-64 w-full flex-col rounded-4xl border border-(--border) bg-(--fmi-accent) p-4 shadow-xl lg:col-start-4 lg:row-span-2 lg:h-full">
				<h2 className="text-xl font-semibold text-(--text-900)">Resume lessons</h2>
				<p className="mt-4 text-sm text-(--text-600)">No lessons are available yet.</p>
			</section>
		);
	}

	const selectedIndex = currentIndex % availableLessons.length;
	const lesson = availableLessons[selectedIndex];
	const course = courses.find((entry) => entry.slug === lesson.courseSlug);
	const progress = readLessonProgress(language, lesson.courseSlug, lesson.slug);

	function showPreviousLesson() {
		setCurrentIndex((index) => (index - 1 + availableLessons.length) % availableLessons.length);
	}

	function showNextLesson() {
		setCurrentIndex((index) => (index + 1) % availableLessons.length);
	}

	function DotMenu(){
		return (
			<div className="flex items-center justify-between gap-3">
				<button
					aria-label="Previous lesson"
					className="grid size-9 shrink-0 place-items-center rounded-full bg-(--navbar-gray) text-(--text-800) transition-colors hover:bg-(--navbar-gray-highlight) disabled:cursor-not-allowed disabled:opacity-40"
					disabled={availableLessons.length < 2}
					onClick={showPreviousLesson}
					type="button"
				>
					<ArrowLeft aria-hidden="true" className="size-4" />
				</button>
				<div aria-label="Choose a lesson" className="flex items-center justify-center gap-2">
					{availableLessons.map((entry, index) => (
						<button
							aria-current={index === selectedIndex ? "true" : undefined}
							aria-label={`Show lesson ${index + 1}: ${entry.title}`}
							className={`h-2 rounded-full transition-all ${
								index === selectedIndex
									? "w-5 bg-(--fmi-blue)"
									: "w-2 bg-(--navbar-gray-highlight)"
							}`}
							key={`${entry.courseSlug}-${entry.slug}`}
							onClick={() => setCurrentIndex(index)}
							type="button"
						/>
					))}
				</div>
				<button
					aria-label="Next lesson"
					className="grid size-9 shrink-0 place-items-center rounded-full bg-(--navbar-gray) text-(--text-800) transition-colors hover:bg-(--navbar-gray-highlight) disabled:cursor-not-allowed disabled:opacity-40"
					disabled={availableLessons.length < 2}
					onClick={showNextLesson}
					type="button"
				>
					<ArrowRight aria-hidden="true" className="size-4" />
				</button>
			</div>
		);
	}

	function Progress(){
		return(
		<div className="mt-auto rounded-2xl bg-(--fmi-accent) p-4">
			<div className="mb-3 flex items-center justify-between gap-3">
				<div>
					<p className="text-md tracking-wide text-(--text-800)">
						Reading progress
					</p>
				</div>
				<span className="shrink-0 text-xl font-semibold leading-none text-(--fmi-blue) dark:text-(--fmi-light-blue)">
					{progress}%
				</span>
			</div>
			<div
				aria-label="Lesson reading progress"
				aria-valuemax={100}
				aria-valuemin={0}
				aria-valuenow={progress}
				className="h-3 overflow-hidden rounded-full bg-(--navbar-gray-highlight)"
				role="progressbar"
			>
				<span
					className="block h-full rounded-full bg-(--fmi-blue) transition-[width] dark:bg-(--fmi-light-blue)"
					style={{ width: `${progress}%` }}
				/>
			</div>
		</div>
		);
	}

	return (
		<section className="flex min-h-64 w-full flex-col gap-4 rounded-4xl border border-(--border) bg-(--fmi-accent) p-4 shadow-xl lg:flex-1">
			<h2 className="text-xl font-semibold text-(--text-900)">Resume lessons</h2>
			<Link
				className="group flex min-h-0 flex-1 flex-col gap-6 rounded-3xl bg-(--fmi-blue) p-5 text-white shadow-xl transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--fmi-light-blue)"
				to={`/${language}/courses/${lesson.courseSlug}/${lesson.slug}`}
			>
				<div className="flex min-w-0 items-start gap-3">
					<div className="min-w-0 flex-1">
						<h3 className="line-clamp-2 text-xl font-semibold leading-tight" title={lesson.title}>
							{lesson.title}
						</h3>
						<p className="mt-2 truncate text-sm text-(--text-white-800)">
							{course?.title[language] ?? lesson.courseSlug}
						</p>
					</div>
					<span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15 text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
						<ArrowUpRight aria-hidden="true" className="size-5" />
					</span>
				</div>
				<Progress></Progress>
			</Link>
			<DotMenu></DotMenu>
		</section>
	);
}

export default function CreatorDashboard(){
	const { lang } = useParams();
	const language = isLanguage(lang) ? lang : "en";

	return (
		<main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-5 bg-background px-4 py-6">
			<header className="relative isolate flex w-full flex-wrap items-center justify-between gap-4 overflow-hidden rounded-3xl bg-(--fmi-blue) px-5 py-4 shadow-md sm:px-7">
				<h1 className="relative z-10 text-xl font-semibold text-(--text-white-900) sm:text-2xl">
					Welcome, Stefan!
				</h1>
				<div className="relative z-10 ml-auto w-full max-w-80 sm:w-80">
					<DashboardSearch />
				</div>
			</header>
			<div className="grid flex-1 grid-cols-1 items-stretch gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(18rem,0.85fr)]">
				<div className="flex min-w-0 flex-col gap-5 lg:h-full">
					<CurrentCourseCard language={language} />
					<WeeklyProgressCard />
				</div>
				<aside className="flex min-w-0 flex-col gap-5 lg:h-full">
					<section className="flex flex-col lg:flex-1">
						<h2 className="mb-3 text-xl font-semibold text-(--text-900)">Quick actions</h2>
						<div className="grid flex-1 grid-cols-2 gap-3">
							<QuickActionCard
								description="Explore the course library"
								title="Browse courses"
								to={`/${language}/studio/courses`}
							/>
							<QuickActionCard
								description="Start a new lesson draft"
								title="Create a lesson"
								to={`/${language}/studio/editor`}
							/>
						</div>
					</section>
					<FriendsListCard language={language} />
					{/* <ResumeLessonsCard language={language} /> */}
				</aside>
			</div>
		</main>
	);
}