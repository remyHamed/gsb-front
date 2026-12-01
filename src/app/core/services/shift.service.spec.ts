import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ShiftService } from './shift.service';
import { environment } from '../../../environments/environment';
import { CreateShiftDto, Shift } from '../models/shift.model';

describe('ShiftService', () => {
  let service: ShiftService;
  let httpMock: HttpTestingController;
  const apiUrl = environment.apiUrl;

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
        id: 10,
        weekId: 1,
        date: '2026-12-01',
        startTime: '11:30',
        endTime: '15:00',
        skillsRequired: ['service'],
        assignedEmployeeIds: [1],
      },
    ];

    service.getByWeek(1).subscribe((shifts) => {
      expect(shifts).toEqual(mockShifts);
    });

    const req = httpMock.expectOne(`${apiUrl}/weeks/1/shifts`);
    expect(req.request.method).toBe('GET');
    req.flush(mockShifts);
  });

  it('should create a shift via POST /shifts', () => {
    const dto: CreateShiftDto = {
      weekId: 1,
      date: '2026-12-02',
      startTime: '18:30',
      endTime: '23:00',
      skillsRequired: ['cuisine'],
    };

    service.create(dto).subscribe((created) => {
      expect(created.id).toBe(11);
      expect(created.startTime).toBe('18:30');
    });

    const req = httpMock.expectOne(`${apiUrl}/shifts`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dto);
    req.flush({ id: 11, assignedEmployeeIds: [], skillsRequired: ['cuisine'], ...dto });
  });

  it('should assign an employee to a shift via POST /shifts/:id/assign', () => {
    service.assignEmployee(10, 2).subscribe((updated) => {
      expect(updated.assignedEmployeeIds).toContain(2);
    });

    const req = httpMock.expectOne(`${apiUrl}/shifts/10/assign`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ employeeId: 2 });
    req.flush({
      id: 10,
      weekId: 1,
      date: '2026-12-01',
      startTime: '11:30',
      endTime: '15:00',
      skillsRequired: ['service'],
      assignedEmployeeIds: [1, 2],
    });
  });

  it('should delete a shift via DELETE /shifts/:id', () => {
    service.delete(10).subscribe((res) => {
      expect(res).toBeNull();
    });

    const req = httpMock.expectOne(`${apiUrl}/shifts/10`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});