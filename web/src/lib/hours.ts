import type { DayHours } from "./types";

export type OpenStatus = { open: boolean; text: string };

function toMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
}

function range(d: DayHours): [number, number] {
  const o = toMinutes(d.open);
  let c = toMinutes(d.close);
  if (c <= o) c += 1440; // closes after midnight
  return [o, c];
}

/** Open/closed status from a Monday-first schedule. */
export function getOpenStatus(hours: DayHours[], now: Date = new Date()): OpenStatus {
  const idx = (now.getDay() + 6) % 7; // Monday = 0
  const today = hours[idx];
  const yesterday = hours[(idx + 6) % 7];
  const nowMin = now.getHours() * 60 + now.getMinutes();

  if (yesterday && !yesterday.closed) {
    const [, c] = range(yesterday);
    if (c > 1440 && nowMin < c - 1440) {
      return { open: true, text: `Fecha às ${yesterday.close}` };
    }
  }

  if (today && !today.closed) {
    const [o, c] = range(today);
    if (nowMin >= o && nowMin < c) return { open: true, text: `Fecha às ${today.close}` };
    if (nowMin < o) return { open: false, text: `Abre hoje às ${today.open}` };
  }

  for (let i = 1; i <= 7; i++) {
    const d = hours[(idx + i) % 7];
    if (d && !d.closed) {
      return {
        open: false,
        text: i === 1 ? `Abre amanhã às ${d.open}` : `Abre ${d.day} às ${d.open}`,
      };
    }
  }
  return { open: false, text: "Fechado" };
}
