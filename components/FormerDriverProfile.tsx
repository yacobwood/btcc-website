import Link from "next/link";
import type { DriverCareer } from "@/lib/types";
import { careerNotes, headlineTotals, plural, summarizeCareer, yearSpan } from "@/lib/careers";
import Panel from "./Panel";
import PositionBadge from "./PositionBadge";
import SectionHeading from "./SectionHeading";

const STAT_COLUMNS: Array<{
  key: "points" | "wins" | "podiums" | "poles" | "fastestLaps" | "dnfs";
  label: string;
  short: string;
  className: string;
}> = [
  { key: "points", label: "Pts", short: "Pts", className: "font-bold text-foreground" },
  { key: "wins", label: "Wins", short: "W", className: "text-foreground" },
  { key: "podiums", label: "Podiums", short: "Pod", className: "text-muted" },
  { key: "poles", label: "Poles*", short: "Pol*", className: "text-muted" },
  { key: "fastestLaps", label: "FL", short: "FL", className: "text-muted" },
  { key: "dnfs", label: "DNFs", short: "DNF", className: "text-muted" },
];

// /drivers/<slug> for a driver who isn't on the current grid. No photo or
// car number on purpose: the photos are keyed by car number, so an old
// number would show whoever races with it now (same rule as the app).
export default function FormerDriverProfile({
  career,
  archiveFirstYear,
}: {
  career: DriverCareer;
  archiveFirstYear: number | null;
}) {
  const summary = summarizeCareer(career);
  const notes = careerNotes(career, summary);
  const seasons = [...career.history].sort((a, b) => b.year - a.year);
  // Official all-time wins and titles where btcc.net has a higher count.
  const headline = headlineTotals(career, summary);
  const titles = headline.titles;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: career.name,
    description: `British Touring Car Championship driver, ${yearSpan(summary.firstYear, summary.lastYear)}.`,
  };

  const tiles: Array<{ label: string; value: string | number; accent?: string }> = [
    { label: "Wins", value: headline.wins, accent: headline.wins > 0 ? "text-btcc-yellow" : undefined },
    { label: "Podiums", value: summary.podiums, accent: "text-stat-podiums" },
    { label: "Poles*", value: summary.poles, accent: "text-stat-poles" },
    { label: "Fastest laps", value: summary.fastestLaps, accent: "text-stat-fastest-laps" },
    { label: "Seasons", value: summary.seasons },
    { label: "Points", value: summary.points, accent: "text-stat-points" },
    titles > 0
      ? { label: titles === 1 ? "Title" : "Titles", value: titles, accent: "text-gold" }
      : { label: "Best finish", value: summary.bestPos ? `P${summary.bestPos}` : "-" },
    { label: "DNFs", value: summary.dnfs, accent: "text-stat-dnfs" },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Link href="/drivers" className="text-sm font-semibold text-muted hover:text-foreground">
        &larr; All drivers
      </Link>

      <div className="mt-4">
        <p className="text-sm font-bold uppercase tracking-widest text-btcc-yellow">
          Former BTCC driver
        </p>
        <h1 className="font-display text-4xl font-extrabold text-foreground sm:text-5xl">
          {career.name}
        </h1>
        <p className="mt-1 text-muted">
          {yearSpan(summary.firstYear, summary.lastYear)} &middot; {plural(summary.seasons, "season")}
        </p>
        {summary.lastTeam && (
          <p className="mt-1 text-sm text-muted">
            Last team: <span className="text-foreground">{summary.lastTeam}</span>
          </p>
        )}
        {/* One chip per title season. The history covers the whole career
            (seasons before the archive included), so this matches the
            Titles figure unless btcc.net counts one the seasons don't show. */}
        {summary.championYears.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {summary.championYears.map((year) => (
              <span
                key={year}
                className="rounded-full bg-gold px-3 py-1 text-xs font-bold uppercase tracking-wide text-background"
              >
                {year} Champion
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-8">
        <SectionHeading title="BTCC career" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {tiles.map((tile) => (
            <div key={tile.label} className="rounded-2xl border border-border bg-surface p-4">
              <p className="text-xs font-bold uppercase tracking-widest text-muted">{tile.label}</p>
              <p
                className={`mt-1 font-display text-2xl font-extrabold tabular-nums ${
                  tile.accent ?? "text-foreground"
                }`}
              >
                {tile.value}
              </p>
            </div>
          ))}
        </div>
        <ul className="mt-4 space-y-1 text-sm text-muted">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>

      <div className="mt-10">
        <SectionHeading title="Season by season" />
        <Panel>
          {/* Below sm the team drops to a second line under its season so
              every number fits a phone without sideways scrolling. */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm sm:min-w-[640px]">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-muted">
                  <th className="pb-2 pr-2 font-semibold">Year</th>
                  <th className="w-10 pb-2 pr-2 font-semibold">Pos</th>
                  <th className="hidden pb-2 pr-3 font-semibold sm:table-cell">Team</th>
                  {STAT_COLUMNS.map((col) => (
                    <th key={col.key} className="pb-2 pl-2 text-right font-semibold sm:pl-4">
                      <span className="sm:hidden">{col.short}</span>
                      <span className="hidden sm:inline">{col.label}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              {seasons.map((s) => (
                <tbody key={s.year} className="border-t border-border">
                  <tr>
                    <td className="pb-1 pr-2 pt-2.5 sm:pb-2.5">
                      {/* Only archive seasons have a results page. */}
                      {archiveFirstYear !== null && s.year >= archiveFirstYear ? (
                        <Link
                          href={`/results/${s.year}`}
                          className="font-display text-base font-bold text-foreground hover:text-btcc-yellow"
                        >
                          {s.year}
                        </Link>
                      ) : (
                        <span className="font-display text-base font-bold text-foreground">{s.year}</span>
                      )}
                    </td>
                    <td className="pb-1 pr-2 pt-2.5 sm:pb-2.5">
                      {s.pos > 0 ? (
                        <PositionBadge pos={s.pos} />
                      ) : s.classPos ? (
                        // A class championship (Production), not the overall one.
                        <span className="whitespace-nowrap text-xs font-bold text-muted">
                          P{s.classPos} <span className="uppercase">{s.class}</span>
                        </span>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td className="hidden pb-2.5 pr-3 pt-2.5 text-muted sm:table-cell">{s.team || "-"}</td>
                    {STAT_COLUMNS.map((col) => (
                      <td
                        key={col.key}
                        className={`pb-1 pl-2 pt-2.5 text-right tabular-nums sm:pb-2.5 sm:pl-4 ${col.className}`}
                      >
                        {s[col.key]}
                      </td>
                    ))}
                  </tr>
                  {s.team && (
                    <tr className="sm:hidden">
                      <td colSpan={2 + STAT_COLUMNS.length} className="pb-2.5 text-xs text-muted">
                        {s.team}
                      </td>
                    </tr>
                  )}
                </tbody>
              ))}
            </table>
          </div>
        </Panel>
      </div>
    </div>
  );
}
