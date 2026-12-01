export interface Shift {
  id: string;
  weekId: string;
  date: string;
  startTime: string;
  endTime: string;
  skillsRequired: string[];
  assignedEmployeeIds: string[];
}

export interface CreateShiftDto {
  weekId: string;
  date: string;
  startTime: string;
  endTime: string;
  skillsRequired?: string[];
}