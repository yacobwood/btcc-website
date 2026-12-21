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
// count where it is higher than the seasons add up to (allTime), otherwise
// the sums. Every career that began before the archive now adds up to
// btcc.net's count (Plato 97 and 2), so allTime is a fallback. Same rule as
// the app's DriverDetailScreen.
export function headlineTotals(
  career: DriverCareer,
  summary: CareerSummary
): { wins: number; titles: number } {
  return {
    wins: Math.max(summary.wins, career.allTime?.wins ?? 0),
    titles: Math.max(summary.championYears.length, career.allTime?.championships ?? 0),
  };
}

// "no wins" reads better than "0 wins" in a sentence.
function countOf(count: number, word: string): string {
  return count === 0 ? `no ${word}s` : plural(count, word);
}

// Footnotes under the totals, worded as in the app. The history covers the
// whole career, so the only note left is for an official count above the
// seasons' own sums: it says what they add up to so the table reconciles.
export function careerNotes(career: DriverCareer, summary: CareerSummary): string[] {
  const notes: string[] = [];
  const headline = headlineTotals(career, summary);
  const higherWins = headline.wins > summary.wins;
  const higherTitles = headline.titles > summary.championYears.length;
  if (higherWins || higherTitles) {
    const which =
      higherWins && higherTitles ? "Wins and titles are" : higherWins ? "Wins are" : "Titles are";
    const sums: string[] = [];
    if (higherWins) sums.push(countOf(summary.wins, "win"));
    if (higherTitles) sums.push(countOf(summary.championYears.length, "title"));
    notes.push(`${which} btcc.net's official all-time count. The seasons below add up to ${sums.join(" and ")}.`);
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
