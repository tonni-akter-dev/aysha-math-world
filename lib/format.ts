const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** 12.5 → "১২.৫" */
export function bn(n: number | string) {
  return String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function taka(n: number) {
  return `৳${bn(n.toLocaleString("en-IN"))}`;
}

const dateFmt = new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "long" });
const shortDateFmt = new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "short" });
/** "সন্ধ্যা ৭:০০" — Bangla time-of-day word instead of AM/PM. */
function bnTime(d: Date) {
  const h = d.getHours();
  const word = h < 5 ? "রাত" : h < 12 ? "সকাল" : h < 15 ? "দুপুর" : h < 18 ? "বিকাল" : h < 20 ? "সন্ধ্যা" : "রাত";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${word} ${bn(h12)}:${bn(String(d.getMinutes()).padStart(2, "0"))}`;
}
const weekdayFmt = new Intl.DateTimeFormat("bn-BD", { weekday: "long" });

export const fmtDate = (iso: string) => dateFmt.format(new Date(iso));
export const fmtDateTime = (iso: string) => `${shortDateFmt.format(new Date(iso))}, ${bnTime(new Date(iso))}`;
export const fmtTime = (iso: string) => bnTime(new Date(iso));
export const fmtWeekday = (iso: string) => weekdayFmt.format(new Date(iso));

/** "আজ", "আগামীকাল", "৩ দিন পর", "২ দিন আগে" */
export function relDay(iso: string, now = Date.now()) {
  const start = (t: number) => {
    const d = new Date(t);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  };
  const diff = Math.round((start(new Date(iso).getTime()) - start(now)) / 86_400_000);
  if (diff === 0) return "আজ";
  if (diff === 1) return "আগামীকাল";
  if (diff === -1) return "গতকাল";
  return diff > 0 ? `${bn(diff)} দিন পর` : `${bn(-diff)} দিন আগে`;
}

export function percent(got: number, max: number) {
  return max === 0 ? 0 : Math.round((got / max) * 100);
}

/** Days from now until `iso` (negative when past). */
export function daysUntil(iso: string) {
  return (new Date(iso).getTime() - Date.now()) / 86_400_000;
}
