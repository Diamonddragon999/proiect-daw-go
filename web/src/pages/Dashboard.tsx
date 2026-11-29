import {
	ArrowLeft,
	ArrowRight,
	ArrowUpRight,
	ChevronDown,
	Search,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { courses, lessons } from "@/data/courseCatalog";
import { readLessonProgress } from "@/data/lessonProgress";
import { isLanguage, type Language } from "@/i18n";

function DashboardSearch() {
	const [query, setQuery] = useState("");

	return (
		<div className="relative mx-auto w-full max-w-96">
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

function DashboardArtwork() {
	return (
		<svg
			aria-hidden="true"
			className="pointer-events-none absolute inset-0 z-0 h-full w-full text-(--fmi-light-blue)/45"
			fill="none"
			preserveAspectRatio="xMidYMid slice"
			viewBox="0 0 1000 180"
		>
			<g
				stroke="currentColor"
				strokeLinecap="round"
				strokeLinejoin="round"
				strokeWidth="5"
			>
				<g transform="translate(145 48) rotate(-8 42 38)">
					<path d="M4 10c13-6 26-5 38 2v58c-12-7-25-8-38-2V10Z" />
					<path d="M42 12c12-7 25-8 38-2v58c-13-6-26-5-38 2V12Z" />
					<path d="M42 12v58" />
				</g>
				<g transform="translate(435 58) rotate(6 42 38)">
					<path d="M4 10c13-6 26-5 38 2v58c-12-7-25-8-38-2V10Z" />
					<path d="M42 12c12-7 25-8 38-2v58c-13-6-26-5-38 2V12Z" />
					<path d="M42 12v58" />
				</g>
				<g transform="translate(750 38) rotate(-5 42 38)">
					<path d="M4 10c13-6 26-5 38 2v58c-12-7-25-8-38-2V10Z" />
					<path d="M42 12c12-7 25-8 38-2v58c-13-6-26-5-38 2V12Z" />
					<path d="M42 12v58" />
				</g>
			</g>
			<g
				stroke="white"
				strokeLinecap="round"
				strokeOpacity="0.24"
				strokeWidth="3"
			>
				<path d="m156 68 18-3m-18 12 18-3m-18 12 18-3m37-14 17 3m-17 8 17 3m-17 8 17 3" />
				<path d="m446 78 18-3m-18 12 18-3m-18 12 18-3m37-14 17 3m-17 8 17 3m-17 8 17 3" />
				<path d="m761 58 18-3m-18 12 18-3m-18 12 18-3m37-14 17 3m-17 8 17 3m-17 8 17 3" />
			</g>
		</svg>
	);
}

function Lesson(){
	return (
		<div className="bg-(--fmi-blue) p-4 rounded-4xl min-h-[10vh] min-w-[20vw] h-full flex-1 flex flex-col justify-between gap-2">
			<h1 className="text-(--text-white-900) font-semibold text-xl">Cursu lu Vasile</h1>
			<div className="rounded-3xl bg-(--navbar-gray) w-full p-2">
				ceva info 
			</div>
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
			className="group flex min-h-28 w-52 max-w-full flex-col justify-between rounded-3xl border border-(--border) bg-(--fmi-accent) p-4 text-(--text-900) shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--fmi-light-blue)"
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

function WeeklyProgressCard() {
	const [period, setPeriod] = useState<ProgressPeriod>("weekly");
	const [periodMenuOpen, setPeriodMenuOpen] = useState(false);
	const periodMenuRef = useRef<HTMLDivElement>(null);
	const periodTriggerRef = useRef<HTMLButtonElement>(null);
	const statsByPeriod: Record<ProgressPeriod, Array<{
		label: string;
		value: string;
		progress: number;
		color: string;
	}>> = {
		today: [
			{ label: "Lessons", value: "3 / 5", progress: 0.6, color: "text-(--fmi-blue)" },
			{ label: "Study time", value: "1 / 2 hrs", progress: 0.5, color: "text-(--fmi-light-blue)" },
			{ label: "Courses", value: "1 / 2", progress: 0.5, color: "text-(--fmi-logo-page-3)" },
		],
		weekly: [
			{ label: "Lessons", value: "18 / 25", progress: 0.72, color: "text-(--fmi-blue)" },
			{ label: "Study time", value: "6 / 8 hrs", progress: 0.75, color: "text-(--fmi-light-blue)" },
			{ label: "Courses", value: "3 / 4", progress: 0.75, color: "text-(--fmi-logo-page-3)" },
		],
		monthly: [
			{ label: "Lessons", value: "62 / 80", progress: 0.78, color: "text-(--fmi-blue)" },
			{ label: "Study time", value: "24 / 32 hrs", progress: 0.75, color: "text-(--fmi-light-blue)" },
			{ label: "Courses", value: "8 / 10", progress: 0.8, color: "text-(--fmi-logo-page-3)" },
		],
		yearly: [
			{ label: "Lessons", value: "248 / 300", progress: 0.83, color: "text-(--fmi-blue)" },
			{ label: "Study time", value: "180 / 240 hrs", progress: 0.75, color: "text-(--fmi-light-blue)" },
			{ label: "Courses", value: "19 / 24", progress: 0.79, color: "text-(--fmi-logo-page-3)" },
		],
	};
	const stats = statsByPeriod[period];
	const periodOptions: Array<{ value: ProgressPeriod; label: string }> = [
		{ value: "today", label: "Today" },
		{ value: "weekly", label: "Weekly" },
		{ value: "monthly", label: "Monthly" },
		{ value: "yearly", label: "Yearly" },
	];

	useEffect(() => {
		if (!periodMenuOpen) return;

		const closeOnOutsideClick = (event: PointerEvent) => {
			if (
				event.target instanceof Node &&
				!periodMenuRef.current?.contains(event.target)
			) {
				setPeriodMenuOpen(false);
			}
		};
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				setPeriodMenuOpen(false);
				periodTriggerRef.current?.focus();
			}
		};

		document.addEventListener("pointerdown", closeOnOutsideClick);
		document.addEventListener("keydown", closeOnEscape);
		return () => {
			document.removeEventListener("pointerdown", closeOnOutsideClick);
			document.removeEventListener("keydown", closeOnEscape);
		};
	}, [periodMenuOpen]);

	return (
		<div className="flex h-full w-full flex-col rounded-4xl border border-(--border) bg-(--fmi-accent) p-4 shadow-md gap-2">
			<div className="flex flex-row justify-between">
				<h2 className="text-left font-semibold text-(--text-900) text-xl">Progress</h2>
				<div className="relative" ref={periodMenuRef}>
					<button
						aria-controls="progress-period-options"
						aria-expanded={periodMenuOpen}
						aria-haspopup="true"
						className="flex items-center gap-2 rounded-3xl bg-(--navbar-gray) px-3 py-2 font-sans text-sm font-medium text-(--text-800) transition-colors hover:bg-(--navbar-gray-highlight)"
						onClick={() => setPeriodMenuOpen((open) => !open)}
						ref={periodTriggerRef}
						type="button"
					>
						{periodOptions.find((option) => option.value === period)?.label}
						<ChevronDown
							aria-hidden="true"
							className={`size-4 text-(--text-600) transition-transform ${periodMenuOpen ? "rotate-180" : ""}`}
						/>
					</button>
					{periodMenuOpen && (
						<div
							aria-label="Progress period"
							className="absolute right-0 top-full z-20 mt-1 min-w-full overflow-hidden rounded-2xl border border-(--border) bg-(--fmi-accent) p-1.5 font-sans"
							id="progress-period-options"
							role="group"
						>
							{periodOptions.map((option) => (
								<button
									aria-pressed={period === option.value}
									className={`block w-full rounded-xl px-3 py-2 text-left text-sm transition-colors ${
										period === option.value
											? "bg-(--navbar-gray) font-semibold text-(--text-900)"
											: "text-(--text-700) hover:bg-(--navbar-gray-highlight)"
									}`}
									key={option.value}
									onClick={() => {
										setPeriod(option.value);
										setPeriodMenuOpen(false);
									}}
									type="button"
								>
									{option.label}
								</button>
							))}
						</div>
					)}
				</div>
			</div>
			<div className="flex items-center justify-evenly gap-4">
				<svg aria-hidden="true" className="size-40 shrink-0" viewBox="0 0 100 100">
					{stats.map((stat, index) => {
						const startAngle = -90 + index * 120;
						const endAngle = startAngle + 100;
						const progressEndAngle =
							startAngle + (endAngle - startAngle) * stat.progress;

						return (
							<g
								className={stat.color}
								key={stat.label}
								fill="none"
								stroke="currentColor"
								strokeLinecap="round"
								strokeWidth="8"
							>
								<path d={describeArc(42, startAngle, endAngle)} opacity="0.18" />
								<path d={describeArc(42, startAngle, progressEndAngle)} />
							</g>
						);
					})}
				</svg>
				<ul className="flex flex-col gap-4">
					{stats.map((stat) => (
						<li className="flex items-center gap-2" key={stat.label}>
							<span
								aria-hidden="true"
								className={`size-2.5 shrink-0 rounded-full ${stat.color}`}
								style={{ backgroundColor: "currentColor" }}
							/>
							<span className="min-w-0">
								<span className="block text-sm text-(--text-600)">{stat.label}</span>
								<span className="block text-base font-semibold text-(--text-900)">
									{stat.value}
								</span>
							</span>
						</li>
					))}
				</ul>
			</div>
		</div>
	);
}

type ProgressPeriod = "today" | "weekly" | "monthly" | "yearly";

function describeArc(radius: number, startAngle: number, endAngle: number): string {
	const toPoint = (angle: number) => {
		const radians = (angle * Math.PI) / 180;
		return [
			(50 + radius * Math.cos(radians)).toFixed(3),
			(50 + radius * Math.sin(radians)).toFixed(3),
		];
	};
	const [startX, startY] = toPoint(startAngle);
	const [endX, endY] = toPoint(endAngle);
	const largeArc = endAngle - startAngle > 180 ? 1 : 0;

	return `M ${startX} ${startY} A ${radius} ${radius} 0 ${largeArc} 1 ${endX} ${endY}`;
}

function FriendsListCard() {
	const friends = [
		{ name: "Alex Morgan", lessons: 24, initials: "AM" },
		{ name: "Mira Ionescu", lessons: 18, initials: "MI" },
		{ name: "David Pop", lessons: 12, initials: "DP" },
	];

	return (
		<div id="friends-list" className="flex w-full flex-col rounded-4xl border border-(--border) bg-(--fmi-accent) p-4 shadow-md">
			<div className="flex items-center justify-between">
				<h2 className="font-semibold text-(--text-900) text-xl">Friends</h2>
				<span className="text-xs text-(--text-500)">This week</span>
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

function ResumeLessonsCard({ language }: { language: Language }) {
	const [currentIndex, setCurrentIndex] = useState(0);
	const availableLessons = lessons
		.filter((lesson) => lesson.language === language)
		.sort(
			(left, right) =>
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
		<section className="flex min-h-64 w-full flex-col gap-4 rounded-4xl border border-(--border) bg-(--fmi-accent) p-4 shadow-xl lg:col-start-4 lg:row-span-2 lg:h-full">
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

function WeeklyStreakCard({ className = "" }: { className?: string }) {
	const days = [
		{ name: "Monday", label: "Mo", completed: true },
		{ name: "Tuesday", label: "Tu", completed: true },
		{ name: "Wednesday", label: "We", completed: true },
		{ name: "Thursday", label: "Th", completed: true },
		{ name: "Friday", label: "Fr", completed: true },
		{ name: "Saturday", label: "Sa", completed: false },
		{ name: "Sunday", label: "Su", completed: false },
	];

	return (
		<div className={`flex min-h-40 w-full flex-col overflow-hidden rounded-4xl border border-(--border) bg-(--fmi-accent) shadow-md ${className}`}>
			<div className="flex items-center justify-between border-b border-(--border) bg-(--fmi-accent) px-4 py-3">
				<h2 className="font-semibold text-(--text-900)">Weekly streak</h2>
				<span className="text-sm text-(--text-600)">5 days in a row</span>
			</div>
			<div aria-label="Weekly activity" className="flex min-h-0 flex-1 gap-1 bg-(--navbar-gray)">
				{days.map((day) => (
					<div
						aria-label={`${day.name}: ${day.completed ? "complete" : "not complete"}`}
						className={`relative flex min-w-0 flex-1 flex-col items-center justify-end py-3 text-sm font-semibold ${
							day.completed
								? "bg-(--fmi-blue) text-white"
								: "bg-(--navbar-gray-highlight) text-(--text-800)"
						}`}
						key={day.name}
					>
						{day.label}
					</div>
				))}
			</div>
		</div>
	);
}

export default function CreatorDashboard(){
	const { lang } = useParams();
	const language = isLanguage(lang) ? lang : "en";

	return (
		<main className="grid h-screen w-full grid-rows-[minmax(18rem,0.8fr)_minmax(24rem,1.2fr)] gap-3 bg-background px-2 py-4">
			<section className="relative isolate h-full w-full overflow-hidden rounded-4xl bg-(--fmi-blue) p-4 shadow-xl">
				<div className="relative z-10 flex h-full min-h-64 flex-col justify-between gap-8">
					<div className="grid grid-cols-1 items-center gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(24rem,28rem)_minmax(0,1fr)]">
						<h1 className="text-3xl text-(--text-white-900) font-bold">	
							Welcome back, Stefan!
						</h1>	
						<DashboardSearch />
						<div aria-hidden="true" className="hidden lg:block" />
					</div>
					<div className="flex flex-wrap items-stretch justify-between gap-3">
						<div className="flex flex-wrap items-stretch gap-3">
							<QuickActionCard
								description="Explore the course library"
								title="Browse courses"
								to={`/${language}/courses`}
							/>
							<QuickActionCard
								description="Start a new lesson draft"
								title="Create a lesson"
								to={`/${language}/studio/editor`}
							/>
						</div>
						<QuickActionCard
							description="See your study group's activity"
							title="Find friends"
							to={`/${language}/studio/social`}
						/>
					</div>
				</div>
			</section>
			<section className="grid h-full min-h-0 w-full grid-cols-1 items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[minmax(0,1.35fr)_minmax(10rem,0.65fr)]">
				<div className="lg:col-span-2">
					<WeeklyProgressCard />
				</div>
				<FriendsListCard />
				<ResumeLessonsCard language={language} />
				<WeeklyStreakCard className="sm:col-span-2 lg:col-span-3" />
			</section>
		</main>
	);
}