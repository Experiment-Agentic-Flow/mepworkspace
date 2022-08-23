import { createFeatureSelector } from '@ngrx/store';
import { GRAPHICAL_TAKEOFF_FEATURE_KEY, State } from './graphical-takeoff.reducer';

// Lookup the 'GraphicalTakeoff' feature state managed by NgRx
export const getGraphicalTakeoffState = createFeatureSelector<State>(GRAPHICAL_TAKEOFF_FEATURE_KEY);
