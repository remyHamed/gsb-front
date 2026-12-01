export interface Week {
  id: string;
  year: number;
  weekNumber: number;
  startDate: string;
  shiftCount?: number;
}

export interface CreateWeekDto {
  year: number;
  weekNumber: number;
  startDate: string;
}