import { createAction, props } from '@ngrx/store';
import { Employee } from './employees.models';

export const getEmployees = createAction('[FabEmployees] Get Employees');
export const getEmployeesSuccess = createAction(
  '[FabEmployees] Get Employees Success',
  props<{ employees: Employee[] }>()
);
export const getEmployeesFailure = createAction('[FabEmployees] Get Employees Failure', props<{ error: any }>());
