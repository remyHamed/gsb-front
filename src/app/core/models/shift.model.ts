export interface Shift {
  id: number;
  weekId: number;
  date: string;
  startTime: string;
  endTime: string;
  skillsRequired: string[];
  assignedEmployeeIds: number[];
}

export interface CreateShiftDto {
  weekId: number;
  date: string;
  startTime: string;
  endTime: string;
  skillsRequired?: string[];
}
