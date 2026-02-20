import { employeesQuery } from './employees.selectors';
import { EmployeesState } from './employees.reducer';

describe('Employees Selectors', () => {
  const createState = (partial: Partial<EmployeesState>): EmployeesState => ({
    employees: [],
    loading: false,
    error: null,
    ...partial,
  });

  it('returns the employees collection', () => {
    const state = createState({ employees: [{ id: '1', userId: null, name: 'Ada Lovelace', shoeSize: '7' }] });
    expect(employeesQuery.getEmployees.projector(state)).toEqual(state.employees);
  });

  it('returns the loading flag', () => {
    const state = createState({ loading: true });
    expect(employeesQuery.getLoading.projector(state)).toBe(true);
  });

  it('returns the error value', () => {
    const error = new Error('failed');
    const state = createState({ error });
    expect(employeesQuery.getError.projector(state)).toBe(error);
  });
});
