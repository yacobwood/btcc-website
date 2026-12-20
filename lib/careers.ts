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

// Wins and titles for the headline figures: btcc.net's official all-time
// count for a career that began before the archive (allTime, 8 drivers such
// as Jason Plato), otherwise the archive's own sums. Same rule as the app's
// DriverDetailScreen with the figures the app's Records screen shows. Plato reads
// 97 wins and 2 titles rather than the 83 and 1 the archive holds.
export function headlineTotals(
  career: DriverCareer,
  summary: CareerSummary
): { wins: number; titles: number } {
  return {
    wins: Math.max(summary.wins, career.allTime?.wins ?? 0),
    titles: Math.max(summary.championYears.length, career.allTime?.championships ?? 0),
  };
}

// "no wins" reads better than "0 wins" in a sentence (Kelvin Burt's two
// official wins both came before the archive).
function countOf(count: number, word: string): string {
  return count === 0 ? `no ${word}s` : plural(count, word);
}

// Footnotes under the totals, worded as in the app. When the official count
// headlines wins or titles, the note gives the archive's own figures so the
// season-by-season table still adds up.
export function careerNotes(
  career: DriverCareer,
  summary: CareerSummary,
  archiveFirstYear: number | null
): string[] {
  const notes: string[] = [];
  const headline = headlineTotals(career, summary);
  const archiveTitles = summary.championYears.length;
  const sinceArchive: string[] = [];
  if (headline.wins > summary.wins) sinceArchive.push(countOf(summary.wins, "win"));
  if (headline.titles > archiveTitles) sinceArchive.push(countOf(archiveTitles, "title"));
  if (sinceArchive.length) {
    notes.push(
      `Wins and titles are btcc.net's official all-time count. Other figures start in ${archiveFirstYear ?? summary.firstYear}, the first season in this archive (${sinceArchive.join(" and ")} since then).`
    );
  } else if (archiveFirstYear !== null && summary.firstYear === archiveFirstYear) {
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
