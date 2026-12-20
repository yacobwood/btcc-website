import type { DriverCareer } from "./types";

// Career totals for a former driver's page, summed the same way the app's
// DriverDetailScreen sums them (one row per season in driver_careers.json).
export interface CareerSummary {
  seasons: number;
  firstYear: number;
  lastYear: number;
  lastTeam: string;
  championYears: number[];
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  points: number;
  dnfs: number;
  bestPos: number | null;
}

export function summarizeCareer(career: DriverCareer): CareerSummary {
  const history = [...career.history].sort((a, b) => a.year - b.year);
  const sum = (pick: (h: (typeof history)[number]) => number) =>
    history.reduce((total, h) => total + (pick(h) || 0), 0);
  const positions = history.map((h) => h.pos).filter((p) => p > 0);
  const latest = history[history.length - 1];
  return {
    seasons: history.length,
    firstYear: history[0]?.year ?? 0,
    lastYear: latest?.year ?? 0,
    lastTeam: latest?.team ?? "",
    championYears: history.filter((h) => h.champion).map((h) => h.year),
    wins: sum((h) => h.wins),
    podiums: sum((h) => h.podiums),
    poles: sum((h) => h.poles),
    fastestLaps: sum((h) => h.fastestLaps),
    points: sum((h) => h.points),
    dnfs: sum((h) => h.dnfs),
    bestPos: positions.length ? Math.min(...positions) : null,
  };
}

export function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

export function yearSpan(first: number, last: number): string {
  return first === last ? String(first) : `${first}-${last}`;
}

// Footnotes under the totals, worded as in the app. The official all-time
// line appears only where btcc.net's count is higher than the archive's.
export function careerNotes(
  career: DriverCareer,
  summary: CareerSummary,
  archiveFirstYear: number | null
): string[] {
  const notes: string[] = [];
  if (career.allTime) {
    const parts = [plural(career.allTime.wins, "win")];
    if (career.allTime.championships > 0) parts.push(plural(career.allTime.championships, "title"));
    notes.push(`Official all-time count from btcc.net: ${parts.join(" and ")}.`);
  }
  if (archiveFirstYear !== null && summary.firstYear === archiveFirstYear) {
    notes.push(
      `Season figures start in ${archiveFirstYear}, the first season in this archive.`
    );
  }
  notes.push("*Pole data for older seasons is incomplete, so poles are a minimum.");
  return notes;
}

// Meta description: factual, built only from the data.
export function careerDescription(career: DriverCareer, summary: CareerSummary): string {
  const span = yearSpan(summary.firstYear, summary.lastYear);
  if (career.allTime) {
    const titles =
      career.allTime.championships > 0
        ? ` and ${plural(career.allTime.championships, "title")}`
        : "";
    const range =
      summary.firstYear === summary.lastYear
        ? `for ${summary.firstYear}`
        : `from ${summary.firstYear} to ${summary.lastYear}`;
    return `${career.name} won ${plural(career.allTime.wins, "BTCC race")}${titles} in all. Season-by-season results ${range}.`;
  }
  const titles =
    summary.championYears.length > 0
      ? ` and ${plural(summary.championYears.length, "title")}`
      : "";
  const wins = summary.wins > 0 ? plural(summary.wins, "win") : "no wins";
  return `${career.name} raced ${plural(summary.seasons, "BTCC season")} (${span}) with ${wins}${titles}. Season-by-season results.`;
}
