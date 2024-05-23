import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PROJECT_FEATURE_KEY, ProjectState} from './project.reducer';
import { ComponentCalculationDictionary, Connection, NetworkCalculation, ViewComponent} from '../models/project.models';

// Lookup the 'Supply' feature state managed by NgRx
export const getProjectState = createFeatureSelector<ProjectState>(PROJECT_FEATURE_KEY);

export const fetchedProjectId = createSelector(getProjectState, (state: ProjectState) => state.projectId);
export const fetchedProject = createSelector(getProjectState, (state: ProjectState) => state.project);
export const fetchedMyProjects = createSelector(getProjectState, (state: ProjectState) => state.myProjectIds);

export const fetchedNetworkCalculations = createSelector(getProjectState, (state: ProjectState) => state.projectCalculation?.NetworkCalculations);
export const isLoaded = createSelector(getProjectState, (state: ProjectState) => state.loaded);
export const isCalcsLoaded = createSelector(getProjectState, (state: ProjectState) => state.calcsLoaded);
export const isRefreshed = createSelector(getProjectState, (state: ProjectState) => state.refreshed);
export const createdProject = createSelector(getProjectState, (state: ProjectState) => state.createdProjectId);