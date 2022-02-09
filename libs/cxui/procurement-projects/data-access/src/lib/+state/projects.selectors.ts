import { createFeatureSelector } from '@ngrx/store';
import { CxuiProjectsState, PROJECTS_FEATURE_KEY } from './projects.reducer';

// Lookup the 'Projects' feature state managed by NgRx
export const getProjectsState = createFeatureSelector<CxuiProjectsState>(PROJECTS_FEATURE_KEY);

