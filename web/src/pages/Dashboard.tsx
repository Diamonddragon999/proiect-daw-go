import { PencilRuler, Search } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import BackgroundArtwork from "@/components/BackgroundArtwork";
import DashboardBoard from "@/components/dashboard/DashboardBoard";
import { dashboardWidgets } from "@/components/dashboard/widgets";
import { greetingText, useDashboardPrefs } from "@/data/dashboardPrefs";
import { readProfile } from "@/data/profile";
import { dictionaries, isLanguage, type Language } from "@/i18n";

function DashboardSearch({ language }: { language: Language }) {
	const text = dictionaries[language].dashboard;
	const [query, setQuery] = useState("");

	return (
		<div className="relative w-full max-w-80">
			<label className="sr-only" htmlFor="dashboard-search">
				{text.search_label}
			</label>
			<Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--text-600)" />
			<input
				id="dashboard-search"
				type="search"
				value={query}
				onChange={(event) => setQuery(event.target.value)}
				placeholder={text.search_placeholder}
				autoComplete="off"
				className="h-10 w-full rounded-3xl border border-white/20 bg-(--fmi-accent) pl-10 pr-4 text-sm text-(--text-900) shadow-md outline-none placeholder:text-(--text-600) focus:border-white/60 focus:ring-2 focus:ring-white/30"
			/>
		</div>
	);
}

// same breakpoint where the board turns into a single column (Tailwind lg)
function useIsMobile() {
	const query = "(max-width: 1023px)";
	const [mobile, setMobile] = useState(() => window.matchMedia(query).matches);
	useEffect(() => {
		const media = window.matchMedia(query);
		const change = () => setMobile(media.matches);
		media.addEventListener("change", change);
		return () => media.removeEventListener("change", change);
	}, []);
	return mobile;
}

// Swipeable screens, each as tall as the space between the top and the bottom nav (StudioLayout pads 7rem below md); a screen taller than that scrolls on its own.
function MobileScreens({ header, widgets }: { header: ReactNode; widgets: ReturnType<typeof dashboardWidgets> }) {
	const [page, setPage] = useState(0);
	const { actions, ...rest } = widgets;
	const screens = [
		<>
			{header}
			<div className="mt-5 flex flex-col">{actions.content}</div>
		</>,
		...Object.entries(rest).map(([id, widget]) => (
			// drop the card surface so the widget sits straight on the background and fills the screen
			<div key={id} className="flex flex-1 flex-col *:border-0 *:bg-transparent *:p-0 *:shadow-none">
				{widget.content}
			</div>
		)),
	];

	return (
		<main className="flex h-[calc(100dvh-7rem)] w-full flex-col bg-background md:h-dvh">
			<div
				onScroll={(event) => setPage(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}
				className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
			>
				{screens.map((screen, i) => (
					<section key={i} className="flex w-full shrink-0 snap-center snap-always flex-col overflow-y-auto px-4 pb-2 pt-1">
						{screen}
					</section>
				))}
			</div>
			<div aria-hidden="true" className="flex justify-center gap-2 py-3">
				{screens.map((_, i) => (
					<span key={i} className={`h-2 rounded-full transition-all ${i === page ? "w-6 bg-(--fmi-blue)" : "w-2 bg-(--text-500)/40"}`} />
				))}
			</div>
		</main>
	);
}

export default function CreatorDashboard() {
	const { lang } = useParams();
	const language = isLanguage(lang) ? lang : "en";
	const text = dictionaries[language].dashboard;
	const [prefs, update] = useDashboardPrefs();
	const [searchParams, setSearchParams] = useSearchParams();
	const editing = searchParams.has("edit");
	const gap = prefs.density === "compact" ? "gap-3" : "gap-5";

	const startEditing = () => setSearchParams({ edit: "" }, { replace: true });
	const stopEditing = () => setSearchParams({}, { replace: true });
	const mobile = useIsMobile();
	const widgets = dashboardWidgets(language);

	const header = (
		<header className="relative isolate flex w-full flex-wrap items-center justify-between gap-4 overflow-hidden rounded-4xl bg-linear-to-br from-(--fmi-blue) to-(--fmi-light-blue) px-6 py-7 shadow-lg ring-1 ring-white/15 sm:px-8 sm:py-9">
				<BackgroundArtwork variant="social-rings" />
				<div className="relative z-10">
					<p className="text-xs font-medium uppercase tracking-widest text-(--text-white-800)">
						{new Date().toLocaleDateString(language, { weekday: "long", day: "numeric", month: "long" })}
					</p>
					<h1 className="mt-1 text-2xl font-semibold tracking-tight text-(--text-white-900) sm:text-3xl">
						{greetingText(prefs, text, readProfile().name)}
					</h1>
				</div>
				<div className="relative z-10 ml-auto w-full max-w-80 sm:w-80">
					<DashboardSearch language={language} />
				</div>
			</header>
	);

	// Phone: fixed layout, ignores the saved board. The brief and quick actions share the first screen, every other widget gets its own, swipe between them.
	if (mobile) return <MobileScreens header={header} widgets={widgets} />;

	return (
		<main className={`mx-auto flex min-h-screen w-full max-w-7xl flex-col ${gap} bg-background px-4 py-6`}>
			{header}

			<DashboardBoard
				widgets={widgets}
				board={prefs.board}
				onChange={(board) => update({ board })}
				editing={editing}
				onDone={stopEditing}
				gap={gap}
				labels={{
					remove: text.edit_remove,
					add: text.edit_add,
					dropHere: text.edit_drop_here,
					panelTitle: text.edit_hidden_title,
					panelEmpty: text.edit_hidden_empty,
					hint: text.edit_hint,
					done: text.edit_done,
				}}
				empty={
					<div className="flex flex-1 flex-col items-center justify-center gap-4 rounded-4xl border-2 border-dashed border-(--border) p-10 text-center">
						<p className="max-w-sm text-(--text-600)">{text.edit_empty_dashboard}</p>
						<button
							type="button"
							onClick={startEditing}
							className="inline-flex items-center gap-2 rounded-full bg-(--fmi-blue) px-5 py-2.5 text-sm font-medium text-white transition-[filter] hover:brightness-110"
						>
							<PencilRuler aria-hidden="true" className="size-4" />
							{text.edit_dashboard}
						</button>
					</div>
				}
			/>
		</main>
	);
}
