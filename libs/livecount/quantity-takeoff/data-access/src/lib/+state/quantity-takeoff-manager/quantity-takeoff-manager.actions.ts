import { createAction, props } from '@ngrx/store';
import {
  PropertyResetRequest,
  QuantityTakeoffItem
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { ChangeSetUpdateRequest } from '../../models/change-set-details';
import { TakeoffDataPublishRequest } from '../../models/takeoff-publish-data-request';
import { ConnectFileItem } from '../../models/connect-file-data.interface';
import { Objects3DIdentifier } from '../../models/objects-3D-Identifier';

export enum QuantityTakeoffManagerActionTypes {
  RowSelected = '[Quantity Takeoff Manager] Selected Row',
  ClearRowSelection = '[Quantity Takeoff Manager] Clear Row Selection',
  ResetIsTakeoffItemDeleted = '[Quantity Takeoff Manager] Reset Is Takeoff Item Deleted',
  LoadTakeoffManager = '[Quantity Takeoff Manager] Load Takeoff Manager',
  TakeoffManagerLoadedSuccess = '[Quantity Takeoff Manager] Takeoff Manager Loaded Success',
  ResetIsTakeoffManagerLoaded = '[Quantity Takeoff Manager] Reset Is Takeoff Manager Loaded',
  TakeoffEntryDeleteSuccess = '[Quantity Takeoff Manager] Delete Takeoff Entry Success',
  TakeoffEntryDeleteFailure = '[Quantity Takeoff Manager] Delete Takeoff Entry Failure',
  SetCurrentGridState = '[Quantity Takeoff Manager] Set Current Grid State',
  SetGridEdited = '[Quantity Takeoff Manager] Set Grid Edited',
  Set3DObjectsToHighlight = '[Quantity Takeoff Manager] Set 3D Objects To Be Highlighted',
  Clear3DObjectsToHighlight = '[Quantity Takeoff Manager] Clear 3D Objects To Be Highlighted',
  ResetProperty = '[Quantity Takeoff] Property Reset',
  ElementResetCompleted = '[Quantity Takeoff] Element Reset Completed',
  RemovePropertyChangeset = '[Quantity Takeoff] Remove Property Changeset',
  SetPropertyChangesetRemovalSuccess = '[Quantity Takeoff] Set Property Changeset Removal Success',
  SetPropertyChangesetRemovalFailure = '[Quantity Takeoff] Set Property Changeset Removal Failure',
  SetDrawingSelected = '[Quantity Takeoff] Set Drawing Selection',
  ClearDrawingSelected = '[Quantity Takeoff] Clear Drawing Selection',
  Set3DView = '[Quantity Takeoff Manager] Set 3D View',
  LoadActiveProperties = '[Quantity Takeoff Manager] Load Active Properties',
  LoadActivePropertiesSuccess = '[Quantity Takeoff Manager] Load Active Properties Success',
  LoadActivePropertiesFailure = '[Quantity Takeoff Manager] Load Active Properties Failure',
  DownloadConnectModels = '[Quantity Takeoff Manager] Download Connect Models',
  DownloadConnectModelsSuccess = '[Quantity Takeoff Manager] Download Connect Models Success',
  DownloadConnectModelsFailure = '[Quantity Takeoff Manager] Download Connect Models Failure',
  ProcessConnectModelsDataSuccess = '[Quantity Takeoff Manager] Process Connect Models Data For An Estimate Success',
  ProcessConnectModelsDataFailure = '[Quantity Takeoff Manager] Process Connect Models Data For An Estimate Failure',
  ProcessModelUpdates = '[Quantity Takeoff Manager] Process Model Updates',
  PublishTakeoffData = '[Quantity Takeoff Manager] Publish Takeoff Data',
  PublishTakeoffDataSuccess = '[Quantity Takeoff Manager] Publish Takeoff Data Success',
  PublishTakeoffDataFailure = '[Quantity Takeoff Manager] Publish Takeoff Data Failure',
  SetFieldsToProject = '[Quantity Takeoff Manager] Set the Fields To Project on the Grid',
  AddTakeoffEntry = '[Quantity Takeoff Manager] Add Takeoff Entry',
  AddTakeoffEntrySuccess = '[Quantity Takeoff Manager] Add Takeoff Entry Success',
  AddTakeoffEntryFailure = '[Quantity Takeoff Manager] Add Takeoff Entry Failure',
  DeleteTakeoffEntry = '[Quantity Takeoff Manager] Delete Takeoff Entry',
  UpdateTakeoffEntry = '[Quantity Takeoff Manager] Update Takeoff Entry',
  UpdateTakeoffEntrySuccess = '[Quantity Takeoff Manager] Update Takeoff Entry Success',
  UpdateTakeoffEntryFailure = '[Quantity Takeoff Manager] Update Takeoff Entry Failure',
  AutoPublishTakeoffDataSuccess = '[Quantity Takeoff Manager] Auto Publish Takeoff Data Success',
  AutoPublishTakeoffDataFailure = '[Quantity Takeoff Manager] Auto Publish Takeoff Data Failure',
  CreateDeleteTakeoffEntrySignalRConnection = '[Quantity Takeoff Manager] Create Delete Takeoff Entry SignalR Connection',
  DisconnectDeleteTakeoffEntrySignalR = '[Quantity Takeoff Manager] Disconnect Delete Takeoff Entry SignalR',
  DeleteTakeoffEntrySignalRSuccess = '[Quantity Takeoff Manager] Delete Takeoff Entry SignalR Success',
  DeleteTakeoffEntrySignalRFailure = '[Quantity Takeoff Manager] Delete Takeoff Entry SignalR Failure',
  CreateSaveTakeoffWithAnnotationsSignalRConnection = '[Quantity Takeoff Manager] Create Save Takeoff With Annotations SignalR Connection',
  DisconnectSaveTakeoffWithAnnotationsSignalR = '[Quantity Takeoff Manager] Disconnect Save Takeoff With Annotations SignalR',
  SaveTakeoffWithAnnotationsSignalRSuccess = '[Quantity Takeoff Manager] Save Takeoff With Annotations SignalR Success',
  SaveTakeoffWithAnnotationsSignalRFailure = '[Quantity Takeoff Manager] Save Takeoff With Annotations SignalR Failure',
}

export const rowSelected = createAction(
  QuantityTakeoffManagerActionTypes.RowSelected,
  props<{ value: QuantityTakeoffItem }>()
);

export const clearRowSelection = createAction(
  QuantityTakeoffManagerActionTypes.ClearRowSelection
);

export const resetIsTakeoffItemDeleted = createAction(
  QuantityTakeoffManagerActionTypes.ResetIsTakeoffItemDeleted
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

export const takeoffEntryDeleteSuccess = createAction(
  QuantityTakeoffManagerActionTypes.TakeoffEntryDeleteSuccess
);
export const takeoffEntryDeleteFailure = createAction(
  QuantityTakeoffManagerActionTypes.TakeoffEntryDeleteFailure,
  props<{ error: any }>()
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
  props<{ value: Objects3DIdentifier }>()
);
export const clear3DObjectsToHighlight = createAction(
  QuantityTakeoffManagerActionTypes.Clear3DObjectsToHighlight
);

export const resetProperty = createAction(
  QuantityTakeoffManagerActionTypes.ResetProperty,
  props<{ propertyResetRequest: PropertyResetRequest  }>()
);
export const elementResetCompleted = createAction(
  QuantityTakeoffManagerActionTypes.ElementResetCompleted
);
export const removePropertyChangeset = createAction(
  QuantityTakeoffManagerActionTypes.RemovePropertyChangeset,
  props<{ removePropertyChangesetRequest: ChangeSetUpdateRequest }>()
);
export const setPropertyChangesetRemovalSuccess = createAction(
  QuantityTakeoffManagerActionTypes.SetPropertyChangesetRemovalSuccess
);
export const setPropertyChangesetRemovalFailure = createAction(
  QuantityTakeoffManagerActionTypes.SetPropertyChangesetRemovalFailure,
  props<{ error: any }>()
);
export const setDrawingSelected = createAction(
  QuantityTakeoffManagerActionTypes.SetDrawingSelected,
  props<{ drawingSelected: boolean }>()
);

export const clearDrawingSelected = createAction(
  QuantityTakeoffManagerActionTypes.ClearDrawingSelected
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

export const processConnectModelsDataSuccess = createAction(
  QuantityTakeoffManagerActionTypes.ProcessConnectModelsDataSuccess,
  props<{ result: boolean }>()
);

export const processConnectModelsDataFailure = createAction(
  QuantityTakeoffManagerActionTypes.ProcessConnectModelsDataFailure,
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

export const processModelUpdates = createAction(
  QuantityTakeoffManagerActionTypes.ProcessModelUpdates,
  props<{ jobModelsList: Model3D[] }>()
);

export const publishTakeoffData = createAction(
  QuantityTakeoffManagerActionTypes.PublishTakeoffData,
  props<{ takeoffDataPublishRequest: TakeoffDataPublishRequest }>()
);

export const publishTakeoffDataSuccess = createAction(
  QuantityTakeoffManagerActionTypes.PublishTakeoffDataSuccess,
  props<{ result: boolean }>()
);

export const publishTakeoffDataFailure = createAction(
  QuantityTakeoffManagerActionTypes.PublishTakeoffDataFailure,
  props<{ error: any }>()
);

export const setFieldsToProject = createAction(
  QuantityTakeoffManagerActionTypes.SetFieldsToProject,
  props<{ value: (keyof ConnectFileItem)[] }>()
);

export const addTakeoffEntry = createAction(
  QuantityTakeoffManagerActionTypes.AddTakeoffEntry,
  props<{ manualTakeoffEntries: ConnectFileItem[]; parentToUpdate?: ConnectFileItem }>()
);

export const addTakeoffEntrySuccess = createAction(
  QuantityTakeoffManagerActionTypes.AddTakeoffEntrySuccess,
  props<{ result: boolean }>()
);

export const addTakeoffEntryFailure = createAction(
  QuantityTakeoffManagerActionTypes.AddTakeoffEntryFailure,
  props<{ error: any }>()
);

export const deleteTakeoffEntry = createAction(
  QuantityTakeoffManagerActionTypes.DeleteTakeoffEntry,
  props<{ 
    itemToDelete: ConnectFileItem;
    parentToUpdate?: ConnectFileItem;
  }>()
);

export const updateTakeoffEntry = createAction(
  QuantityTakeoffManagerActionTypes.UpdateTakeoffEntry,
  props<{ 
    itemToUpdate: ConnectFileItem;
    propertyName: string;
    parentToUpdate?: ConnectFileItem;
  }>()
);

export const updateTakeoffEntrySuccess = createAction(
  QuantityTakeoffManagerActionTypes.UpdateTakeoffEntrySuccess,
  props<{ result: boolean }>()
);

export const updateTakeoffEntryFailure = createAction(
  QuantityTakeoffManagerActionTypes.UpdateTakeoffEntryFailure,
  props<{ error: any }>()
);

export const autoPublishTakeoffDataSuccess = createAction(
  QuantityTakeoffManagerActionTypes.AutoPublishTakeoffDataSuccess,
  props<{ estimateId: string }>()
);

export const autoPublishTakeoffDataFailure = createAction(
  QuantityTakeoffManagerActionTypes.AutoPublishTakeoffDataFailure,
  props<{ error: any; estimateId: string }>()
);

export const createDeleteTakeoffEntrySignalRConnection = createAction(
  QuantityTakeoffManagerActionTypes.CreateDeleteTakeoffEntrySignalRConnection
);

export const disconnectDeleteTakeoffEntrySignalR = createAction(
  QuantityTakeoffManagerActionTypes.DisconnectDeleteTakeoffEntrySignalR
);

export const deleteTakeoffEntrySignalRSuccess = createAction(
  QuantityTakeoffManagerActionTypes.DeleteTakeoffEntrySignalRSuccess,
  props<{ takeoffEntryId: string }>()
);

export const deleteTakeoffEntrySignalRFailure = createAction(
  QuantityTakeoffManagerActionTypes.DeleteTakeoffEntrySignalRFailure,
  props<{ errorMessage: string }>()
);

export const createSaveTakeoffWithAnnotationsSignalRConnection = createAction(
  QuantityTakeoffManagerActionTypes.CreateSaveTakeoffWithAnnotationsSignalRConnection
);

export const disconnectSaveTakeoffWithAnnotationsSignalR = createAction(
  QuantityTakeoffManagerActionTypes.DisconnectSaveTakeoffWithAnnotationsSignalR
);

export const saveTakeoffWithAnnotationsSignalRSuccess = createAction(
  QuantityTakeoffManagerActionTypes.SaveTakeoffWithAnnotationsSignalRSuccess,
  props<{ takeoffEntryIds: string[] }>()
);

export const saveTakeoffWithAnnotationsSignalRFailure = createAction(
  QuantityTakeoffManagerActionTypes.SaveTakeoffWithAnnotationsSignalRFailure,
  props<{ errorMessage: string }>()
);