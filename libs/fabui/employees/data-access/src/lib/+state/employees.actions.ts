import { createAction, props } from '@ngrx/store';
import { Employee } from './employees.models';

export const getEmployees = createAction('[CorsaEmployees] Get Employees');
export const getEmployeesSuccess = createAction(
  '[CorsaEmployees] Get Employees Success',
  props<{ employees: Employee[] }>()
);
export const getEmployeesFailure = createAction('[CorsaEmployees] Get Employees Failure', props<{ error: any }>());
