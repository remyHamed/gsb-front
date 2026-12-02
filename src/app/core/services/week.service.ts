import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateWeekDto, Week } from '../models/week.model';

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

  generateSchedule(weekId: string): Observable<unknown> {
    return this.http.post<unknown>(`${this.apiUrl}/${weekId}/generate-schedule`, {});
  }
}