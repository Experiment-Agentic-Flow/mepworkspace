import { createAction, props } from '@ngrx/store';
import {
  ApplyActivatedProperties,
  QuantityTakeoffItem,
  RestoreTakeoffQuantity
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { Model3D } from '@hcworkspace/livecount/models/model';

export enum QuantityTakeoffManagerActionTypes {
  RowSelected = '[Quantity Takeoff Manager] Selected Row',
  ResetQuantityTakeoffIdsAndIsTakeoffItemDeleted = '[Quantity Takeoff Manager] Reset Quantity Takeoff Ids And Is Takeoff Item Deleted',
  LoadTakeoffManager = '[Quantity Takeoff Manager] Load Takeoff Manager',
  TakeoffManagerLoadedSuccess = '[Quantity Takeoff Manager] Takeoff Manager Loaded Success',
  ResetIsTakeoffManagerLoaded = '[Quantity Takeoff Manager] Reset Is Takeoff Manager Loaded',
  ItemDelete = '[Quantity Takeoff Manager] Delete Takeoff Item',
  ItemDeleteSuccess = '[Quantity Takeoff Manager] Delete Takeoff Item Success',
  ItemDeleteFailed = '[Quantity Takeoff Manager] Delete Takeoff Item Failed',
  SetCurrentGridState = '[Quantity Takeoff Manager] Set Current Grid State',
  SetGridEdited = '[Quantity Takeoff Manager] Set Grid Edited',
  Set3DObjectsToHighlight = '[Quantity Takeoff Manager] Set 3D Objects To Be Highlighted',
  Clear3DObjectsToHighlight = '[Quantity Takeoff Manager] Clear 3D Objects To Be Highlighted',
  RestoreQuantity = '[Quantity Takeoff] Quantity Reset',
  RestoreQuantitySuccess = '[Quantity Takeoff] Quantity Reset Success',
  SetDrawingSelected = '[Quantity Takeoff] Set Drawing Selection',
  ClearDrawingSelected = '[Quantity Takeoff] Clear Drawing Selection',
  ApplyActivatedProperties = '[Quantity Takeoff] Apply Activated Properties',
  Set3DView = '[Quantity Takeoff Manager] Set 3D View',
  LoadActiveProperties = '[Quantity Takeoff Manager] Load Active Properties',
  LoadActivePropertiesSuccess = '[Quantity Takeoff Manager] Load Active Properties Success',
  LoadActivePropertiesFailure = '[Quantity Takeoff Manager] Load Active Properties Failure',
  DownloadConnectModels = '[Quantity Takeoff Manager] Download Connect Models',
  DownloadConnectModelsSuccess = '[Quantity Takeoff Manager] Download Connect Models Success',
  DownloadConnectModelsFailure = '[Quantity Takeoff Manager] Download Connect Models Failure',
  ProcessConnectFilesData = '[Quantity Takeoff Manager] Process Connect Files Data',
  ProcessConnectFilesDataSuccess = '[Quantity Takeoff Manager] Process Connect File Data For An Estimate Success',
  ProcessConnectFilesDataFailure = '[Quantity Takeoff Manager] Process Connect File Data For An Estimate Failure',
}

export const rowSelected = createAction(
  QuantityTakeoffManagerActionTypes.RowSelected,
  props<{ value: QuantityTakeoffItem }>()
);
export const resetQuantityTakeoffIdsAndIsTakeoffItemDeleted = createAction(
  QuantityTakeoffManagerActionTypes.ResetQuantityTakeoffIdsAndIsTakeoffItemDeleted
);
export const loadTakeoffManager = createAction(
  QuantityTakeoffManagerActionTypes.LoadTakeoffManager
);
export const takeoffManagerLoadedSuccess = createAction(
  QuantityTakeoffManagerActionTypes.TakeoffManagerLoadedSuccess
);
export const resetIsTakeoffManagerLoaded = createAction(
  QuantityTakeoffManagerActionTypes.ResetIsTakeoffManagerLoaded
);
export const itemDelete = createAction(
  QuantityTakeoffManagerActionTypes.ItemDelete, 
  props<{ id: string }>()
);
export const itemDeleteSuccess = createAction(
  QuantityTakeoffManagerActionTypes.ItemDeleteSuccess,
  props<{ quantityTakeoffIds: string[] }>()
);
export const itemDeleteFailed = createAction(
  QuantityTakeoffManagerActionTypes.ItemDeleteFailed
);

export const setCurrentGridState = createAction(
  QuantityTakeoffManagerActionTypes.SetCurrentGridState,
  props<{ gridState: any }>()
);
export const setGridEdited = createAction(
  QuantityTakeoffManagerActionTypes.SetGridEdited, 
  props<{ edited: boolean }>()
);

export const set3DObjectsToHighlight = createAction(
  QuantityTakeoffManagerActionTypes.Set3DObjectsToHighlight,
  props<{ value: number[] }>()
);
export const clear3DObjectsToHighlight = createAction(
  QuantityTakeoffManagerActionTypes.Clear3DObjectsToHighlight
);

export const restoreQuantity = createAction(
  QuantityTakeoffManagerActionTypes.RestoreQuantity,
  props<{ restoreRequest: RestoreTakeoffQuantity }>()
);
export const restoreQuantitySuccess = createAction(
  QuantityTakeoffManagerActionTypes.RestoreQuantitySuccess,
  props<{ restoreStatus: boolean }>()
);
export const setDrawingSelected = createAction(
  QuantityTakeoffManagerActionTypes.SetDrawingSelected,
  props<{ drawingSelected: boolean }>()
);

export const clearDrawingSelected = createAction(
  QuantityTakeoffManagerActionTypes.ClearDrawingSelected
);

export const applyActivatedProperties = createAction(
  QuantityTakeoffManagerActionTypes.ApplyActivatedProperties, 
  props<{ applyActivatedProperties: ApplyActivatedProperties }>()
);

export const set3DView = createAction(
  QuantityTakeoffManagerActionTypes.Set3DView,
  props<{ value: boolean }>()
);

export const loadActiveProperties = createAction(
  QuantityTakeoffManagerActionTypes.LoadActiveProperties,
  props<{ estimateId: string }>()
);

export const loadActivePropertiesSuccess = createAction(
  QuantityTakeoffManagerActionTypes.LoadActivePropertiesSuccess,
  props<{ activeProperties: any }>()
);

export const loadActivePropertiesFailure = createAction(
  QuantityTakeoffManagerActionTypes.LoadActivePropertiesFailure,
  props<{ error: any }>()
);

export const processConnectFilesData = createAction(
  QuantityTakeoffManagerActionTypes.ProcessConnectFilesData,
  props<{ jobModelsList: Model3D[] }>()
);

export const processConnectFilesDataSuccess = createAction(
  QuantityTakeoffManagerActionTypes.ProcessConnectFilesDataSuccess,
  props<{ result: boolean }>()
);

export const processConnectFilesDataFailure = createAction(
  QuantityTakeoffManagerActionTypes.ProcessConnectFilesDataFailure,
  props<{ error: any }>()
);

export const downloadConnectModels = createAction(
  QuantityTakeoffManagerActionTypes.DownloadConnectModels,
  props<{ jobModelsList: Model3D[] }>()
)

export const downloadConnectModelsSuccess = createAction(
  QuantityTakeoffManagerActionTypes.DownloadConnectModelsSuccess,
  props<{ result: boolean, jobModelsList: Model3D[] }>()
);

export const downloadConnectModelsFailure = createAction(
  QuantityTakeoffManagerActionTypes.DownloadConnectModelsFailure,
  props<{ error: any }>()
);