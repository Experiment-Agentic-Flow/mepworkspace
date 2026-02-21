import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { firstValueFrom, Subject } from 'rxjs';
import { EmployeesFacade } from './employees.facade';
import * as EmployeesActions from './employees.actions';
import { EMPLOYEES_FEATURE_KEY, EmployeesState } from './employees.reducer';

describe('EmployeesFacade', () => {
  let facade: EmployeesFacade;
  let store: MockStore;
  let actions$: Subject<unknown>;

  const employeesState: EmployeesState = {
    employees: [{ id: '1', userId: null, name: 'Ada Lovelace', shoeSize: '7' }],
    loading: false,
    error: null,
  };

  beforeEach(() => {
    actions$ = new Subject();

    TestBed.configureTestingModule({
      providers: [
        EmployeesFacade,
        provideMockStore({
          initialState: { [EMPLOYEES_FEATURE_KEY]: employeesState },
        }),
        provideMockActions(() => actions$),
      ],
    });

    facade = TestBed.inject(EmployeesFacade);
    store = TestBed.inject(MockStore);
  });

  it('exposes employees, loading, and error streams sourced from the store', async () => {
    expect(await firstValueFrom(facade.employees$)).toEqual(employeesState.employees);
    expect(await firstValueFrom(facade.loading$)).toBe(employeesState.loading);
    expect(await firstValueFrom(facade.error$)).toBe(employeesState.error);
  });

  it('dispatches getEmployees when getEmployees is invoked', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.getEmployees();

    expect(dispatchSpy).toHaveBeenCalledWith(EmployeesActions.getEmployees());
  });
});
