import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { Takeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { createAction, props } from '@ngrx/store';

// Commands
export const contentSelected = createAction(
  '[Shared Takeoff] Content Selected',
  props<{
    catalog: string;
    itemId: string;
  }>()
);

export const commitTakeoff = createAction('[Shared Takeoff] Commit Takeoff');
export const cancelTakeoff = createAction('[Shared Takeoff] Cancel Takeoff');

// Events
export const takeoffPanelCancelled = createAction('[Shared Takeoff] Takeoff Panel Cancelled');

export const takeoffPanelClosed = createAction('[Shared Takeoff] Takeoff Panel Closed');

export const takeoffPanelDestroyed = createAction('[Shared Takeoff] Takeoff Panel Destroyed');

export const takeoffDetailsLoaded = createAction(
  '[Shared Takeoff] Takeoff Details Loaded',
  props<{ takeoff: Takeoff }>()
);

export const takeoffCountUpdated = createAction('[Shared Takeoff] Takeoff Count Updated', props<{ count: number }>());

export const takeoffLengthUpdated = createAction(
  '[Shared Takeoff] Takeoff Length Updated',
  props<{ length: number }>()
);

export const takeoffCountCleared = createAction('[Shared Takeoff] Takeoff Count Cleared');

export const takeoffLengthCleared = createAction('[Shared Takeoff] Takeoff Length Cleared');

export const measureTypeSelected = createAction(
  '[Shared Takeoff] Measure Type Selected',
  props<{ measureType: ItemMeasureType }>()
);

export const broadcastEvents = {
  contentSelected,
};

export const takeoffPriceLoaded = createAction(
  '[Shared Takeoff] Takeoff Price Loaded',
  props<{ price: number; priceQuantity: number }>()
);

export const takeoffPriceCalculated = createAction(
  '[Shared Takeoff] Takeoff Price Calculated',
  props<{ priceTotal: number }>()
);
