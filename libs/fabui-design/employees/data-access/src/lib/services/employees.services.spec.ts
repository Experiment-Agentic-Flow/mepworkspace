import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { EmployeesService } from './employees.services';
import { EmployeesDataAccessConfig } from '../config/employees.config';
import { Employee } from '../+state/employees.models';

describe('EmployeesService', () => {
  let service: EmployeesService;
  let httpMock: HttpTestingController;
  let config: EmployeesDataAccessConfig;

  beforeEach(() => {
    config = new EmployeesDataAccessConfig();
    config.apiUrl = 'https://example.com/api';

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: EmployeesDataAccessConfig, useValue: config }],
    });

    service = TestBed.inject(EmployeesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('requests employees from the configured endpoint', () => {
    const expected: Employee[] = [
      { id: '1', firstName: 'Ada', lastName: 'Lovelace' },
    ];

    service.getEmployees().subscribe((employees) => {
      expect(employees).toEqual(expected);
    });

    const req = httpMock.expectOne('https://example.com/api/employees');
    expect(req.request.method).toBe('GET');

    req.flush(expected);
  });
});
