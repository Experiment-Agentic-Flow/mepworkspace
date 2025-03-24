import { createAction, props } from '@ngrx/store';
import {
  QuantityTakeoffItem,
  RestoreTakeoffQuantity,
  ColumnOptions,
  UpdateItemType,
} from '@hcworkspace/livecount/quantity-takeoff/model';

export const rowSelected = createAction(
  '[Quantity Takeoff Manager] Selected Row',
  props<{ value: QuantityTakeoffItem }>()
);
export const updateItemType = createAction(
  '[Quantity Takeoff Manager] Update Item Type',
  props<{ updateItemTypeRequest: UpdateItemType }>()
);
export const setUpdatedItemType = createAction(
  '[Quantity Takeoff Manager] Set Updated Item Type',
  props<{ value: string }>()
);
export const clearUpdatedItemType = createAction('[Quantity Takeoff Manager] Clear ItemType');
export const setQuantityTakeoffIdsForDeletion = createAction(
  '[Quantity Takeoff Manager] Set Quantity Takeoff Ids For Deletion',
  props<{ quantityTakeoffIds: string[] }>()
);
export const resetQuantityTakeoffIdsAndIsTakeoffItemDeleted = createAction('[Quantity Takeoff Manager] Reset Quantity Takeoff Ids And Is Takeoff Item Deleted');
export const loadTakeoffManager = createAction('[Quantity Takeoff Manager] Load Takeoff Manager');
export const takeoffManagerLoadedSuccess = createAction('[Quantity Takeoff Manager] Takeoff Manager Loaded Success');
export const resetIsTakeoffManagerLoaded = createAction('[Quantity Takeoff Manager] Reset Is Takeoff Manager Loaded');
export const itemDelete = createAction('[Quantity Takeoff Manager] Delete Takeoff Item', props<{ id: string; deleteItem: boolean }>());
export const itemDeleteSuccess = createAction(
  '[Quantity Takeoff Manager] Delete Takeoff Item Success',
  props<{ quantityTakeoffIds: string[] }>()
);
export const itemDeleteFailed = createAction('[Quantity Takeoff Manager] Delete Takeoff Item Failed');

export const setCurrentGridState = createAction(
  '[Quantity Takeoff Manager] Set Current Grid State',
  props<{ gridState: any }>()
);
export const setGridEdited = createAction('[Quantity Takeoff Manager] Set Grid Edited', props<{ edited: boolean }>());

export const set3DObjectsToHighlight = createAction(
  '[Quantity Takeoff Manager] Set 3D Objects To Be Highlighted',
  props<{ value: number[] }>()
);
export const clear3DObjectsToHighlight = createAction('[Quantity Takeoff Manager] Clear 3D Objects To Be Highlighted');

export const restoreQuantity = createAction(
  '[Quantity Takeoff] Quantity Reset',
  props<{ restoreRequest: RestoreTakeoffQuantity }>()
);
export const restoreQuantitySuccess = createAction(
  '[Quantity Takeoff] Quantity Reset Success',
  props<{ restoreStatus: boolean }>()
);
export const loadColumnOptions = createAction(
  '[Quantity Takeoff] Load Column Options',
  props<{ estimateId: string }>()
);
export const columnOptionsLoaded = createAction(
  '[Quantity Takeoff] Column Options Loaded',
  props<{ columnOptions: ColumnOptions }>()
);
export const setDrawingSelected = createAction(
  '[Quantity Takeoff] Set Drawing Selection',
  props<{ drawingSelected: boolean }>()
);

export const clearDrawingSelected = createAction('[Quantity Takeoff] Clear Drawing Selection');
