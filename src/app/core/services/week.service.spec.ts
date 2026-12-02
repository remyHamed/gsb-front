import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { WeekService } from './week.service';
import { environment } from '../../../environments/environment';
import { CreateWeekDto, Week } from '../models/week.model';

describe('WeekService', () => {
  let service: WeekService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/api/weeks`;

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

  it('should fetch all weeks via GET', () => {
    const mockWeeks: Week[] = [
      { id: 'week-uuid-1', year: 2026, weekNumber: 49, startDate: '2026-11-30' },
    ];

    service.getAll().subscribe((weeks) => {
      expect(weeks).toEqual(mockWeeks);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockWeeks);
  });

  it('should create a week via POST', () => {
    const dto: CreateWeekDto = { year: 2026, weekNumber: 50, startDate: '2026-12-07' };

    service.create(dto).subscribe((created) => {
      expect(created.id).toBe('week-uuid-2');
      expect(created.weekNumber).toBe(50);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dto);
    req.flush({ id: 'week-uuid-2', ...dto });
  });

  it('should trigger automatic schedule generation via POST /weeks/:id/generate', () => {
    service.generateSchedule('week-uuid-1').subscribe((res) => {
      expect(res).toBeTruthy();
    });

    const req = httpMock.expectOne(`${apiUrl}/week-uuid-1/generate-schedule`);  
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({});
    req.flush({ status: 'generated' });
  });
});