import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ShiftService } from './shift.service';
import { environment } from '../../../environments/environment';
import { CreateShiftDto, Shift } from '../models/shift.model';

describe('ShiftService', () => {
  let service: ShiftService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/api`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ShiftService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch shifts for a given week via GET /weeks/:weekId/shifts', () => {
    const mockShifts: Shift[] = [
      {
        id: 'shift-uuid-10',
        weekId: 'week-uuid-1',
        date: '2026-12-01',
        startTime: '11:30',
        endTime: '15:00',
        skillsRequired: ['service'],
        assignedEmployeeIds: ['emp-uuid-1'],
      },
    ];

    service.getByWeek('week-uuid-1').subscribe((shifts) => {
      expect(shifts).toEqual(mockShifts);
    });

    const req = httpMock.expectOne(`${apiUrl}/shifts?weekId=week-uuid-1`);
    expect(req.request.method).toBe('GET');
    req.flush(mockShifts);
  });

  it('should create a shift via POST /shifts', () => {
    const dto: CreateShiftDto = {
      weekId: 'week-uuid-1',
      date: '2026-12-02',
      startTime: '18:30',
      endTime: '23:00',
      skillsRequired: ['cuisine'],
    };

    service.create(dto).subscribe((created) => {
      expect(created.id).toBe('shift-uuid-11');
      expect(created.startTime).toBe('18:30');
    });

    const req = httpMock.expectOne(`${apiUrl}/shifts`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dto);
    req.flush({
      id: 'shift-uuid-11',
      assignedEmployeeIds: [],
      skillsRequired: ['cuisine'],
      ...dto,
    });
  });

  it('should assign an employee to a shift via POST /shifts/:id/assign', () => {
    service.assignEmployee('shift-uuid-10', 'emp-uuid-2').subscribe((updated) => {
      expect(updated.assignedEmployeeIds).toContain('emp-uuid-2');
    });

    const req = httpMock.expectOne(`${apiUrl}/shifts/shift-uuid-10/assign`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ employeeId: 'emp-uuid-2' });
    req.flush({
      id: 'shift-uuid-10',
      weekId: 'week-uuid-1',
      date: '2026-12-01',
      startTime: '11:30',
      endTime: '15:00',
      skillsRequired: ['service'],
      assignedEmployeeIds: ['emp-uuid-1', 'emp-uuid-2'],
    });
  });

  it('should delete a shift via DELETE /shifts/:id', () => {
    service.delete('shift-uuid-10').subscribe((res) => {
      expect(res).toBeNull();
    });

    const req = httpMock.expectOne(`${apiUrl}/shifts/shift-uuid-10`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});