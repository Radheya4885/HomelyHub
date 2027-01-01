// Converts "YYYY-MM-DD" (or ISO timestamp) to "DD/M/YYYY" (e.g. 05/2/2027)
export const formatDMY = (dateStr) => {
  if (!dateStr) return "";
  const iso = String(dateStr).slice(0, 10);
  const parts = iso.split("-");
  if (parts.length !== 3) return dateStr;
  const [y, m, d] = parts;
  return `${d}/${Number(m)}/${y}`;
};

// Converts Date object -> canonical "YYYY-MM-DD" in local timezone
export const toIsoDate = (date) => {
  if (!date) return "";
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const parseLocalIso = (isoStr) => {
  if (!isoStr) return null;
  const [y, m, d] = String(isoStr).slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
};

export const diffNights = (fromIso, toIso) => {
  const start = parseLocalIso(fromIso);
  const end = parseLocalIso(toIso);
  if (!start || !end) return 0;
  return Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
};

export const addDaysIso = (isoStr, days) => {
  const base = parseLocalIso(isoStr) || new Date();
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
  return toIsoDate(next);
};
