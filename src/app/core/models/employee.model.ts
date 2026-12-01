import { DayOfWeek } from './day-of-week.model';

export interface TimeSlot {
  start: string;
  end: string;
}

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  dateAnciennete: string;
  weeklyHours: number;
  isActive: boolean;
  skills: string[];
  availableSlots: Partial<Record<DayOfWeek, TimeSlot[]>>;
  datesExclues: string[];
  accountId: string;
}

export interface CreateEmployeeDto {
  accountId: string;
  firstName: string;
  lastName: string;
  dateAnciennete: string;
  weeklyHours: number;
  joursDisponibles?: number[];
  datesExclues?: string[];
  skills?: string[];
}

export type UpdateEmployeeDto = CreateEmployeeDto;