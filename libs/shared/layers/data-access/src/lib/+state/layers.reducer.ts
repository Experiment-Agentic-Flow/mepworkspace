import { createReducer, on, Action } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';

import * as LayersActions from './layers.actions';
import { LayerTreeResponse } from '../models/layerTreeResponse';
import { LayerNode } from '../models/layerNode';

export const LAYERS_FEATURE_KEY = 'layers';

export interface LayersState  {
  customerForestId?: string;
  estimateTreeId?: string;

  currentTree: LayerTreeResponse;
  layers: LayerNode[];
  treeLoaded: boolean;
  nodesLoaded: boolean;
}

export interface LayersPartialState {
  readonly [LAYERS_FEATURE_KEY]: LayersState;
}

export const initialState: LayersState = {
  currentTree: null,
  layers: [],
  treeLoaded: false,
  nodesLoaded: false,
};

const layersReducer = createReducer(
  initialState,
  on(LayersActions.initializeLayersForestSuccess, (state, action) => ({
    ...state,
    customerForestId: action.forestId
  })),
  on(LayersActions.initializeLayersForestFailure, (state, action) => ({
    ...state,
    customerForestId: null
  })),
  on(LayersActions.initializeEstimateTreeSuccess, (state, action) => ({
    ...state,
    estimateTreeId: action.treeId
  })),
  on(LayersActions.initializeEstimateTreeFailure, (state, action) => ({
    ...state,
    estimateTreeId: null
  })),
  on(LayersActions.checkAndCreateLayersTree, (state, action) => ({
    ...state,
    treeLoaded: false,
    currentTree: null
  })),
  on(LayersActions.checkAndCreateLayersTreeSuccess, (state, action) => ({
    ...state,
    treeLoaded: true,
    currentTree: action.treeDetail
  })),
  on(LayersActions.createLayerTreeSuccess, (state, action) => ({
    ...state,
    treeLoaded: true,
    currentTree: action.treeDetail
  })),
  on(LayersActions.loadLayerNodes, (state, action) => ({
    ...state,
    layers: [],
    nodesLoaded: false
  })),
  on(LayersActions.loadLayerNodesSuccess, (state, action) => ({
    ...state,
    layers: action.layerNodes,
    nodesLoaded: true
  })),
  on(LayersActions.loadLayerNodesFailure, (state, action) => ({
    ...state,
    layers: [],
    nodesLoaded: true
  }))
);

export function reducer(state: LayersState | undefined, action: Action) {
  return layersReducer(state, action);
}
