import { createReducer, on, Action } from '@ngrx/store';
import * as LayersActions from './layers.actions';
import { LayerTreeResponse } from '../models/layerTreeResponse';
import { LayerNode } from '../models/layerNode';
import cloneDeep from 'lodash/cloneDeep';

export const LAYERS_FEATURE_KEY = 'layers';

export interface LayersState {
  customerForestId?: string;
  estimateTreeId?: string;

  currentTree: LayerTreeResponse;
  layers: LayerNode[];
  treeLoaded: boolean;
  nodesLoaded: boolean;
  createLayerPopupVisible: boolean;
  manageLayersVisible: boolean;
  isLayerSaveInProgress: boolean;
  isLayerDeleteInProgress: boolean;
  selectedLayerId: string;
  activeLayerId: string;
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
  isLayerDeleteInProgress: false,
  selectedLayerId: null,
  activeLayerId: 'default',
};

const defaultLayerNode: LayerNode = {
  id: 'default',
  nodeName: 'Default',
  metadata: { styleReferenceId: null },
  treeId: null,
  forestId: null,
  deleted: false,
};

const layersReducer = createReducer(
  initialState,
  on(LayersActions.initializeLayersForestSuccess, (state, action) => ({
    ...state,
    customerForestId: action.forestId,
  })),
  on(LayersActions.initializeLayersForestFailure, (state, action) => ({
    ...state,
    customerForestId: null,
  })),
  on(LayersActions.initializeEstimateTreeSuccess, (state, action) => ({
    ...state,
    estimateTreeId: action.treeId,
  })),
  on(LayersActions.initializeEstimateTreeFailure, (state, action) => ({
    ...state,
    estimateTreeId: null,
  })),
  on(LayersActions.checkAndCreateLayersTree, (state, action) => ({
    ...state,
    treeLoaded: false,
    currentTree: null,
    layers: [],
    isLayerSaveInProgress: false,
    isLayerDeleteInProgress: false,
    createLayerPopupVisible: false,
    manageLayersVisible: false,
    selectedLayerId: null,
  })),
  on(LayersActions.checkAndCreateLayersTreeSuccess, (state, action) => ({
    ...state,
    treeLoaded: true,
    currentTree: action.treeDetail,
    createLayerPopupVisible: false,
  })),
  on(LayersActions.createLayerTreeSuccess, (state, action) => ({
    ...state,
    treeLoaded: true,
    currentTree: action.treeDetail,
    createLayerPopupVisible: false,
  })),
  on(LayersActions.loadLayerNodes, (state, action) => ({
    ...state,
    nodesLoaded: false,
  })),
  on(LayersActions.loadLayerNodesSuccess, (state, action) => {
    const allLayerNodes = composeAllLayerNodes(action.layerNodes, defaultLayerNode);

    return {
      ...state,
      activeLayerId:
        allLayerNodes.findIndex((x) => x.id === state.activeLayerId) === -1 ? allLayerNodes[0].id : state.activeLayerId,
      layers: allLayerNodes,
      nodesLoaded: true,
    };
  }),
  on(LayersActions.bulkUpdateLayerNodesStylesSuccess, (state, action) => {
    const allLayerNodes = composeAllLayerNodes(action.layerNodes, defaultLayerNode);

    return {
      ...state,
      layers: allLayerNodes,
    };
  }),
  on(LayersActions.loadLayerNodesFailure, (state, action) => ({
    ...state,
    layers: [],
    nodesLoaded: true,
  })),
  on(LayersActions.addLayerNode, (state, action) => ({
    ...state,
    isLayerSaveInProgress: true,
  })),
  on(LayersActions.addLayerNodeSuccess, (state, action) => ({
    ...state,
    layers: [action.node, ...state.layers],
    isLayerSaveInProgress: false,
    createLayerPopupVisible: false,
  })),
  on(LayersActions.toggleCreateLayerDialog, (state, action) => ({
    ...state,
    createLayerPopupVisible: action.state,
  })),
  on(LayersActions.toggleManageLayerSlider, (state, action) => ({
    ...state,
    manageLayersVisible: action.state,
  })),
  on(LayersActions.setSelectedLayer, (state, action) => ({
    ...state,
    selectedLayerId: action.layerId,
  })),
  on(LayersActions.clearSelectelayer, (state, action) => ({
    ...state,
    selectedLayerId: null,
  })),
  on(LayersActions.resetActiveLayer, (state) => {
    return {
      ...state,
      activeLayerId: 'default',
    };
  }),
  on(LayersActions.deleteLayer, (state, action) => ({
    ...state,
    isLayerDeleteInProgress: true,
  })),
  on(LayersActions.deleteLayerSuccess, (state, action) => {
    const targetLayerIndex = state.layers.findIndex((x) => x.id === action.node.id);
    const layer = state.layers[targetLayerIndex];
    const updatedLayer = {
      ...layer,
      deleted: true,
    };

    const updatedLayers = [...state.layers];
    updatedLayers[targetLayerIndex] = updatedLayer;

    return {
      ...state,
      layers: updatedLayers,
      activeLayerId: state.activeLayerId === action.node.id ? 'default' : state.activeLayerId,
      selectedLayerId: null,
      isLayerDeleteInProgress: false,
    };
  }),
  on(LayersActions.deleteLayerFailure, (state, action) => ({
    ...state,
    isLayerDeleteInProgress: false,
  })),

  on(LayersActions.editLayerNode, (state, action) => ({
    ...state,
    isLayerSaveInProgress: true,
  })),
  on(LayersActions.editLayerNodeSuccess, (state, action) => {
    const targetLayerIndex = state.layers.findIndex((x) => x.id === action.node.id);
    const layer = state.layers[targetLayerIndex];
    const updatedLayer = {
      ...layer,
      ...action.node,
    };
    const updatedLayers = [...state.layers];
    updatedLayers[targetLayerIndex] = updatedLayer;
    return {
      ...state,
      layers: updatedLayers,
      selectedLayerId: null,
      isLayerSaveInProgress: false,
      createLayerPopupVisible: false,
    };
  }),
  on(LayersActions.setLayerStyleSuccess, (state, action) => {
    const targetLayerIndex = state.layers.findIndex((x) => x.id === action.layerId);
    const layer = cloneDeep(state.layers[targetLayerIndex]) as LayerNode;
    layer.metadata = {
      ...layer.metadata,
      styleReferenceId: action.styleId,
    };
    const updatedLayers = [...state.layers];
    updatedLayers[targetLayerIndex] = layer;
    return {
      ...state,
      layers: updatedLayers,
    };
  }),
  on(LayersActions.editLayerNodeFailure, (state, action) => ({
    ...state,
    isLayerSaveInProgress: false,
  })),

  on(LayersActions.setActiveLayer, (state, action) => {
    return {
      ...state,
      activeLayerId: action.layerId,
    };
  })
);

function composeAllLayerNodes(layerNodes: LayerNode[], defaultLayerNode: LayerNode) {
  const lowerCaseNodeName = defaultLayerNode.nodeName.toLocaleLowerCase();
  const foundIndex = layerNodes.findIndex((layer) => layer.nodeName.toLocaleLowerCase() === lowerCaseNodeName);

  if (foundIndex === -1) {
    return [defaultLayerNode, ...layerNodes];
  }

  return [...layerNodes];
}

export function reducer(state: LayersState | undefined, action: Action) {
  return layersReducer(state, action);
}
