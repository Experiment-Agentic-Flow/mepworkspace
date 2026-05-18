import {
  DEFAULT_LAYER_ID,
  DEFAULT_LAYER_NAME,
  LayerNode,
  LayerTemplate,
  LayerTreeResponse,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { Action, createReducer, on } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import * as LayersActions from './layers.actions';

export const LAYERS_FEATURE_KEY = 'layers';

export interface LayersState {
  customerLayerForestId?: string;
  estimateTreeId?: string;

  currentTree: LayerTreeResponse;
  layers: LayerNode[];
  treeLoaded: boolean;
  nodesLoaded: boolean;
  isCreateOrEditLayerPopupVisible: boolean;
  manageLayersVisible: boolean;
  isLayerSaveInProgress: boolean;
  isLayerDeleteInProgress: boolean;
  selectedLayerId: string;
  /**
   * The last set layer name (persisted in user settings).
   * Selector will fallback to default if a layer with this name is not loaded.
   */
  activeLayerName: string;
  customerLayerTemplateForestId: string;
  layerTemplates: LayerTemplate[];
  isSaveTemplateDialogOpen: boolean;
  isImportLayerTemplatePopupVisible: boolean;
  isLayerTemplateSaveInProgress: boolean;
}

export interface LayersPartialState {
  readonly [LAYERS_FEATURE_KEY]: LayersState;
}

export const initialState: LayersState = {
  currentTree: null,
  layers: [],
  treeLoaded: false,
  nodesLoaded: false,
  isCreateOrEditLayerPopupVisible: false,
  manageLayersVisible: false,
  isLayerSaveInProgress: false,
  isLayerDeleteInProgress: false,
  selectedLayerId: null,
  activeLayerName: DEFAULT_LAYER_NAME,
  customerLayerTemplateForestId: null,
  layerTemplates: [],
  isSaveTemplateDialogOpen: false,
  isImportLayerTemplatePopupVisible: false,
  isLayerTemplateSaveInProgress: false,
};

const defaultLayerNode: LayerNode = {
  id: DEFAULT_LAYER_ID,
  nodeName: DEFAULT_LAYER_NAME,
  metadata: { styleReferenceId: null },
  treeId: null,
  forestId: null,
  deleted: false,
};

const layersReducer = createReducer(
  initialState,
  on(LayersActions.layersEffectsInit, (state) => ({
    ...state,
    isCreateOrEditLayerPopupVisible: false,
    manageLayersVisible: false,
    isLayerSaveInProgress: false,
    isLayerDeleteInProgress: false,
    isSaveTemplateDialogOpen: false,
    isImportLayerTemplatePopupVisible: false,
  })),
  on(LayersActions.initializeLayersForestSuccess, (state, action) => ({
    ...state,
    customerLayerForestId: action.forestId,
  })),
  on(LayersActions.initializeLayersForestFailure, (state, action) => ({
    ...state,
    customerLayerForestId: null,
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
    isCreateOrEditLayerPopupVisible: false,
    manageLayersVisible: false,
    selectedLayerId: null,
  })),
  on(LayersActions.checkAndCreateLayersTreeSuccess, (state, action) => ({
    ...state,
    treeLoaded: true,
    currentTree: action.treeDetail,
    isCreateOrEditLayerPopupVisible: false,
  })),
  on(LayersActions.createLayerTreeSuccess, (state, action) => ({
    ...state,
    treeLoaded: true,
    currentTree: action.treeDetail,
    isCreateOrEditLayerPopupVisible: false,
  })),
  on(LayersActions.loadLayerNodes, (state, action) => ({
    ...state,
    nodesLoaded: false,
  })),
  on(LayersActions.loadLayerNodesSuccess, (state, action) => {
    const defaultLayerNodeLowercaseName = defaultLayerNode.nodeName.toLocaleLowerCase();
    const defaultLayerNodeIndex = action.layerNodes.findIndex(
      (layer) => layer?.nodeName?.toLocaleLowerCase() === defaultLayerNodeLowercaseName
    );
    const allLayerNodes =
      defaultLayerNodeIndex === -1 ? [defaultLayerNode, ...action.layerNodes] : [...action.layerNodes];

    return {
      ...state,
      layers: allLayerNodes,
      nodesLoaded: true,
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
    isCreateOrEditLayerPopupVisible: false,
  })),
  on(LayersActions.toggleCreateLayerDialog, (state, action) => ({
    ...state,
    isCreateOrEditLayerPopupVisible: action.state,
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
  on(LayersActions.setActiveLayerName, (state, action) => ({
    ...state,
    activeLayerName: action.layerName,
  })),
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
      isCreateOrEditLayerPopupVisible: false,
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
    const activeLayerName = state.layers.find((x) => x.id === action.layerId)?.nodeName;
    if (!activeLayerName) {
      return state;
    }

    return {
      ...state,
      activeLayerName,
    };
  }),
  on(LayersActions.initializeLayerTemplatesForestSuccess, (state, action) => ({
    ...state,
    customerLayerTemplateForestId: action.forestId,
  })),
  on(LayersActions.loadLayerTemplatesSuccess, (state, action) => ({
    ...state,
    layerTemplates: action.layerTemplates,
  })),
  on(LayersActions.toggleSaveLayerTemplateDialog, (state) => ({
    ...state,
    isSaveTemplateDialogOpen: !state.isSaveTemplateDialogOpen,
  })),
  on(LayersActions.toggleImportLayerTemplateDialog, (state) => ({
    ...state,
    isImportLayerTemplatePopupVisible: !state.isImportLayerTemplatePopupVisible,
  })),
  on(LayersActions.createLayerTemplate, (state) => ({
    ...state,
    isLayerTemplateSaveInProgress: true,
  })),
  on(LayersActions.createLayerTemplateSuccess, (state, action) => ({
    ...state,
    layerTemplates: [...state.layerTemplates, action.layerTemplate],
    isLayerTemplateSaveInProgress: false,
  })),
  on(LayersActions.updateLayerTemplateSuccess, (state, action) => {
    const layerTemplateIndex = state.layerTemplates.findIndex((x) => x.id === action.layerTemplate.id);
    const updatedLayerTemplates = [...state.layerTemplates];
    updatedLayerTemplates[layerTemplateIndex] = action.layerTemplate;

    return {
      ...state,
      layerTemplates: updatedLayerTemplates,
    };
  }),
  on(LayersActions.loadLayerTemplateLayerNodesSuccess, (state, action) => {
    const updatedLayerTemplates = updateLayerNodesOnLayerTemplate(
      state.layerTemplates,
      action.layerTemplateId,
      action.layerNodes
    );

    return { ...state, layerTemplates: updatedLayerTemplates };
  }),
  on(LayersActions.changeLayerTemplateLayerNodesSuccess, (state, action) => {
    const updatedLayerTemplates = updateLayerNodesOnLayerTemplate(
      state.layerTemplates,
      action.layerTemplateId,
      action.layerNodes
    );

    return { ...state, layerTemplates: updatedLayerTemplates };
  }),
  on(LayersActions.deleteLayerTemplateSuccess, (state, action) => {
    const layerTemplates = state.layerTemplates.filter(
      (layerTemplate) => layerTemplate.id !== action.deletedLayerTemplateId
    );

    return {
      ...state,
      layerTemplates,
    };
  })
);

export function reducer(state: LayersState | undefined, action: Action) {
  return layersReducer(state, action);
}

function updateLayerNodesOnLayerTemplate(
  layerTemplates: LayerTemplate[],
  layerTemplateId: string,
  layerNodes: LayerNode[]
): LayerTemplate[] {
  const layerTemplateIndex = layerTemplates.findIndex((x) => x.id === layerTemplateId);
  const layerTemplateToUpdate = { ...layerTemplates[layerTemplateIndex] };
  layerTemplateToUpdate.layers = [...layerNodes.filter((node) => !node.deleted)].sort((a, b) =>
    a.nodeName.localeCompare(b.nodeName, undefined, {
      numeric: true,
      sensitivity: 'base',
    })
  );
  const updatedLayerTemplates = [...layerTemplates];
  updatedLayerTemplates[layerTemplateIndex] = layerTemplateToUpdate;

  return updatedLayerTemplates;
}
