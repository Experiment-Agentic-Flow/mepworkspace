import * as EmployeesActions from './employees.actions';

const createEmployee = (id: string) => ({
  id,
  userId: null,
  name: `Employee ${id}`,
  shoeSize: '10',
});

describe('Employees Actions', () => {
  it('creates getEmployees action without payload', () => {
    expect(EmployeesActions.getEmployees()).toEqual({ type: '[Employees] Get Employees' });
  });

  it('creates getEmployeesSuccess action with employees payload', () => {
    const employees = [createEmployee('1')];
    expect(EmployeesActions.getEmployeesSuccess({ employees })).toEqual({
      type: '[Employees] Get Employees Success',
      employees,
    });
  });

  it('creates getEmployeesFailure action with error payload', () => {
    const error = new Error('boom');
    expect(EmployeesActions.getEmployeesFailure({ error })).toEqual({
      type: '[Employees] Get Employees Failure',
      error,
    });
  });
});
