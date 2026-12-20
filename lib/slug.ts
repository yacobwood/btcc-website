// URL slug: accents folded, punctuation dropped, spaces -> hyphens
// ("Paul O'Neill" -> "paul-oneill", "Árón Taylor-Smith" -> "aron-taylor-smith").
// The app's driverSlug() and the BTCC repo's build_driver_careers.py build the
// same slug, so an app share link lands on the page this site renders.
export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");
}

// The slug before accents were folded: accented letters were dropped, so
// "Árón Taylor-Smith" became "rn-taylor-smith". Those URLs are in the old
// sitemap; matching them here lets the driver page redirect them.
export function legacySlugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");
}

// Spelling-insensitive identity, the same as the app's driverKey(): case,
// accents, spaces, hyphens and punctuation all drop out. A slug and a name
// compare equal ("paul-oneill" and "Paul O'Neill"), as do the results files'
// spellings ("Ashley SUTTON") and the standings' ones.
export function nameKey(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}
