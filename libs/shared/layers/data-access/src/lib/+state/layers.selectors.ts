import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LAYERS_FEATURE_KEY, LayersState, LayersPartialState } from './layers.reducer';

// Lookup the 'Layers' feature state managed by NgRx
const getLayersState = createFeatureSelector<LayersPartialState, LayersState>(LAYERS_FEATURE_KEY);

const getCurrentForestId = createSelector(getLayersState, (state: LayersState) => state.customerForestId);

const getCurrentTreeId = createSelector(getLayersState, (state: LayersState) => state.estimateTreeId);

const getCurrentTree = createSelector(getLayersState, (state: LayersState) => state.currentTree);

const getLayers = createSelector(getLayersState, (state: LayersState) => state.layers);

export const layersQuery = {
    getLayersState,
    getCurrentForestId,
    getCurrentTreeId,
    getCurrentTree,
    getLayers   
}