import { Shift } from './shift.model';
import { Skill } from './skill.model';
import { Week } from './week.model';

/** compétence -> nombre de personnes requises dans l'équipe d'un shift */
export type RoleCounts = Partial<Record<Skill, number>>;

export interface GenerateFullScheduleRequest {
  openDays: number[];
  lunchStart: string;
  lunchEnd: string;
  dinnerStart: string;
  dinnerEnd: string;
  minStaff: number;
  maxStaff: number;
  roles: RoleCounts;
  respectWeeklyHours: boolean;
  allowDoubleShift: boolean;
}

export interface ScheduleWarning {
  shiftId: string;
  date: string;
  startTime: string;
  staffCount: number;
  minStaff: number;
  missingSkills: RoleCounts;
}

export interface GeneratedWeek extends Week {
  shifts: Shift[];
  warnings: ScheduleWarning[];
}

/** Jours ISO : 1 = lundi ... 7 = dimanche */
export const WEEKDAY_OPTIONS: readonly { value: number; label: string }[] = [
  { value: 1, label: 'Lun' },
  { value: 2, label: 'Mar' },
  { value: 3, label: 'Mer' },
  { value: 4, label: 'Jeu' },
  { value: 5, label: 'Ven' },
  { value: 6, label: 'Sam' },
  { value: 7, label: 'Dim' },
];

/** Composition par défaut (6 postes sur 6-8) : à adapter à ton restaurant */
export const DEFAULT_ROLE_COUNTS: RoleCounts = {
  accueil: 1,
  caisse: 1,
  bar: 1,
  service: 2,
  dispatch: 1,
};