import {
  DEFAULT_LAYER_ID,
  DEFAULT_LAYER_NAME,
  Layer,
  LayerNode,
  LayerTemplate,
  LayerTreeResponse,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as LayersActions from './layers.actions';

export const LAYERS_FEATURE_KEY = 'layers';

export interface LayersState {
  customerLayerForestId?: string;
  estimateTreeId?: string;

  currentTree: LayerTreeResponse;
  layers: Layer[];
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

const defaultLayer: Layer = {
  id: DEFAULT_LAYER_ID,
  name: DEFAULT_LAYER_NAME,
  estimateId: null,
  styleId: null,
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
  on(LayersActions.loadLayerNodes, (state, action) => ({
    ...state,
    nodesLoaded: false,
  })),
  on(LayersActions.loadLayerNodesSuccess, (state, action) => {
    const defaultLayerNameLower = defaultLayer.name.toLocaleLowerCase();
    const hasDefaultLayer = action.layers.some((layer) => layer?.name?.toLocaleLowerCase() === defaultLayerNameLower);
    const allLayers = hasDefaultLayer ? [...action.layers] : [defaultLayer, ...action.layers];

    return {
      ...state,
      layers: allLayers,
      nodesLoaded: true,
    };
  }),
  on(LayersActions.loadLayerNodesFailure, (state, action) => ({
    ...state,
    layers: [],
    nodesLoaded: true,
  })),
  on(LayersActions.importLayersFromLayerTemplateSuccess, (state, action) => {
    const importedLayerIds = new Set(action.importedLayers.map((layer) => layer.id));
    const existingLayers = state.layers.filter((layer) => !importedLayerIds.has(layer.id));

    return {
      ...state,
      layers: [...action.importedLayers, ...existingLayers],
    };
  }),
  on(LayersActions.createLayer, (state, action) => ({
    ...state,
    isLayerSaveInProgress: true,
  })),
  on(LayersActions.createLayerSuccess, (state, action) => ({
    ...state,
    layers: [action.layer, ...state.layers],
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
  on(LayersActions.deleteLayerSuccess, (state, action) => ({
    ...state,
    layers: state.layers.filter((layer) => layer.id !== action.layerId),
    selectedLayerId: null,
    isLayerDeleteInProgress: false,
  })),
  on(LayersActions.deleteLayerFailure, (state, action) => ({
    ...state,
    isLayerDeleteInProgress: false,
  })),
  on(LayersActions.patchLayer, (state, action) => ({
    ...state,
    isLayerSaveInProgress: true,
  })),
  on(LayersActions.patchLayerSuccess, (state, action) => {
    const targetLayerIndex = state.layers.findIndex((x) => x.id === action.layer.id);
    const updatedLayers = [...state.layers];
    updatedLayers[targetLayerIndex] = action.layer;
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
    const updatedLayers = [...state.layers];
    updatedLayers[targetLayerIndex] = { ...state.layers[targetLayerIndex], styleId: action.styleId };
    return {
      ...state,
      layers: updatedLayers,
    };
  }),
  on(LayersActions.patchLayerFailure, (state, action) => ({
    ...state,
    isLayerSaveInProgress: false,
  })),
  on(LayersActions.setActiveLayer, (state, action) => {
    const activeLayerName = state.layers.find((x) => x.id === action.layerId)?.name;
    if (!activeLayerName || state.activeLayerName === activeLayerName) {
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
