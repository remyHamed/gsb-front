export interface MondayOption {
  readonly startDate: string; // YYYY-MM-DD (toujours un lundi)
  readonly year: number;
  readonly weekNumber: number;
  readonly label: string;
}

/**
 * Calcule l'année et le numéro de semaine ISO-8601 d'une date locale (YYYY-MM-DD).
 */
export function getIsoWeekInfo(isoDate: string): { year: number; weekNumber: number } {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const dayNum = date.getUTCDay() || 7; // 1 = Lundi ... 7 = Dimanche
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const year = date.getUTCFullYear();
  const yearStart = new Date(Date.UTC(year, 0, 1));
  const weekNumber = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);

  return { year, weekNumber };
}

/**
 * Génère une liste de lundis autour d'une date de référence.
 */
export function buildUpcomingMondays(
  referenceDate: Date = new Date(),
  pastWeeks = 2,
  futureWeeks = 16
): MondayOption[] {
  const current = new Date(
    Date.UTC(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate())
  );
  const dayOfWeek = current.getUTCDay() || 7;
  // Ramène au lundi de la semaine courante
  current.setUTCDate(current.getUTCDate() - (dayOfWeek - 1) - pastWeeks * 7);

  const totalWeeks = pastWeeks + futureWeeks + 1;
  const options: MondayOption[] = [];

  for (let i = 0; i < totalWeeks; i++) {
    const startDate = current.toISOString().slice(0, 10);
    const { year, weekNumber } = getIsoWeekInfo(startDate);
    const [yyyy, mm, dd] = startDate.split('-');
    options.push({
      startDate,
      year,
      weekNumber,
      label: `Semaine ${weekNumber} (${year}) — Lundi ${dd}/${mm}/${yyyy}`,
    });
    current.setUTCDate(current.getUTCDate() + 7);
  }

  return options;
}