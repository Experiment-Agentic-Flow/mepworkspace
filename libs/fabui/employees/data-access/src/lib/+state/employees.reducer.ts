import { createReducer, on } from '@ngrx/store';
import { Employee } from './employees.models';
import * as EmployeesActions from './employees.actions';

export const EMPLOYEES_FEATURE_KEY = 'employeesDataAccess';

export interface EmployeesState {
  employees: Employee[];
  loading: boolean;
  error: any;
}

export const initialState: EmployeesState = {
  employees: [],
  loading: false,
  error: null,
};

export const employeesReducer = createReducer(
  initialState,
  on(EmployeesActions.getEmployees, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(EmployeesActions.getEmployeesSuccess, (state, { employees }) => ({
    ...state,
    employees,
    loading: false,
    error: null,
  })),
  on(EmployeesActions.getEmployeesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  }))
);
