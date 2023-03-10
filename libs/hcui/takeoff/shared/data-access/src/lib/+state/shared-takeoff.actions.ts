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

export const updateTakeoffCount = createAction('[Shared Takeoff] Update Takeoff Count', props<{ quantity: number }>());
export const updateTakeoffLength = createAction(
  '[Shared Takeoff] Update Takeoff Length',
  props<{ quantity: number }>()
);

export const commitTakeoff = createAction('[Shared Takeoff] Commit Takeoff');
export const cancelTakeoff = createAction('[Shared Takeoff] Cancel Takeoff');

// Events
export const takeoffFinished = createAction('[Shared Takeoff] Takeoff Finished');

export const takeoffPanelCancelled = createAction('[Shared Takeoff] Takeoff Panel Cancelled');

export const takeoffPanelClosed = createAction('[Shared Takeoff] Takeoff Panel Closed');

export const takeoffPanelDestroyed = createAction('[Shared Takeoff] Takeoff Panel Destroyed');

export const takeoffDetailsLoaded = createAction(
  '[Shared Takeoff] Takeoff Details Loaded',
  props<{ takeoff: Takeoff }>()
);
