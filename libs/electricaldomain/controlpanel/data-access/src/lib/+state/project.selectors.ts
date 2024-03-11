import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PROJECT_FEATURE_KEY, ProjectState} from './project.reducer';
import { Connection, ViewComponent} from '../models/project.models';

// Lookup the 'Supply' feature state managed by NgRx
export const getProjectState = createFeatureSelector<ProjectState>(PROJECT_FEATURE_KEY);

export const fetchedProjectId = createSelector(getProjectState, (state: ProjectState) => state.projectId);
export const fetchedProject = createSelector(getProjectState, (state: ProjectState) => state.project);
export const fetchedComponents= createSelector(getProjectState, (state: ProjectState) => {
    let results : ViewComponent[] = [];

    if (state.project != undefined){
        Object.entries(state.project.Components).forEach(([key, value]) => results.push(value as ViewComponent));
    }
    
    return results;
});
export const isLoaded = createSelector(getProjectState, (state: ProjectState) => state.loaded);
export const isRefreshed = createSelector(getProjectState, (state: ProjectState) => state.refreshed);
export const createdProject = createSelector(getProjectState, (state: ProjectState) => state.createdProjectId);