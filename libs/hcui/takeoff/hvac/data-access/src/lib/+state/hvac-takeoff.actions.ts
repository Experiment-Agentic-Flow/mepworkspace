import { HvacTakeoffDetail } from '@hcworkspace/hcui/takeoff/hvac-takeoff/model';
import { createAction, props } from '@ngrx/store';

export const takeoffCommitted = createAction('[Hvac Takeoff] Takeoff Committed');

export const takeoffCountChanged = createAction('[Hvac Takeoff] Takeoff Count Changed', props<{ newValue: number }>());

export const takeoffLengthChanged = createAction('[Hvac Takeoff] Takeoff Length Changed', props<{ newValue: number }>());

export const takeoffPanelClosed = createAction('[Hvac Takeoff] Takeoff Panel Closed');

export const takeoffDetailsLoaded = createAction(
  '[Hvac Takeoff] Takeoff Details Loaded',
  props<{ details: HvacTakeoffDetail }>()
);

export const takeoffDetailsUpdated = createAction('[Hvac Takeoff] Takeoff Updated', props<{ hvacTakeoff: HvacTakeoffDetail }>());

