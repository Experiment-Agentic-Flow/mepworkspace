import { createAction, props } from '@ngrx/store';
import { QuantityTakeoffItem, View } from '@hcworkspace/livecount/quantity-takeoff/model';

export const rowSelected = createAction('[Quantity Takeoff Manager] Selected Row', props<{ value: QuantityTakeoffItem }>());
export const itemTypeUpdated = createAction('[Quantity Takeoff Manager] Item Type Updated', props<{ value: string }>());
export const clearItemType = createAction('[Quantity Takeoff Manager] Clear ItemType');

export const loadTakeoffManager = createAction('[Quantity Takeoff Manager] Load Takeoff Manager');
export const takeoffManagerLoadedSuccess = createAction('[Quantity Takeoff Manager] Takeoff Manager Loaded Success');
export const resetIsTakeoffManagerLoaded = createAction('[Quantity Takeoff Manager] Reset Is Takeoff Manager Loaded');
export const itemDelete = createAction('[Quantity Takeoff Manager] Delete Takeoff Item', props<{ itemId: string }>());
export const itemDeleteSuccess = createAction('[Quantity Takeoff Manager] Delete Takeoff Item Success');
export const itemDeleteFailed = createAction('[Quantity Takeoff Manager] Delete Takeoff Item Failed');

export const generateDefaultView = createAction('[Quantity Takeoff Manager] Generate Default View', props<{ gridState: any }>());
export const setSelectedViewId = createAction('[Quantity Takeoff Manager] Set Selected View', props<{ viewId: string }>());

export const setCurrentGridState = createAction('[Quantity Takeoff Manager] Set Current Grid State', props<{ gridState: any }>());
export const setGridEdited = createAction('[Quantity Takeoff Manager] Set Grid Edited', props<{ edited: boolean }>());
