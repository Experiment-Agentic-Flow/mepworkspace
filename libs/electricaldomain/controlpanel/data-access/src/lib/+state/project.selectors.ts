import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PROJECT_FEATURE_KEY, ProjectState} from './project.reducer';
import { ComponentCalculationDictionary, Connection, NetworkCalculation, ViewComponent} from '../models/project.models';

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

export const fetchedComponentCalculations= createSelector(getProjectState, (state: ProjectState) => {
    let results = new ComponentCalculationDictionary();

    if (state.projectCalculation != undefined){
        Object.entries(state.projectCalculation?.NetworkCalculations!).forEach(([key, value]) => {
            Object.entries((value as NetworkCalculation).ComponentCalculations).forEach(([keyC,valC]) => {
                results[keyC] = valC;
            });
        });
    }
    
    return results;
});
export const isLoaded = createSelector(getProjectState, (state: ProjectState) => state.loaded);
export const isCalcsLoaded = createSelector(getProjectState, (state: ProjectState) => state.calcsLoaded);
export const isRefreshed = createSelector(getProjectState, (state: ProjectState) => state.refreshed);
export const createdProject = createSelector(getProjectState, (state: ProjectState) => state.createdProjectId);