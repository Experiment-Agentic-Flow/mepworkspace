import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject, of, throwError } from 'rxjs';
import { EmployeesEffects } from './employees.effects';
import * as EmployeesActions from './employees.actions';
import { EmployeesService } from '../services/employees.services';

describe('EmployeesEffects', () => {
  let actions$: ReplaySubject<unknown>;
  let effects: EmployeesEffects;
  let employeesService: jest.Mocked<EmployeesService>;

  beforeEach(() => {
    actions$ = new ReplaySubject<unknown>(1);
    employeesService = {
      getEmployees: jest.fn(),
    } as unknown as jest.Mocked<EmployeesService>;

    TestBed.configureTestingModule({
      providers: [
        EmployeesEffects,
        provideMockActions(() => actions$),
        { provide: EmployeesService, useValue: employeesService },
      ],
    });

    effects = TestBed.inject(EmployeesEffects);
  });

  afterEach(() => {
    actions$.complete();
  });

  it('emits getEmployeesSuccess when the service resolves', (done) => {
    const employees = [{ id: '1', userId: null, name: 'Ada Lovelace', shoeSize: '7' }];
    employeesService.getEmployees.mockReturnValue(of(employees));

    effects.getEmployees$.subscribe((result) => {
      expect(result).toEqual(EmployeesActions.getEmployeesSuccess({ employees }));
      done();
    });

    actions$.next(EmployeesActions.getEmployees());
  });

  it('emits getEmployeesFailure when the service rejects', (done) => {
    const error = new Error('network');
    employeesService.getEmployees.mockReturnValue(throwError(() => error));

    effects.getEmployees$.subscribe((result) => {
      expect(result).toEqual(EmployeesActions.getEmployeesFailure({ error }));
      done();
    });

    actions$.next(EmployeesActions.getEmployees());
  });
});
