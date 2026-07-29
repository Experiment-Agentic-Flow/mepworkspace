import { DEFAULT_LAYER_ID, Layer } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LAYERS_FEATURE_KEY, LayersPartialState, LayersState } from './layers.reducer';

// Lookup the 'Layers' feature state managed by NgRx
const getLayersState = createFeatureSelector<LayersPartialState, LayersState>(LAYERS_FEATURE_KEY);

const getCurrentForestId = createSelector(getLayersState, (state: LayersState) => state.customerLayerForestId);

const getCurrentTreeId = createSelector(getLayersState, (state: LayersState) => state.estimateTreeId);

const getCurrentTree = createSelector(getLayersState, (state: LayersState) => state.currentTree);

const getLayers = createSelector(getLayersState, (state: LayersState) => state.layers);

const getAllSortedLayers = createSelector(getLayers, (rawLayers) => {
  const layers = [...rawLayers];
  layers.sort((a, b) => ((a && a.name) || 'Z').localeCompare((b && b.name) || 'Z'));
  return layers;
});

const getActiveLayers = createSelector(getAllSortedLayers, (sortedLayers: Layer[]) => sortedLayers);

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

const getActiveLayerName = createSelector(getLayersState, (state: LayersState) => state.activeLayerName);

const getActiveLayer = createSelector(getActiveLayers, getActiveLayerName, (activeLayers, activeLayerName) => {
  return (
    activeLayers.find((x) => x.name === activeLayerName) || activeLayers.find((x) => x.id === DEFAULT_LAYER_ID) || null
  );
});

const getActiveLayerId = createSelector(getActiveLayer, (layer) => {
  return layer?.id;
});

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
  getActiveLayerName,
  getLayerTemplates,
  getIsSaveTemplateDialogOpen,
  getIsLayerTemplateSaveInProgress,
  getLayerTemplatesForestId,
  isImportLayerTemplatePopupVisible,
};
