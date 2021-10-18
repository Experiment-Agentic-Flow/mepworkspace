import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LAYERS_FEATURE_KEY, LayersState, LayersPartialState } from './layers.reducer';

// Lookup the 'Layers' feature state managed by NgRx
export const getLayersState = createFeatureSelector<LayersPartialState, LayersState>(LAYERS_FEATURE_KEY);

export const getCurrentForestId = createSelector(getLayersState, (state: LayersState) => state.customerForestId);

export const getCurrentTreeId = createSelector(getLayersState, (state: LayersState) => state.estimateTreeId);

export const getCurrentTree = createSelector(getLayersState, (state: LayersState) => state.currentTree);

export const getLayers = createSelector(getLayersState, (state: LayersState) => state.layers);