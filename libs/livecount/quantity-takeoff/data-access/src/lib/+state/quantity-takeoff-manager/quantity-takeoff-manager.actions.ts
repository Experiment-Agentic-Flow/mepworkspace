import { createAction, props } from '@ngrx/store';
import { QuantityTakeoffItem, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

export const rowSelected = createAction('[Quantity Takeoff Manager] Selected Row', props<{ value: QuantityTakeoffItem }>());
export const itemTypeUpdated = createAction('[Quantity Takeoff Manager] Item Type Updated', props<{ value: QuantityTakeoffItemType }>());
export const clearItemType = createAction('[Quantity Takeoff Manager] Clear ItemType');

export const takeoffManagerLoadedSuccess = createAction('[Quantity Takeoff Manager] Takeoff Manager Loaded Success');
export const resetIsTakeoffManagerLoaded = createAction('[Quantity Takeoff Manager] Reset Is Takeoff Manager Loaded');
export const itemDelete = createAction('[Quantity Takeoff Manager] Delete Takeoff Item', props<{ itemId: string }>());
export const itemDeleteSuccess = createAction('[Quantity Takeoff Manager] Delete Takeoff Item Success');
export const itemDeleteFailed = createAction('[Quantity Takeoff Manager] Delete Takeoff Item Failed');
