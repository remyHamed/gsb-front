import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

import { CreateWeekDto, Week } from '../models/week.model';
import { ShiftSlotTemplate } from '../view-models/shift-template.model';
import { GeneratedWeek, GenerateFullScheduleRequest } from '../models/schedule generation.model ';

@Injectable({
  providedIn: 'root',
})
export class WeekService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/weeks`;

  getAll(): Observable<Week[]> {
    return this.http.get<Week[]>(this.apiUrl);
  }

  create(dto: CreateWeekDto): Observable<Week> {
    return this.http.post<Week>(this.apiUrl, dto);
  }

  generateFull(weekId: string, payload: GenerateFullScheduleRequest): Observable<GeneratedWeek> {
    return this.http.post<GeneratedWeek>(`${this.apiUrl}/${weekId}/generate-full-schedule`, payload);
  }

  generateStandard(weekId: string, slots: readonly ShiftSlotTemplate[]): Observable<Week> {
    return this.http.post<Week>(`${this.apiUrl}/${weekId}/generate-standard`, { slots });
  }

  generateSchedule(weekId: string, maxPerShift = 1): Observable<Week> {
    const params = new HttpParams().set('maxPerShift', String(maxPerShift));
    return this.http.post<Week>(`${this.apiUrl}/${weekId}/generate-schedule`, {}, { params });
  }
}