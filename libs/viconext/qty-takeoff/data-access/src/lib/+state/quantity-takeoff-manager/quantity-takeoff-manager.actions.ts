import { createAction, props } from '@ngrx/store';
import { QuantityTakeoffItem } from '@hcworkspace/viconext/qty-takeoff/model';

export const rowSelected = createAction('[Quantity Takeoff Manager] Selected Row', props<{ value: QuantityTakeoffItem }>());
export const itemTypeUpdated = createAction('[Quantity Takeoff Manager] Item Type Updated', props<{ value: string }>());
export const clearItemType = createAction('[Quantity Takeoff Manager] Clear ItemType');