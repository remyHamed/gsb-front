import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateShiftDto, Shift } from '../models/shift.model';

@Injectable({
  providedIn: 'root',
})
export class ShiftService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api`;

  getByWeek(weekId: string): Observable<Shift[]> {
    return this.http.get<Shift[]>(`${this.apiUrl}/shifts`, {
      params: { weekId },
    });
  }

  create(dto: CreateShiftDto): Observable<Shift> {
    return this.http.post<Shift>(`${this.apiUrl}/shifts`, dto);
  }

  assignEmployee(shiftId: string, employeeId: string): Observable<Shift> {
    return this.http.post<Shift>(`${this.apiUrl}/shifts/${shiftId}/assign`, { employeeId });
  }

  delete(shiftId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/shifts/${shiftId}`);
  }
}