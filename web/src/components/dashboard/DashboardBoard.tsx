import { Minus, Plus, type LucideIcon } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { bestColumn, columnTemplate, placeWidget, type Board, type Zone } from "@/components/dashboard/layout";

export type WidgetDefinition = {
	title: string;
	icon: LucideIcon;
	// preferred column width relative to a regular widget (1)
	width: number;
	// how many times its natural content height the tile may stretch to; unset = no limit
	maxStretch?: number;
	content: ReactNode;
};

export type BoardLabels = {
	remove: string;
	add: string;
	dropHere: string;
	panelTitle: string;
	panelEmpty: string;
	hint: string;
	done: string;
};

type DragSource = "board" | "panel";
type DragState<Id> = { id: Id; from: DragSource; ox: number; oy: number; w: number; h: number };

const SPRING = "cubic-bezier(0.2, 1.2, 0.35, 1)";

// Tile a widget lives in on the board: in edit mode it jiggles, can be grabbed, moved with the
// arrow keys and removed; while it is being dragged it leaves a dashed placeholder behind.
function DraggableWidget({
	id,
	definition,
	index,
	editing,
	ghost,
	dragging,
	removeLabel,
	onGrab,
	onKeyDown,
	onRemove,
}: {
	id: string;
	definition: WidgetDefinition;
	index: number;
	editing: boolean;
	ghost: boolean;
	dragging: boolean;
	removeLabel: string;
	onGrab: (event: React.PointerEvent<HTMLElement>) => void;
	onKeyDown: (event: React.KeyboardEvent) => void;
	onRemove: () => void;
}) {
	return (
		<div
			data-widget={id}
			tabIndex={editing ? 0 : undefined}
			role={editing ? "group" : undefined}
			aria-label={editing ? definition.title : undefined}
			aria-describedby={editing ? "dashboard-edit-hint" : undefined}
			onPointerDown={editing ? onGrab : undefined}
			onKeyDown={editing ? onKeyDown : undefined}
			// --cell-flex is written by the board's fit pass, not by React
			style={{ "--j": index, "--jiggle": "0.35deg" } as CSSProperties}
			className={`relative flex flex-col rounded-4xl lg:flex-(--cell-flex) ${
				editing
					? `touch-none select-none outline-none focus-visible:ring-2 focus-visible:ring-(--fmi-light-blue) focus-visible:ring-offset-4 focus-visible:ring-offset-transparent ${dragging ? "cursor-grabbing" : "cursor-grab"} ${ghost ? "" : "widget-jiggle"}`
					: ""
			}`}
		>
			<div inert={editing} className={`flex flex-1 flex-col transition-opacity duration-200 ${ghost ? "opacity-0" : ""}`}>
				{definition.content}
			</div>
			{ghost && (
				<div
					aria-hidden="true"
					className="fade-in absolute inset-0 rounded-4xl border-2 border-dashed border-white/45 bg-white/[0.06] shadow-[inset_0_0_40px_rgba(255,255,255,0.05)]"
				/>
			)}
			{editing && !ghost && (
				<button
					type="button"
					tabIndex={-1}
					onPointerDown={(event) => event.stopPropagation()}
					onClick={onRemove}
					aria-label={`${removeLabel} ${definition.title}`}
					className="hero-fade absolute -top-2.5 -left-2.5 z-10 grid size-8 place-items-center rounded-full border border-(--border) bg-(--fmi-accent) text-(--text-800) shadow-lg transition-[background-color,color,scale] hover:scale-110 hover:bg-red-600 hover:text-white"
				>
					<Minus aria-hidden="true" className="size-4" strokeWidth={3} />
				</button>
			)}
		</div>
	);
}

function WidgetRow({ definition }: { definition: WidgetDefinition }) {
	const Icon = definition.icon;
	return (
		<>
			<span className="grid size-8 shrink-0 place-items-center rounded-lg bg-(--navbar-gray) text-(--text-700) transition-colors group-hover:bg-(--navbar-gray-highlight)">
				<Icon aria-hidden="true" className="size-4" />
			</span>
			<span className="min-w-0 flex-1 truncate text-sm font-medium text-(--text-900)">{definition.title}</span>
		</>
	);
}

// Panel listing the hidden widgets: click or drag one onto the board to show it, drop a board widget here to hide it.
function WidgetPicker<Id extends string>({
	ids,
	widgets,
	labels,
	draggingId,
	highlight,
	zoneRef,
	onGrab,
	onAdd,
	onDone,
}: {
	ids: Id[];
	widgets: Record<Id, WidgetDefinition>;
	labels: BoardLabels;
	draggingId: Id | undefined;
	highlight: boolean;
	zoneRef: (element: HTMLElement | null) => void;
	onGrab: (event: React.PointerEvent<HTMLElement>, id: Id) => void;
	onAdd: (id: Id) => void;
	onDone: () => void;
}) {
	return (
		<div
			role="dialog"
			aria-labelledby="hidden-widgets-title"
			className="fade-in fixed right-4 bottom-4 z-[60] flex w-[min(20rem,calc(100vw-2rem))] flex-col rounded-3xl border border-(--border) bg-(--fmi-accent) p-4 shadow-xl md:right-6 md:bottom-6"
		>
			<div className="flex items-start justify-between gap-3">
				<div className="min-w-0">
					<h2 id="hidden-widgets-title" className="font-semibold text-(--text-900)">
						{labels.panelTitle}
					</h2>
					<p id="dashboard-edit-hint" className="mt-1 text-xs leading-snug text-(--text-600)">
						{labels.hint}
					</p>
				</div>
				<button
					type="button"
					onClick={onDone}
					className="shrink-0 rounded-full bg-(--fmi-blue) px-4 py-1.5 text-sm font-medium text-white transition-[filter] hover:brightness-110"
				>
					{labels.done}
				</button>
			</div>

			<ul
				ref={zoneRef}
				className={`mt-4 flex min-h-14 flex-col gap-1 rounded-2xl p-1 transition-[background-color,box-shadow] duration-200 ${
					highlight ? "bg-(--navbar-gray) ring-2 ring-(--fmi-blue)/40" : ""
				}`}
			>
				{ids.length === 0 ? (
					<li className="px-3 py-4 text-center text-sm text-(--text-500)">{labels.panelEmpty}</li>
				) : (
					ids.map((id) => (
						<li key={id}>
							<button
								type="button"
								data-widget={id}
								onPointerDown={(event) => onGrab(event, id)}
								onClick={() => onAdd(id)}
								aria-label={`${labels.add} ${widgets[id].title}`}
								className={`group flex w-full cursor-grab touch-none items-center gap-3 rounded-xl p-1.5 text-left transition-colors hover:bg-(--navbar-gray) active:cursor-grabbing ${
									draggingId === id ? "opacity-40" : ""
								}`}
							>
								<WidgetRow definition={widgets[id]} />
								<Plus aria-hidden="true" className="mr-1 size-4 shrink-0 text-(--text-500) transition-colors group-hover:text-(--fmi-blue)" />
							</button>
						</li>
					))
				)}
			</ul>
		</div>
	);
}

// Column board of widgets. Column widths and in-column heights come from each widget's preferred
// size (see layout.ts); in edit mode widgets can be dragged between columns and the picker.
export default function DashboardBoard<Id extends string>({
	widgets,
	board,
	onChange,
	editing,
	onDone,
	labels,
	gap = "gap-5",
	empty,
}: {
	widgets: Record<Id, WidgetDefinition>;
	board: Board<Id>;
	onChange: (board: Board<Id>) => void;
	editing: boolean;
	onDone: () => void;
	labels: BoardLabels;
	gap?: string;
	// shown instead of the board when nothing is placed and the user isn't editing
	empty?: ReactNode;
}) {
	const [draft, setDraft] = useState<Board<Id> | null>(null);
	const [drag, setDrag] = useState<DragState<Id> | null>(null);
	const root = useRef<HTMLDivElement>(null);
	const draftRef = useRef<Board<Id> | null>(null);
	const dragRef = useRef<DragState<Id> | null>(null);
	const pending = useRef<{ id: Id; from: DragSource; sx: number; sy: number; el: HTMLElement } | null>(null);
	const motion = useRef({ x: 0, y: 0, lastX: 0, tilt: 0, scale: 1, targetScale: 1.04, raf: 0 });
	const clone = useRef<HTMLDivElement>(null);
	const suppressClick = useRef(false);
	const zones = useRef(new Map<Zone, HTMLElement>());
	const before = useRef(new Map<string, DOMRect>());
	const refocus = useRef<Id | null>(null);
	// the window listeners below outlive renders, so they read the latest props through this
	const latest = useRef({ board, onChange, onDone });
	latest.current = { board, onChange, onDone };

	const grid = useRef<HTMLDivElement>(null);
	const naturalHeights = useRef<Partial<Record<Id, number>>>({});
	const [, setViewport] = useState(0);

	const current = draft ?? board;
	const { columns, hidden } = current;
	const widths = Object.fromEntries(Object.entries(widgets).map(([id, definition]) => [id, (definition as WidgetDefinition).width])) as Record<Id, number>;
	const order = Object.keys(widgets);
	const visibleColumns = editing ? columns.map((_, i) => i) : columns.flatMap((column, i) => (column.length ? [i] : []));

	const tiles = () => root.current?.querySelectorAll<HTMLElement>("[data-widget]") ?? [];

	useEffect(() => {
		const resize = () => setViewport((tick) => tick + 1);
		window.addEventListener("resize", resize);
		return () => window.removeEventListener("resize", resize);
	}, []);

	// Fit pass: tiles fill their column with no dead space, each growing in proportion to its natural
	// content height, so a column's spare room is shared out evenly; widgets then lay that room out
	// themselves (taller charts, airier rows) while text keeps its size. A tile capped by maxStretch
	// stops growing and flexbox hands the rest to its neighbours.
	// shortcut: only reruns when the board renders or the window resizes, not when a widget's own content
	// changes height; that content still shows in full (tiles can't shrink below it), just less evenly.
	useLayoutEffect(() => {
		const cells = [...(grid.current?.querySelectorAll<HTMLElement>(":scope > * > [data-widget]") ?? [])];
		for (const cell of cells) {
			cell.style.flex = "none";
			cell.style.maxHeight = "";
		}
		for (const cell of cells) {
			const id = cell.dataset.widget as Id;
			// offsetHeight ignores the FLIP transforms that may still be running on the tiles
			const natural = cell.offsetHeight;
			const stretch = widgets[id].maxStretch;
			naturalHeights.current[id] = natural;
			cell.style.setProperty("--cell-flex", `${natural} 1 0px`);
			if (stretch) cell.style.maxHeight = `${natural * stretch}px`;
		}
		for (const cell of cells) cell.style.flex = "";
	});

	// Records where every tile is on screen right now, mid-animation included, just before a layout change.
	const snapshot = () => {
		before.current.clear();
		tiles().forEach((el) => before.current.set(el.dataset.widget!, el.getBoundingClientRect()));
	};

	// FLIP: each tile springs from where it was seen to its new slot, morphing size when it changes column or zone
	useLayoutEffect(() => {
		if (before.current.size === 0) return;
		tiles().forEach((el) => {
			const from = before.current.get(el.dataset.widget!);
			if (!from) return;
			el.getAnimations().forEach((a) => a.id === "flip" && a.cancel());
			const to = el.getBoundingClientRect();
			const dx = from.left - to.left;
			const dy = from.top - to.top;
			const sx = from.width / to.width || 1;
			const sy = from.height / to.height || 1;
			if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) return;
			const animation = el.animate(
				[
					{ transformOrigin: "0 0", translate: `${dx}px ${dy}px`, scale: `${sx} ${sy}` },
					{ transformOrigin: "0 0", translate: "0 0", scale: "1 1" },
				],
				{ duration: 450, easing: SPRING },
			);
			animation.id = "flip";
		});
		before.current.clear();
	});

	useEffect(() => {
		if (!refocus.current) return;
		root.current?.querySelector<HTMLElement>(`[data-widget="${refocus.current}"]`)?.focus();
		refocus.current = null;
	});

	useEffect(() => {
		if (!editing) return;
		const zoneAt = (x: number, y: number): Zone | undefined => {
			// the picker floats above the board, so it wins when both are under the pointer
			const candidates: Zone[] = ["hidden", ...columns.map((_, i) => i)];
			return candidates.find((zone) => {
				const r = zones.current.get(zone)?.getBoundingClientRect();
				return r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
			});
		};
		const frame = () => {
			const m = motion.current;
			const d = dragRef.current;
			if (!d) return;
			m.tilt *= 0.86;
			m.scale += (m.targetScale - m.scale) * 0.18;
			// the clone mounts a render after the drag starts, so keep looping until it exists
			if (clone.current) {
				clone.current.style.transform = `translate(${m.x - d.ox}px, ${m.y - d.oy}px) rotate(${1.2 + m.tilt}deg) scale(${m.scale})`;
			}
			m.raf = requestAnimationFrame(frame);
		};
		const move = (event: PointerEvent) => {
			const p = pending.current;
			const m = motion.current;
			if (p && !dragRef.current) {
				if (Math.hypot(event.clientX - p.sx, event.clientY - p.sy) < 6) return;
				const r = p.el.getBoundingClientRect();
				draftRef.current = latest.current.board;
				setDraft(draftRef.current);
				dragRef.current = { id: p.id, from: p.from, ox: p.sx - r.left, oy: p.sy - r.top, w: r.width, h: r.height };
				setDrag(dragRef.current);
				Object.assign(m, { x: event.clientX, y: event.clientY, lastX: event.clientX, tilt: 0, scale: 1, targetScale: 1.04 });
				cancelAnimationFrame(m.raf);
				m.raf = requestAnimationFrame(frame);
			}
			const d = dragRef.current;
			if (!d || !draftRef.current) return;
			m.tilt = Math.max(-10, Math.min(10, m.tilt + (event.clientX - m.lastX) * 0.35));
			Object.assign(m, { x: event.clientX, y: event.clientY, lastX: event.clientX });

			const zone = zoneAt(event.clientX, event.clientY);
			// a board widget over the picker shrinks, as if it were being tucked away
			m.targetScale = zone === "hidden" && d.from === "board" ? 0.6 : 1.04;
			if (zone === undefined) return;
			const index =
				zone === "hidden"
					? draftRef.current.hidden.filter((id) => id !== d.id).length
					: [...zones.current.get(zone)!.querySelectorAll<HTMLElement>("[data-widget]")].filter((tile) => {
							if (tile.dataset.widget === d.id || !tile.offsetParent) return false;
							// offsetTop ignores FLIP and jiggle transforms, so a sliding tile can't flip the index back and forth
							const parentTop = tile.offsetParent.getBoundingClientRect().top;
							return event.clientY > parentTop + tile.offsetTop + tile.offsetHeight / 2;
						}).length;
			const next = placeWidget(draftRef.current, d.id, zone, index);
			if (JSON.stringify(next) !== JSON.stringify(draftRef.current)) {
				snapshot();
				draftRef.current = next;
				setDraft(next);
			}
		};
		const up = () => {
			pending.current = null;
			const d = dragRef.current;
			if (!d) return;
			cancelAnimationFrame(motion.current.raf);
			suppressClick.current = true;
			snapshot();
			// the dropped tile starts its flight from the floating copy, so it lands instead of reappearing
			if (clone.current) before.current.set(d.id, clone.current.getBoundingClientRect());
			if (draftRef.current) latest.current.onChange(draftRef.current);
			dragRef.current = null;
			draftRef.current = null;
			setDrag(null);
			setDraft(null);
		};
		const onKey = (event: KeyboardEvent) => event.key === "Escape" && !dragRef.current && latest.current.onDone();
		window.addEventListener("pointermove", move);
		window.addEventListener("pointerup", up);
		window.addEventListener("pointercancel", up);
		window.addEventListener("keydown", onKey);
		return () => {
			cancelAnimationFrame(motion.current.raf);
			window.removeEventListener("pointermove", move);
			window.removeEventListener("pointerup", up);
			window.removeEventListener("pointercancel", up);
			window.removeEventListener("keydown", onKey);
		};
	}, [editing, columns.length]);

	const grab = (event: React.PointerEvent<HTMLElement>, id: Id, from: DragSource) => {
		if (event.button !== 0) return;
		if (event.pointerType === "mouse") event.preventDefault();
		suppressClick.current = false;
		pending.current = { id, from, sx: event.clientX, sy: event.clientY, el: event.currentTarget };
	};

	const save = (next: Board<Id>, focus?: Id) => {
		snapshot();
		refocus.current = focus ?? null;
		onChange(next);
	};
	const remove = (id: Id) => save(placeWidget(current, id, "hidden", hidden.length));
	const add = (id: Id) => {
		if (suppressClick.current) return;
		const column = bestColumn(columns, widths, naturalHeights.current, id);
		save(placeWidget(current, id, column, columns[column].length));
	};
	const onTileKey = (event: React.KeyboardEvent, id: Id, column: number) => {
		const index = columns[column].indexOf(id);
		let next: Board<Id> | null = null;
		if (event.key === "ArrowUp" && index > 0) next = placeWidget(current, id, column, index - 1);
		if (event.key === "ArrowDown" && index < columns[column].length - 1) next = placeWidget(current, id, column, index + 1);
		if (event.key === "ArrowLeft" && column > 0) next = placeWidget(current, id, column - 1, columns[column - 1].length);
		if (event.key === "ArrowRight" && column < columns.length - 1) next = placeWidget(current, id, column + 1, columns[column + 1].length);
		if (event.key === "Delete" || event.key === "Backspace") next = placeWidget(current, id, "hidden", hidden.length);
		if (!next) return;
		event.preventDefault();
		save(next, id);
	};
	const zoneRef = (zone: Zone) => (element: HTMLElement | null) => {
		if (element) zones.current.set(zone, element);
		else zones.current.delete(zone);
	};

	return (
		<div ref={root} className="contents">
			{editing && <div aria-hidden="true" onClick={onDone} className="fade-in fixed inset-0 z-[45] bg-slate-950/40 backdrop-blur-[2px]" />}

			{visibleColumns.length === 0 ? (
				empty
			) : (
				<div
					ref={grid}
					style={{ "--board-columns": columnTemplate(visibleColumns.map((i) => columns[i]), widths) } as CSSProperties}
					className={`grid flex-1 grid-cols-1 items-stretch ${gap} lg:grid-cols-(--board-columns) ${editing ? "relative z-[46]" : ""}`}
				>
					{visibleColumns.map((i) => (
						<div key={i} ref={zoneRef(i)} className={`flex min-w-0 flex-col ${gap} lg:h-full`}>
							{columns[i].map((id) => (
								<DraggableWidget
									key={id}
									id={id}
									definition={widgets[id]}
									index={order.indexOf(id)}
									editing={editing}
									ghost={drag?.id === id}
									dragging={drag !== null}
									removeLabel={labels.remove}
									onGrab={(event) => grab(event, id, "board")}
									onKeyDown={(event) => onTileKey(event, id, i)}
									onRemove={() => remove(id)}
								/>
							))}
							{editing && columns[i].length === 0 && (
								<div className="flex min-h-48 flex-1 items-center justify-center rounded-4xl border-2 border-dashed border-white/40 p-4 text-center text-sm font-medium text-white/80">
									{labels.dropHere}
								</div>
							)}
						</div>
					))}
				</div>
			)}

			{editing && (
				<WidgetPicker
					ids={hidden}
					widgets={widgets}
					labels={labels}
					draggingId={drag?.id}
					highlight={drag?.from === "board" && hidden.includes(drag.id)}
					zoneRef={zoneRef("hidden")}
					onGrab={(event, id) => grab(event, id, "panel")}
					onAdd={add}
					onDone={onDone}
				/>
			)}

			{drag &&
				createPortal(
					<div
						ref={clone}
						aria-hidden="true"
						style={{ width: drag.w, height: drag.h, transform: "translate(-9999px, 0)" }}
						className="pointer-events-none fixed top-0 left-0 z-[70] will-change-transform"
					>
						{drag.from === "board" ? (
							<div className="flex size-full flex-col overflow-hidden rounded-4xl shadow-[0_30px_70px_rgba(2,6,23,0.45)] ring-1 ring-white/10">
								{widgets[drag.id].content}
							</div>
						) : (
							<div className="flex size-full items-center gap-3 rounded-xl bg-(--fmi-accent) p-1.5 shadow-lg ring-1 ring-(--border)">
								<WidgetRow definition={widgets[drag.id]} />
							</div>
						)}
					</div>,
					document.body,
				)}
		</div>
	);
}
