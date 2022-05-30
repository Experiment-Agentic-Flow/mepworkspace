import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as AssembliesActions from './assemblies.actions';

export const ASSEMBLIES_FEATURE_KEY = 'assemblies';

export interface AssembliesState {
    isAssetManagerLoaded: boolean;
}

export const initialState: AssembliesState = {
    isAssetManagerLoaded: false,
};

const assembliesReducer = createReducer(
    initialState,
    on(AssembliesActions.setAssetManager, (state) => ({ ...state, isAssetManagerLoaded: false })),
    on(AssembliesActions.setAssetManagerSuccess, (state, { isConfigured }) => ({ ...state, isAssetManagerLoaded: isConfigured })),
);

export function reducer(state: AssembliesState | undefined, action: Action) {
    return assembliesReducer(state, action);
}