import { createAction, props } from '@ngrx/store';

export const quantityTakeoffItemCountUpdated = createAction('[Quantity Takeoff Item Quantities] Count Updated', props<{ value: number }>());
export const quantityTakeoffItemWidthUpdated = createAction('[Quantity Takeoff Item Quantities] Width Updated', props<{ value: number }>());
export const quantityTakeoffItemHeightUpdated = createAction('[Quantity Takeoff Item Quantities] Height Updated', props<{ value: number }>());
export const quantityTakeoffItemPerimeterUpdated = createAction('[Quantity Takeoff Item Quantities] Perimeter Updated', props<{ value: number }>());
export const quantityTakeoffItemElementSurfaceAreaUpdated = createAction('[Quantity Takeoff Item Quantities] Element Surface Area Updated', props<{ value: number }>());
export const clearState = createAction('[Quantity Takeoff Item Quantities] Clear State ');
