import { createFeatureSelector } from '@ngrx/store';
import { PROJECTS_FEATURE_KEY, SxmobileProjectsState } from './projects.reducer';

// Lookup the 'Projects' feature state managed by NgRx
export const getProjectsState = createFeatureSelector<SxmobileProjectsState>(PROJECTS_FEATURE_KEY);

export const projectsQuery = {};
