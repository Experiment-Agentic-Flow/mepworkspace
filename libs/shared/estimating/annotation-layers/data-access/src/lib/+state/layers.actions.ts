import {
  Layer,
  LayerNode,
  LayerTemplate,
  LayerTemplateToCreate,
  LayerTemplateToUpdate,
  LayerToImport,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { createAction, props, union } from '@ngrx/store';
import { LayerNodeChange } from 'libs/shared/estimating/annotation-layers/model/src/lib/models/layerNodeChange';

export const layersEffectsInit = createAction('[Layers][Layer Templates] Init');

export const loadLayerNodes = createAction('[Layers] Load Layer Nodes');

export const loadLayerNodesSuccess = createAction('[Layers] Load Layer Nodes Success', props<{ layers: Layer[] }>());

export const loadLayerNodesFailure = createAction('[Layers] Load Layer Nodes Failure', props<{ error: any }>());

export const bulkUpdateLayerNodesStyles = createAction(
  '[Layers] Bulk Update Layer Nodes Styles',
  props<{
    /**
     *  Key: old style id, Value: new style id
     */
    stylesMap: Record<string, string>;
  }>()
);

export const bulkUpdateLayerNodesStylesSuccess = createAction(
  '[Layers] Bulk Update Layer Nodes Styles Success',
  props<{ layers: Layer[] }>()
);

export const bulkUpdateLayerNodesStylesFailure = createAction(
  '[Layers] Bulk Update Layer Nodes Styles Failure',
  props<{ error: any }>()
);

export const addLayerNode = createAction('[Layers] Add Layer Node', props<{ layerName: string; styleId: string }>());

export const addLayerNodeSuccess = createAction('[Layers] Add Layer Node Success', props<{ layer: Layer }>());

export const addLayerNodeFailure = createAction('[Layers] Add Layer Node Failure', props<{ error: any }>());

export const editLayerNode = createAction(
  '[Layers] Edit Layer Node',
  props<{ layerId: string; layerName: string; styleId: string }>()
);

export const editLayerNodeSuccess = createAction('[Layers] Edit Layer Node Success', props<{ layer: Layer }>());

export const editLayerNodeFailure = createAction('[Layers] Edit Layer Node Failure', props<{ error: any }>());

export const setLayerStyle = createAction(
  '[Layers] Set Layer Style',
  props<{ layerName: string; layerId: string; styleId: string }>()
);

export const setLayerStyleSuccess = createAction(
  '[Layers] Set Layer Style Success',
  props<{ layerId: string; styleId: string }>()
);

export const setLayerStyleFailure = createAction('[Layers] Set Layer Style Failure', props<{ error: any }>());

export const toggleCreateLayerDialog = createAction('[Layers] Toggle Create Layer Dialog', props<{ state: boolean }>());

export const toggleManageLayerSlider = createAction('[Layers] Toggle Manage Layer Slider', props<{ state: boolean }>());

export const setSelectedLayer = createAction('[Layers] Set Selected Layer', props<{ layerId: string }>());

export const clearSelectelayer = createAction('[Layers] Clear Selected Layer');

export const deleteLayer = createAction('[Layers] Delete Layer');

export const deleteLayerSuccess = createAction('[Layers] Delete Layer Success', props<{ layerId: string }>());

export const deleteLayerFailure = createAction('[Layers] Delete Layer Failure', props<{ error: any }>());

export const setActiveLayer = createAction('[Layers] Set Active Layer', props<{ layerId: string }>());

export const setActiveLayerName = createAction('[Layers] Set Active Layer Name', props<{ layerName: string }>());

//-------LAYER TEMPLATES------
export const initializeLayerTemplatesForest = createAction(
  '[LayerTemplates] Initialize Customer Layer Template Forest'
);

export const initializeLayerTemplatesForestSuccess = createAction(
  '[LayerTemplates] Initialize Customer Layer Template Forest Success',
  props<{ forestId: string }>()
);

export const loadLayerTemplates = createAction(
  '[LayerTemplates] Load layer templates for customer',
  props<{ forestId: string }>()
);

export const loadLayerTemplatesSuccess = createAction(
  '[LayerTemplates] Load layer templates for customer Success',
  props<{ layerTemplates: LayerTemplate[] }>()
);

export const loadLayerTemplatesFailure = createAction(
  '[LayerTemplates] Load layer templates for customer Failure',
  props<{ error: any }>()
);

export const createLayerTemplate = createAction(
  '[LayerTemplates] Create Layer Template for a customer',
  props<{
    layerTemplateToCreate: LayerTemplateToCreate;
  }>()
);
export const createLayerTemplateSuccess = createAction(
  '[LayerTemplates] Create layer template for a customer with Success',
  props<{ layerTemplate: LayerTemplate }>()
);
export const createLayerTemplateFailure = createAction(
  '[LayerTemplates] Create layer template for a customer Failure',
  props<{ error: any }>()
);

export const loadLayerTemplateLayerNodes = createAction(
  '[LayerTemplates] Load layer nodes for a layer template',
  props<{ layerTemplateId: string }>()
);
export const loadLayerTemplateLayerNodesSuccess = createAction(
  '[LayerTemplates] Load layer nodes for a layer template Success',
  props<{ layerTemplateId: string; layerNodes: LayerNode[] }>()
);
export const loadLayerTemplateLayerNodesFailure = createAction(
  '[LayerTemplates] Load layer nodes for a layer template Failure',
  props<{ error: any }>()
);

export const updateLayerTemplate = createAction(
  '[LayerTemplates] Update Layer Template for a customer',
  props<{
    layerTemplateToUpdate: LayerTemplateToUpdate;
  }>()
);
export const updateLayerTemplateSuccess = createAction(
  '[LayerTemplates] Update layer template for a customer with Success',
  props<{ layerTemplate: LayerTemplate }>()
);
export const updateLayerTemplateFailure = createAction(
  '[LayerTemplates] Update layer template for a customer Failure',
  props<{ error: any }>()
);

export const changeLayerTemplateLayerNodes = createAction(
  '[LayerTemplates] Change layer nodes for a layer template',
  props<{ layerTemplateId: string; templateLayerNodesChanges: LayerNodeChange[] }>()
);
export const changeLayerTemplateLayerNodesSuccess = createAction(
  '[LayerTemplates] Change layer nodes for a layer template Success',
  props<{ layerTemplateId: string; layerNodes: LayerNode[] }>()
);
export const changeLayerTemplateLayerNodesFailure = createAction(
  '[LayerTemplates] Change layer nodes for a layer template Failure',
  props<{ error: any }>()
);

export const deleteLayerTemplate = createAction(
  '[LayerTemplates] Delete Layer Template ',
  props<{
    layerTemplateId: string;
  }>()
);

export const deleteLayerTemplateSuccess = createAction(
  '[LayerTemplates] Delete Layer Template Success',
  props<{ deletedLayerTemplateId: string }>()
);

export const deleteLayerTemplateFailure = createAction(
  '[LayerTemplates] Delete Layer Template Failure',
  props<{ error: any }>()
);

export const importLayersFromLayerTemplate = createAction(
  '[Layers] Import Layers From Layer Template',
  props<{ layersToImport: LayerToImport[] }>()
);
export const importLayersFromLayerTemplateSuccess = createAction(
  '[Layers] Import Layers From Layer Template Success',
  props<{ importedLayers: Layer[] }>()
);

export const importLayersFromLayerTemplateFailure = createAction(
  '[Layers] Import Layers From Layer Template Failure',
  props<{ error: any }>()
);

export const toggleSaveLayerTemplateDialog = createAction('[LayerTemplates] Toggle create/edit layer template dialog');
export const toggleImportLayerTemplateDialog = createAction('[LayerTemplates] Toggle import layer template dialog');

const layersActions = union({
  layersEffectsInit,
  loadLayerNodes,
  loadLayerNodesSuccess,
  loadLayerNodesFailure,
  addLayerNode,
  addLayerNodeSuccess,
  addLayerNodeFailure,
  toggleCreateLayerDialog,
  toggleManageLayerSlider,
  setSelectedLayer,
  clearSelectelayer,
  deleteLayer,
  deleteLayerSuccess,
  deleteLayerFailure,
  setActiveLayer,
  bulkUpdateLayerNodesStyles,
  bulkUpdateLayerNodesStylesSuccess,
  bulkUpdateLayerNodesStylesFailure,
  initializeLayerTemplatesForest,
  initializeLayerTemplatesForestSuccess,
  loadLayerTemplates,
  loadLayerTemplatesSuccess,
  toggleSaveLayerTemplateDialog,
  createLayerTemplate,
  createLayerTemplateSuccess,
  createLayerTemplateFailure,
  loadLayerTemplateLayerNodes,
  loadLayerTemplateLayerNodesSuccess,
  loadLayerTemplateLayerNodesFailure,
  updateLayerTemplate,
  updateLayerTemplateSuccess,
  updateLayerTemplateFailure,
  changeLayerTemplateLayerNodes,
  changeLayerTemplateLayerNodesSuccess,
  changeLayerTemplateLayerNodesFailure,
});

export type layersActionsUnion = typeof layersActions;
