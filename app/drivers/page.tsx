import Link from "next/link";
import type { Metadata } from "next";
import { getDrivers, getFormerDrivers, CURRENT_SEASON } from "@/lib/data";
import { headlineTotals, plural, summarizeCareer, yearSpan, type CareerSummary } from "@/lib/careers";
import type { DriverCareer } from "@/lib/types";
import { slugify } from "@/lib/slug";
import SectionHeading from "@/components/SectionHeading";
import DriverAvatar from "@/components/DriverAvatar";

export const metadata: Metadata = {
  title: "Drivers",
  description: `The full ${CURRENT_SEASON} BTCC grid and every former driver since 2004.`,
};

type FormerEntry = { career: DriverCareer; summary: CareerSummary };

// Former drivers grouped by the last season they raced, newest first, so
// recent departures sit at the top of a list of 140-odd names.
function groupByLastSeason(former: DriverCareer[]): Array<[number, FormerEntry[]]> {
  const groups = new Map<number, FormerEntry[]>();
  for (const career of former) {
    const summary = summarizeCareer(career);
    const group = groups.get(summary.lastYear) ?? [];
    group.push({ career, summary });
    groups.set(summary.lastYear, group);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => b - a)
    .map(([year, entries]) => [
      year,
      entries.sort((a, b) => a.career.name.localeCompare(b.career.name)),
    ]);
}

// Same headline wins and titles as the driver's own page.
function careerLine(career: DriverCareer, summary: CareerSummary): string {
  const span = yearSpan(summary.firstYear, summary.lastYear);
  const { wins, titles } = headlineTotals(career, summary);
  if (titles > 0) return `${span} · ${plural(titles, "title")}`;
  if (wins > 0) return `${span} · ${plural(wins, "win")}`;
  return span;
}

export default async function DriversIndexPage() {
  const [drivers, former] = await Promise.all([getDrivers(), getFormerDrivers()]);
  // false = departed mid-season; null/undefined = still racing. Order
  // active drivers first, same distinction the app makes on DriversScreen.
  const sorted = [...drivers].sort((a, b) =>
    Number(a.currentlyRacing === false) - Number(b.currentlyRacing === false)
  );
  const formerGroups = groupByLastSeason(former);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SectionHeading eyebrow={`${CURRENT_SEASON} Season`} title="Drivers" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((driver) => (
          <Link
            key={driver.name}
            href={`/drivers/${slugify(driver.name)}`}
            className="group flex min-w-0 items-center gap-4 rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-btcc-yellow"
          >
            <DriverAvatar imageUrl={driver.imageUrl} name={driver.name} number={driver.number} size={64} />
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-bold text-foreground group-hover:text-btcc-yellow">
                #{driver.number} {driver.name}
              </p>
              <p className="truncate text-sm text-muted">{driver.team}</p>
              {driver.currentlyRacing === false && (
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  No longer racing
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>

      {formerGroups.length > 0 && (
        <section className="mt-16 scroll-mt-24" id="former">
          <SectionHeading eyebrow="Since 2004" title="Former drivers" />
          <p className="-mt-3 mb-8 max-w-2xl text-muted">
            Every driver in a season&apos;s official standings since 2004 who is not on the{" "}
            {CURRENT_SEASON} grid, grouped by the last season they raced.
          </p>
          <div className="space-y-8">
            {formerGroups.map(([year, entries]) => (
              <div key={year}>
                <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-muted">
                  Last raced in {year}
                </h3>
                <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
                  {entries.map(({ career, summary }) => (
                    <Link
                      key={career.name}
                      href={`/drivers/${slugify(career.name)}`}
                      className="group min-w-0 rounded-xl border border-border bg-surface px-3 py-2.5 transition-colors hover:border-btcc-yellow sm:px-4 sm:py-3"
                    >
                      <p className="truncate font-semibold text-foreground group-hover:text-btcc-yellow">
                        {career.name}
                      </p>
                      <p className="truncate text-xs text-muted sm:text-sm">{careerLine(career, summary)}</p>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
