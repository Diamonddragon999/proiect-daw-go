// Pure layout engine for the widget board: no React, no DOM, no path aliases, so it runs under `node --test`.

export type Board<Id extends string> = { columns: Id[][]; hidden: Id[] };
export type Zone = number | "hidden";

// Removes `id` from wherever it is and inserts it at `index` in `zone`.
export function placeWidget<Id extends string>(board: Board<Id>, id: Id, zone: Zone, index: number): Board<Id> {
	const next: Board<Id> = {
		columns: board.columns.map((column) => column.filter((item) => item !== id)),
		hidden: board.hidden.filter((item) => item !== id),
	};
	(zone === "hidden" ? next.hidden : next.columns[zone]).splice(index, 0, id);
	return next;
}

// A column is as wide as the widest widget it holds (preferred widths are relative, 1 = regular).
export function columnWidth<Id extends string>(column: Id[], widths: Record<Id, number>): number {
	return Math.max(1, ...column.map((id) => widths[id]));
}

// CSS grid-template-columns for the board.
export function columnTemplate<Id extends string>(columns: Id[][], widths: Record<Id, number>): string {
	return columns.map((column) => `minmax(0,${columnWidth(column, widths)}fr)`).join(" ");
}

// Column a widget should join when it's added without being dragged: the one with the least content
// (natural heights in px), then the one whose width is closest to what the widget wants, then the leftmost.
export function bestColumn<Id extends string>(
	columns: Id[][],
	widths: Record<Id, number>,
	heights: Partial<Record<Id, number>>,
	id: Id,
): number {
	const score = (column: Id[]) => [
		column.reduce((total, item) => total + (heights[item] ?? 0), 0),
		Math.abs(columnWidth(column, widths) - widths[id]),
	];
	let best = 0;
	for (let index = 1; index < columns.length; index++) {
		const [height, fit] = score(columns[index]);
		const [bestHeight, bestFit] = score(columns[best]);
		if (height < bestHeight || (height === bestHeight && fit < bestFit)) best = index;
	}
	return best;
}
