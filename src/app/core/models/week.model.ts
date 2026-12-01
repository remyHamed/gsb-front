export interface Week {
  id: number;
  year: number;
  weekNumber: number;
  startDate: string;
}

export interface CreateWeekDto {
  year: number;
  weekNumber: number;
  startDate: string;
}
