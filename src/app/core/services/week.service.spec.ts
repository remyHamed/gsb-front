import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';

import { Week } from '../models/week.model';
import { WeekService } from './week.service';
import { DEFAULT_ROLE_COUNTS, GeneratedWeek, GenerateFullScheduleRequest } from '../models/schedule generation.model ';

describe('WeekService', () => {
  let service: WeekService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/api/weeks`;

  const mockWeek: Week = {
    id: 'week-uuid-1',
    year: 2026,
    weekNumber: 49,
    startDate: '2026-11-30',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(WeekService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch all weeks via GET /api/weeks', () => {
    service.getAll().subscribe((weeks) => {
      expect(weeks).toEqual([mockWeek]);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush([mockWeek]);
  });

  it('should create a week via POST /api/weeks', () => {
    const dto = { year: 2026, weekNumber: 49, startDate: '2026-11-30' };

    service.create(dto).subscribe((week) => {
      expect(week).toEqual(mockWeek);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dto);
    req.flush(mockWeek);
  });

  it('should generate full schedule via POST /api/weeks/:id/generate-full-schedule', () => {
    const payload: GenerateFullScheduleRequest = {
      openDays: [1, 2, 3, 4, 5, 6, 7],
      lunchStart: '11:30',
      lunchEnd: '15:00',
      dinnerStart: '18:00',
      dinnerEnd: '22:30',
      minStaff: 6,
      maxStaff: 8,
      roles: DEFAULT_ROLE_COUNTS,
      respectWeeklyHours: true,
      allowDoubleShift: false,
    };

    const mockResponse: GeneratedWeek = {
      ...mockWeek,
      shifts: [],
      warnings: [],
    };

    service.generateFull('week-uuid-1', payload).subscribe((res) => {
      expect(res).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(`${apiUrl}/week-uuid-1/generate-full-schedule`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockResponse);
  });
});