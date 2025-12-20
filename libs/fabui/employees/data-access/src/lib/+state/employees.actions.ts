import { createAction, props } from '@ngrx/store';
import { Employee } from './employees.models';

export const getEmployees = createAction('[Employees] Get Employees');
export const getEmployeesSuccess = createAction('[Employees] Get Employees Success', props<{ employees: Employee[] }>());
export const getEmployeesFailure = createAction('[Employees] Get Employees Failure', props<{ error: any }>());