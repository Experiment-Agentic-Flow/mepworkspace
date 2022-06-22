import { createReducer, on, Action } from '@ngrx/store';

import * as AssembliesActions from './assemblies.actions';

export const ASSEMBLIES_FEATURE_KEY = 'assemblies';

export interface AssembliesState {}

export const initialState: AssembliesState = {};

const assembliesReducer = createReducer(
    initialState,
);

export function reducer(state: AssembliesState | undefined, action: Action) {
    return assembliesReducer(state, action);
}