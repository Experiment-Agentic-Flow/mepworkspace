import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PROJECT_FEATURE_KEY, ProjectState} from './project.reducer';
import { ComponentCalculationDictionary, Connection, NetworkCalculation, ViewComponent} from '../models/project.models';

// Lookup the 'Supply' feature state managed by NgRx
export const selectProjectState = createFeatureSelector<ProjectState>(PROJECT_FEATURE_KEY);

export const fetchedProjectId = createSelector(selectProjectState, (state: ProjectState) => state.projectId);
export const fetchedProject = createSelector(selectProjectState, (state: ProjectState) => state.project);
export const fetchedMyProjects = createSelector(selectProjectState, (state: ProjectState) => state.myProjectIds);

export const fetchedNetworkCalculations = createSelector(selectProjectState, (state: ProjectState) => state.projectCalculation?.NetworkCalculations);
export const isLoaded = createSelector(selectProjectState, (state: ProjectState) => state.loaded);
export const isCalcsLoaded = createSelector(selectProjectState, (state: ProjectState) => state.calcsLoaded);
export const isRefreshed = createSelector(selectProjectState, (state: ProjectState) => state.refreshed);
export const createdProject = createSelector(selectProjectState, (state: ProjectState) => state.createdProjectId);

export const selectErrorMessage = createSelector(
    selectProjectState,
    ({ error }) => error
  );
  