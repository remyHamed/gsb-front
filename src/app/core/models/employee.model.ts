import { DayOfWeek } from './day-of-week.model';

export interface TimeSlot {
  start: string;
  end: string;
}

export interface Employee {
  id: number;
  name: string;
  weeklyHours: number;
  isActive: boolean;
  skills: string[];
  availableSlots: Partial<Record<DayOfWeek, TimeSlot[]>>;
  excludedDates: string[];
  accountId: string;
}

export interface CreateEmployeeDto {
  name: string;
  weeklyHours: number;
  accountId: string;
  skills?: string[];
  availableSlots?: Partial<Record<DayOfWeek, TimeSlot[]>>;
  excludedDates?: string[];
}

export interface UpdateEmployeeDto {
  name?: string;
  weeklyHours?: number;
  skills?: string[];
  availableSlots?: Partial<Record<DayOfWeek, TimeSlot[]>>;
  excludedDates?: string[];
}
