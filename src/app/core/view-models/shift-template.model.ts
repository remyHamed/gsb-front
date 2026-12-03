import { Skill } from '../models/skill.model';

export interface ShiftSlotTemplate {
  readonly startTime: string;
  readonly endTime: string;
  readonly skillsRequired: readonly Skill[];
}

export const DEFAULT_DAILY_SHIFT_TEMPLATES: readonly ShiftSlotTemplate[] = [
  // Service Midi (11:30 - 15:00)
  { startTime: '11:30', endTime: '15:00', skillsRequired: ['etage_master'] },
  { startTime: '11:30', endTime: '15:00', skillsRequired: ['dispatch'] },
  { startTime: '11:30', endTime: '15:00', skillsRequired: ['bar'] },
  { startTime: '11:30', endTime: '15:00', skillsRequired: ['service'] },
  { startTime: '11:30', endTime: '15:00', skillsRequired: ['service'] },

  // Service Soir (18:30 - 23:30)
  { startTime: '18:30', endTime: '23:30', skillsRequired: ['etage_master'] },
  { startTime: '18:30', endTime: '23:30', skillsRequired: ['dispatch'] },
  { startTime: '18:30', endTime: '23:30', skillsRequired: ['bar'] },
  { startTime: '18:30', endTime: '23:30', skillsRequired: ['accueil'] },
  { startTime: '18:30', endTime: '23:30', skillsRequired: ['caisse'] },
  { startTime: '18:30', endTime: '23:30', skillsRequired: ['service'] },
  { startTime: '18:30', endTime: '23:30', skillsRequired: ['service'] },
];