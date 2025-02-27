import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LAYERS_FEATURE_KEY, LayersPartialState, LayersState } from './layers.reducer';

// Lookup the 'Layers' feature state managed by NgRx
const getLayersState = createFeatureSelector<LayersPartialState, LayersState>(LAYERS_FEATURE_KEY);

const getCurrentForestId = createSelector(getLayersState, (state: LayersState) => state.customerLayerForestId);

const getCurrentTreeId = createSelector(getLayersState, (state: LayersState) => state.estimateTreeId);

const getCurrentTree = createSelector(getLayersState, (state: LayersState) => state.currentTree);

const getAllSortedLayers = createSelector(getLayersState, (state: LayersState) => {
  const layers = [...state.layers];
  layers.sort((a, b) => ((a && a.nodeName) || 'Z').localeCompare((b && b.nodeName) || 'Z'));
  return layers;
});

const getActiveLayers = createSelector(getAllSortedLayers, (sortedLayers: LayerNode[]) =>
  sortedLayers.filter((layer) => !layer.deleted)
);

const isCreateOrEditLayerPopupVisible = createSelector(
  getLayersState,
  (state: LayersState) => state.isCreateOrEditLayerPopupVisible
);

const isManageLayersVisible = createSelector(getLayersState, (state: LayersState) => state.manageLayersVisible);

const isLayerSaveInProgress = createSelector(getLayersState, (state: LayersState) => state.isLayerSaveInProgress);

const getSelectedLayerId = createSelector(getLayersState, (state: LayersState) => state.selectedLayerId);

const IsDisableDeleteOrEdit = createSelector(
  getSelectedLayerId,
  (layerId) => layerId === null || layerId === 'default'
);

const isBusy = createSelector(
  getLayersState,
  (state: LayersState) => state.isLayerDeleteInProgress || state.isLayerSaveInProgress
);

const getActiveLayer = createSelector(getLayersState, (state) => {
  return state.layers.find((x) => x.id === state.activeLayerId) || state.layers.find((x) => x.id === 'default') || null;
});

const getActiveLayerId = createSelector(getActiveLayer, (layer) => layer?.id);

const getLayerTemplates = createSelector(getLayersState, (state) => state.layerTemplates);

const getIsSaveTemplateDialogOpen = createSelector(getLayersState, (state) => state.isSaveTemplateDialogOpen);

const getIsLayerTemplateSaveInProgress = createSelector(getLayersState, (state) => state.isLayerTemplateSaveInProgress);

const getLayerTemplatesForestId = createSelector(getLayersState, (state) => state.customerLayerTemplateForestId);

const isImportLayerTemplatePopupVisible = createSelector(
  getLayersState,
  (state: LayersState) => state.isImportLayerTemplatePopupVisible
);

export const layersQuery = {
  getLayersState,
  getCurrentForestId,
  getCurrentTreeId,
  getCurrentTree,
  getAllSortedLayers,
  getActiveLayers,
  isCreateOrEditLayerPopupVisible,
  isManageLayersVisible,
  isLayerSaveInProgress,
  getSelectedLayerId,
  IsDisableDeleteOrEdit,
  isBusy,
  getActiveLayer,
  getActiveLayerId,
  getLayerTemplates,
  getIsSaveTemplateDialogOpen,
  getIsLayerTemplateSaveInProgress,
  getLayerTemplatesForestId,
  isImportLayerTemplatePopupVisible,
};
