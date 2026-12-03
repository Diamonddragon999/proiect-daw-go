import type { Course } from "@/data/courseCatalog";
import type { Language } from "@/i18n";

export interface CoursePlacement {
  course: Course;
  column: number;
  row: number;
  columnSpan: number;
  rowSpan: number;
}

const COLUMN_COUNT = 4;

export function getMosaicRowCount(courses: Course[]): number {
  return Math.ceil((courses.length * 2) / COLUMN_COUNT);
}

export function getCoursePlacements(
  courses: Course[],
  layoutSeed: string,
  language: Language,
): CoursePlacement[] {
  const random = createRandomGenerator(
    `${layoutSeed}:${courses.map((course) => course.slug).join("|")}`,
  );
  const courseWeights = new Map<string, number>(
    courses.map((course) => [
      course.slug,
      getCourseAreaWeight(course, language),
    ]),
  );
  const getCourseWeight = (course: Course) => {
    const weight = courseWeights.get(course.slug);
    if (weight === undefined) {
      throw new Error(`Missing mosaic area weight for "${course.slug}".`);
    }
    return weight;
  };
  const shuffledCourses = [...courses];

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
  const rowCount = getMosaicRowCount(courses);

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
      courses.indexOf(left.course) - courses.indexOf(right.course),
  );
}

function split(
  remaining: Course[],
  column: number,
  row: number,
  columnSpan: number,
  rowSpan: number,
  getCourseWeight: (course: Course) => number,
  random: () => number,
  placements: CoursePlacement[],
): void {
  if (remaining.length === 1) {
    placements.push({
      course: remaining[0],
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

function getCourseAreaWeight(course: Course, language: Language): number {
  const titleLines = estimateLineCount(course.title[language], 12);
  const descriptionLines = course.description[language]
    ? Math.min(2, estimateLineCount(course.description[language], 24))
    : 0;
  const estimatedContentHeight =
    48 + titleLines * 29 + descriptionLines * 24;
  const textWeight = Math.max(1, estimatedContentHeight / 164) ** 1.35;
  const importanceWeight = 0.8 + course.importance * 0.12;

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
