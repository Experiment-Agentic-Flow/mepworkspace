import * as EmployeesActions from './employees.actions';
import { employeesReducer, EmployeesState, initialState } from './employees.reducer';

const createEmployee = (id: string) => ({
  id,
  userId: null,
  name: `Employee ${id}`,
  shoeSize: '9',
});

describe('EmployeesReducer', () => {
  it('sets loading true and clears error on getEmployees', () => {
    const previous: EmployeesState = {
      employees: [createEmployee('1')],
      loading: false,
      error: new Error('boom'),
    };

    const state = employeesReducer(previous, EmployeesActions.getEmployees());

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
    expect(state.employees).toBe(previous.employees);
  });

  it('stores employees and clears loading/error on getEmployeesSuccess', () => {
    const employees = [createEmployee('2')];

    const state = employeesReducer(
      { ...initialState, loading: true, error: 'previous error' },
      EmployeesActions.getEmployeesSuccess({ employees })
    );

    expect(state).toEqual({ employees, loading: false, error: null });
  });

  it('stores error and turns off loading on getEmployeesFailure', () => {
    const error = new Error('network');

    const state = employeesReducer(
      { ...initialState, loading: true },
      EmployeesActions.getEmployeesFailure({ error })
    );

    expect(state.loading).toBe(false);
    expect(state.error).toBe(error);
    expect(state.employees).toEqual(initialState.employees);
  });

  it('returns default state for unknown action', () => {
    const state = employeesReducer(undefined, { type: 'UNKNOWN' } as any);

    expect(state).toEqual(initialState);
  });
});
