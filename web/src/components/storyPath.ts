export type Stop = { x: number; y: number; bottom: number };

// SVG path that visits every stop: straight down beside a chapter, then one long S-curve to the other side,
// so it never crosses their text. y never goes backwards (scroll drawing relies on it).
export function buildStoryPath(width: number, height: number, stops: Stop[]) {
  let x = width / 2;
  let y = 0;
  let d = `M ${x} ${y}`;

  const curveTo = (nextX: number, nextY: number) => {
    const middle = (y + nextY) / 2;
    d += ` C ${x} ${middle}, ${nextX} ${middle}, ${nextX} ${nextY}`;
    x = nextX;
    y = nextY;
  };

  for (const stop of stops) {
    curveTo(stop.x, stop.y);
    // leave a little before the chapter ends so the crossing has room to stay gentle
    curveTo(stop.x, Math.max(stop.y, stop.bottom - 160));
  }
  curveTo(width / 2, height);

  return d;
}
