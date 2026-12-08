export interface MosaicItem {
  key: string;
  title: string;
  description?: string;
  // short line for chips, e.g. "Year I - Semester II"
  meta?: string;
  importance?: number;
  // set for catalog courses: gives the tile its link and bookmark button
  slug?: string;
}

export interface CoursePlacement {
  item: MosaicItem;
  column: number;
  row: number;
  columnSpan: number;
  rowSpan: number;
}

const COLUMN_COUNT = 4;

export function getMosaicRowCount(items: MosaicItem[]): number {
  return Math.ceil((items.length * 2) / COLUMN_COUNT);
}

export function getCoursePlacements(
  items: MosaicItem[],
  layoutSeed: string,
): CoursePlacement[] {
  const random = createRandomGenerator(
    `${layoutSeed}:${items.map((item) => item.key).join("|")}`,
  );
  const itemWeights = new Map<string, number>(
    items.map((item) => [item.key, getItemAreaWeight(item)]),
  );
  const getCourseWeight = (item: MosaicItem) => {
    const weight = itemWeights.get(item.key);
    if (weight === undefined) {
      throw new Error(`Missing mosaic area weight for "${item.key}".`);
    }
    return weight;
  };
  const shuffledCourses = [...items];

  for (let index = shuffledCourses.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffledCourses[index], shuffledCourses[swapIndex]] = [
      shuffledCourses[swapIndex],
      shuffledCourses[index],
    ];
  }
  shuffledCourses.sort(
    (left, right) => getCourseWeight(right) - getCourseWeight(left),
  );

  const placements: CoursePlacement[] = [];
  const rowCount = getMosaicRowCount(items);

  split(
    shuffledCourses,
    0,
    0,
    COLUMN_COUNT,
    rowCount,
    getCourseWeight,
    random,
    placements,
  );

  return placements.sort(
    (left, right) =>
      items.indexOf(left.item) - items.indexOf(right.item),
  );
}

function split(
  remaining: MosaicItem[],
  column: number,
  row: number,
  columnSpan: number,
  rowSpan: number,
  getCourseWeight: (item: MosaicItem) => number,
  random: () => number,
  placements: CoursePlacement[],
): void {
  if (remaining.length === 1) {
    placements.push({
      item: remaining[0],
      column,
      row,
      columnSpan,
      rowSpan,
    });
    return;
  }

  const splitColumns =
    columnSpan > rowSpan || (columnSpan === rowSpan && random() < 0.5);
  const axisLength = splitColumns ? columnSpan : rowSpan;
  const crossLength = splitColumns ? rowSpan : columnSpan;
  const totalWeight = remaining.reduce(
    (sum, course) => sum + getCourseWeight(course),
    0,
  );
  const validSplits: Array<{
    itemCount: number;
    axisLength: number;
    score: number;
  }> = [];
  let firstWeight = 0;

  for (let itemCount = 1; itemCount < remaining.length; itemCount++) {
    firstWeight += getCourseWeight(remaining[itemCount - 1]);
    const minimumAxisLength = Math.ceil(itemCount / crossLength);
    const maximumAxisLength =
      axisLength -
      Math.ceil((remaining.length - itemCount) / crossLength);

    if (minimumAxisLength > maximumAxisLength) continue;

    const targetAxisLength = (axisLength * firstWeight) / totalWeight;
    for (
      let candidateAxisLength = minimumAxisLength;
      candidateAxisLength <= maximumAxisLength;
      candidateAxisLength++
    ) {
      validSplits.push({
        itemCount,
        axisLength: candidateAxisLength,
        score:
          Math.abs(candidateAxisLength - targetAxisLength) + random() * 0.8,
      });
    }
  }

  if (validSplits.length === 0) {
    throw new Error("Unable to split the course mosaic without overflow.");
  }

  const selectedSplit = validSplits.reduce((best, candidate) =>
    candidate.score < best.score ? candidate : best,
  );
  const first = remaining.slice(0, selectedSplit.itemCount);
  const second = remaining.slice(selectedSplit.itemCount);
  const firstColumnSpan = splitColumns
    ? selectedSplit.axisLength
    : columnSpan;
  const firstRowSpan = splitColumns ? rowSpan : selectedSplit.axisLength;
  const secondColumn = splitColumns ? column + selectedSplit.axisLength : column;
  const secondRow = splitColumns ? row : row + selectedSplit.axisLength;
  const secondColumnSpan = splitColumns
    ? columnSpan - selectedSplit.axisLength
    : columnSpan;
  const secondRowSpan = splitColumns
    ? rowSpan
    : rowSpan - selectedSplit.axisLength;

  split(
    first,
    column,
    row,
    firstColumnSpan,
    firstRowSpan,
    getCourseWeight,
    random,
    placements,
  );
  split(
    second,
    secondColumn,
    secondRow,
    secondColumnSpan,
    secondRowSpan,
    getCourseWeight,
    random,
    placements,
  );
}

function getItemAreaWeight(item: MosaicItem): number {
  const titleLines = estimateLineCount(item.title, 12);
  const descriptionLines = item.description
    ? Math.min(2, estimateLineCount(item.description, 24))
    : 0;
  const estimatedContentHeight =
    48 + titleLines * 29 + descriptionLines * 24;
  const textWeight = Math.max(1, estimatedContentHeight / 164) ** 1.35;
  const importanceWeight = 0.8 + (item.importance ?? 3) * 0.12;

  return textWeight * importanceWeight;
}

function estimateLineCount(text: string, charactersPerLine: number): number {
  let lineCount = 1;
  let lineLength = 0;

  for (const word of text.trim().split(/\s+/)) {
    if (word.length > charactersPerLine) {
      if (lineLength > 0) lineCount++;
      lineCount += Math.floor((word.length - 1) / charactersPerLine);
      lineLength = word.length % charactersPerLine;
      continue;
    }

    const nextLength =
      lineLength === 0 ? word.length : lineLength + word.length + 1;
    if (nextLength > charactersPerLine) {
      lineCount++;
      lineLength = word.length;
    } else {
      lineLength = nextLength;
    }
  }

  return lineCount;
}

function createRandomGenerator(seedText: string): () => number {
  let seed = 2166136261;
  for (const character of seedText) {
    seed = Math.imul(seed ^ character.charCodeAt(0), 16777619);
  }

  return () => {
    seed += 0x6d2b79f5;
    let value = seed;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
