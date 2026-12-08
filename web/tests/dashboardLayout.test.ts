import assert from "node:assert/strict";
import test from "node:test";
import { bestColumn, columnTemplate, placeWidget } from "../src/components/dashboard/layout.ts";

type Id = "wide" | "tall" | "small";
const widths: Record<Id, number> = { wide: 1.6, tall: 1, small: 1 };
const heights: Record<Id, number> = { wide: 200, tall: 300, small: 100 };

test("columns take the width of their widest widget, empty ones fall back to 1", () => {
	assert.equal(columnTemplate([["small", "wide"], ["tall"], []], widths), "minmax(0,1.6fr) minmax(0,1fr) minmax(0,1fr)");
});

test("placeWidget moves a widget between columns and the hidden list", () => {
	const board = { columns: [["wide", "small"], ["tall"]] as Id[][], hidden: [] as Id[] };
	assert.deepEqual(placeWidget(board, "small", 1, 0), { columns: [["wide"], ["small", "tall"]], hidden: [] });
	assert.deepEqual(placeWidget(board, "wide", "hidden", 0), { columns: [["small"], ["tall"]], hidden: ["wide"] });
	assert.deepEqual(board.columns, [["wide", "small"], ["tall"]], "input board is not mutated");
});

test("bestColumn prefers the column with the least content, then the best width fit", () => {
	assert.equal(bestColumn([["tall"], ["small"]], widths, heights, "wide"), 1);
	assert.equal(bestColumn([[], ["small"]], widths, heights, "tall"), 0);
	// equal content: the column that is already wide suits a wide widget better
	assert.equal(bestColumn([["tall"], ["wide", "small"]], widths, heights, "wide"), 1);
	// unmeasured widgets count as empty rather than crashing
	assert.equal(bestColumn([["tall"], ["small"]], widths, {}, "wide"), 0);
});
