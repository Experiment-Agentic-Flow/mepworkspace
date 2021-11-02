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
  createLayerPopupVisible: boolean;
  manageLayersVisible: boolean;
  isLayerSaveInProgress: boolean;
}

export interface LayersPartialState {
  readonly [LAYERS_FEATURE_KEY]: LayersState;
}

export const initialState: LayersState = {
  currentTree: null,
  layers: [],
  treeLoaded: false,
  nodesLoaded: false,
  createLayerPopupVisible: false,
  manageLayersVisible: false,
  isLayerSaveInProgress: false,
};

const defaultLayerNode: LayerNode = {
  id: 'default',
  nodeName: 'Default',
  metadata: { styleReferenceId: null },
  treeId: null,
  forestId: null,
  deleted: false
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
    currentTree: null,
    layers: [],
    isLayerSaveInProgress: false,
    createLayerPopupVisible: false,
    manageLayersVisible: false
  })),
  on(LayersActions.checkAndCreateLayersTreeSuccess, (state, action) => ({
    ...state,
    treeLoaded: true,
    currentTree: action.treeDetail,
    createLayerPopupVisible: false
  })),
  on(LayersActions.createLayerTreeSuccess, (state, action) => ({
    ...state,
    treeLoaded: true,
    currentTree: action.treeDetail,
    createLayerPopupVisible: false
  })),
  on(LayersActions.loadLayerNodes, (state, action) => ({
    ...state,
    nodesLoaded: false
  })),
  on(LayersActions.loadLayerNodesSuccess, (state, action) => {
    const allLayerNodes = [defaultLayerNode, ...action.layerNodes]
    return {
      ...state,
      layers: allLayerNodes,
      nodesLoaded: true
    }
  }),
  on(LayersActions.loadLayerNodesFailure, (state, action) => ({
    ...state,
    layers: [],
    nodesLoaded: true
  })),
  on(LayersActions.addLayerNode, (state, action) => ({
    ...state,
    isLayerSaveInProgress: true,
  })),
  on(LayersActions.addLayerNodeSuccess, (state, action) => ({
    ...state,
    layers: [action.node, ...state.layers],
    isLayerSaveInProgress: false,
    createLayerPopupVisible: false
  })),
  on(LayersActions.toggleCreateLayerDialog, (state, action) => ({
    ...state,
    createLayerPopupVisible: action.state
  })),
  on(LayersActions.toggleManageLayerSlider, (state, action) => ({
    ...state,
    manageLayersVisible: action.state
  }))
);

export function reducer(state: LayersState | undefined, action: Action) {
  return layersReducer(state, action);
}
