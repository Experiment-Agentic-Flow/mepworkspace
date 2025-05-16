import { createAction, props } from '@ngrx/store';
import {
  ApplyActivatedProperties,
  QuantityTakeoffItem,
  RestoreTakeoffQuantity
} from '@hcworkspace/livecount/quantity-takeoff/model';

export const rowSelected = createAction(
  '[Quantity Takeoff Manager] Selected Row',
  props<{ value: QuantityTakeoffItem }>()
);
export const resetQuantityTakeoffIdsAndIsTakeoffItemDeleted = createAction('[Quantity Takeoff Manager] Reset Quantity Takeoff Ids And Is Takeoff Item Deleted');
export const loadTakeoffManager = createAction('[Quantity Takeoff Manager] Load Takeoff Manager');
export const takeoffManagerLoadedSuccess = createAction('[Quantity Takeoff Manager] Takeoff Manager Loaded Success');
export const resetIsTakeoffManagerLoaded = createAction('[Quantity Takeoff Manager] Reset Is Takeoff Manager Loaded');
export const itemDelete = createAction('[Quantity Takeoff Manager] Delete Takeoff Item', props<{ id: string }>());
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
export const setDrawingSelected = createAction(
  '[Quantity Takeoff] Set Drawing Selection',
  props<{ drawingSelected: boolean }>()
);

export const clearDrawingSelected = createAction('[Quantity Takeoff] Clear Drawing Selection');

export const applyActivatedProperties = createAction('[Quantity Takeoff] Apply Activated Properties', props<{ applyActivatedProperties: ApplyActivatedProperties }>());

export const set3DView = createAction(
  '[Quantity Takeoff Manager] Set 3D View',
  props<{ value: boolean }>()
);

export const loadActiveProperties = createAction(
  '[Quantity Takeoff Manager] Load Active Properties',
  props<{ estimateId: string }>()
);

export const loadActivePropertiesSuccess = createAction(
  '[Quantity Takeoff Manager] Load Active Properties Success',
  props<{ activeProperties: any }>()
);

export const loadActivePropertiesFailure = createAction(
  '[Quantity Takeoff Manager] Load Active Properties Failure',
  props<{ error: any }>()
);