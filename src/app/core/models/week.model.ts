import { Shift } from './shift.model';

export interface Week {
  readonly id: string;
  readonly year: number;
  readonly weekNumber: number;
  readonly startDate: string;
  readonly shifts?: readonly Shift[];
}

export interface CreateWeekDto {
  readonly year: number;
  readonly weekNumber: number;
  readonly startDate: string;
}