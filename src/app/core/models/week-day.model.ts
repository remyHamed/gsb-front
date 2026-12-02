export type WeekDayNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface WeekDayOption {
  readonly value: WeekDayNumber;
  readonly label: string;
}

export const WEEK_DAYS: readonly WeekDayOption[] = [
  { value: 1, label: 'Lun' },
  { value: 2, label: 'Mar' },
  { value: 3, label: 'Mer' },
  { value: 4, label: 'Jeu' },
  { value: 5, label: 'Ven' },
  { value: 6, label: 'Sam' },
  { value: 7, label: 'Dim' },
];