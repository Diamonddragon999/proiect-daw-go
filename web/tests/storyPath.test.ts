import assert from "node:assert/strict";
import { test } from "node:test";
import { buildStoryPath } from "../src/components/storyPath.ts";

test("story path visits every stop, ends at the bottom centre and never goes back up", () => {
  const stops = [
    { x: 800, y: 100, bottom: 600 },
    { x: 200, y: 900, bottom: 1400 },
  ];
  const d = buildStoryPath(1000, 1600, stops);
  const points = [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)(?=,| C|$)/g)].map((m) => [Number(m[1]), Number(m[2])]);

  for (const stop of stops) assert.ok(points.some(([x, y]) => x === stop.x && y === stop.y));
  assert.deepEqual(points.at(-1), [500, 1600]);
  points.reduce((previous, [, y]) => {
    assert.ok(y >= previous);
    return y;
  }, 0);
});
