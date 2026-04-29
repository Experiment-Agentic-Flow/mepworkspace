import { createFeatureSelector, createSelector } from '@ngrx/store';
import { EmployeesState, EMPLOYEES_FEATURE_KEY } from './employees.reducer';

const getEmployeesState = createFeatureSelector<EmployeesState>(EMPLOYEES_FEATURE_KEY);
const getEmployees = createSelector(getEmployeesState, (state) => state.employees);
const getLoading = createSelector(getEmployeesState, (state) => state.loading);
const getError = createSelector(getEmployeesState, (state) => state.error);
export const employeesQuery = {
  getEmployees,
  getLoading,
  getError,
};
