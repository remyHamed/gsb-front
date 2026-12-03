import { Injectable } from '@angular/core';
import { CreateShiftDto } from '../models/shift.model';
import { MondayOption } from '../view-models/monday-option.model';
import { ScheduledDayOption } from '../view-models/scheduled-day-option.model';
import { DEFAULT_DAILY_SHIFT_TEMPLATES } from '../view-models/shift-template.model';

const FRENCH_DAYS = [
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi',
  'Dimanche',
] as const;

@Injectable({
  providedIn: 'root',
})
export class WeekCalendarService {
  getIsoWeekInfo(isoDate: string): { year: number; weekNumber: number } {
    const [y, m, d] = isoDate.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    const dayNum = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - dayNum);
    const year = date.getUTCFullYear();
    const yearStart = new Date(Date.UTC(year, 0, 1));
    const weekNumber = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);

    return { year, weekNumber };
  }

  buildUpcomingMondays(
    referenceDate: Date = new Date(),
    pastWeeks = 2,
    futureWeeks = 16
  ): MondayOption[] {
    const current = new Date(
      Date.UTC(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate())
    );
    const dayOfWeek = current.getUTCDay() || 7;
    current.setUTCDate(current.getUTCDate() - (dayOfWeek - 1) - pastWeeks * 7);

    const totalWeeks = pastWeeks + futureWeeks + 1;
    const options: MondayOption[] = [];

    for (let i = 0; i < totalWeeks; i++) {
      const startDate = current.toISOString().slice(0, 10);
      const { year, weekNumber } = this.getIsoWeekInfo(startDate);
      const [yyyy, mm, dd] = startDate.split('-');
      options.push({
        startDate,
        year,
        weekNumber,
        label: `Semaine ${weekNumber} (${year}) — Lundi ${dd}/${mm}/${yyyy}`,
      });
      current.setUTCDate(current.getUTCDate() + 7);
    }

    return options;
  }

  buildWeekDays(mondayIsoDate: string): ScheduledDayOption[] {
    if (!mondayIsoDate) {
      return [];
    }

    const [y, m, d] = mondayIsoDate.split('-').map(Number);
    const base = new Date(Date.UTC(y, m - 1, d));
    const days: ScheduledDayOption[] = [];

    for (let i = 0; i < 7; i++) {
      const current = new Date(base);
      current.setUTCDate(base.getUTCDate() + i);
      const iso = current.toISOString().slice(0, 10);
      const [yyyy, mm, dd] = iso.split('-');
      days.push({
        date: iso,
        label: `${FRENCH_DAYS[i]} ${dd}/${mm}/${yyyy}`,
      });
    }

    return days;
  }

  buildStandardWeekShifts(weekId: string, mondayIsoDate: string): CreateShiftDto[] {
    const days = this.buildWeekDays(mondayIsoDate);
    const dtos: CreateShiftDto[] = [];

    for (const day of days) {
      for (const template of DEFAULT_DAILY_SHIFT_TEMPLATES) {
        dtos.push({
          weekId,
          date: day.date,
          startTime: template.startTime,
          endTime: template.endTime,
          skillsRequired: [...template.skillsRequired],
        });
      }
    }

    return dtos;
  }
}