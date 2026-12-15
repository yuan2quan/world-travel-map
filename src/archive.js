export const storageKey = 'world-travel-personal-archive';
export function readStored(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
export function validateBackup(backup) {
  const object = value => value && typeof value === 'object' && !Array.isArray(value);
  if (!object(backup) || backup.version !== 1 || !object(backup.wishlist) ||
      !object(backup.archive) || !Array.isArray(backup.archive.records) ||
      !Array.isArray(backup.archive.countries)) return false;
  const {records,countries} = backup.archive;
  const codes = new Set(countries.map(c=>c?.iso3));
  return codes.size===countries.length &&
    countries.every(c=>object(c)&&typeof c.iso3==='string'&&typeof c.country_zh==='string') &&
    new Set(records.map(r=>r?.id)).size===records.length &&
    records.every(r=>object(r)&&typeof r.id==='string'&&codes.has(r.iso3)&&Number.isInteger(r.year)&&
      typeof r.when==='string'&&['travel','residence','transit'].includes(r.kind)&&
      (r.end_year==null||(Number.isInteger(r.end_year)&&r.end_year>=r.year&&r.end_year-r.year<=150))&&
      Array.isArray(r.places)&&r.places.every(p=>object(p)&&typeof p.name==='string')) &&
    Object.values(backup.wishlist).every(w=>object(w)&&typeof w.name==='string'&&
      typeof w.note==='string'&&typeof w.year==='string');
}
