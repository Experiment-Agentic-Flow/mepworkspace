import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { createAction, props } from '@ngrx/store';
import { Takeoff } from '@hcworkspace/hcui/takeoff/shared/model';

// Commands

export const commitTakeoff = createAction('[Shared Takeoff] Commit Takeoff');

export const cancelTakeoff = createAction('[Shared Takeoff] Cancel Takeoff');

export const endTakeoff = createAction('[Shared Takeoff] End Takeoff');

export const startTakeoff = createAction(
  '[Shared Takeoff] Start Takeoff',
  props<{
    catalog: Catalog;
    description: string;
    itemId: string;
    itemType: string;
    manufacturer: string;
    measureType: ItemMeasureType;
  }>()
);

export const updateTakeoffCount = createAction('[Shared Takeoff] Update Takeoff Count', props<{ count: number }>());

export const updateTakeoffLength = createAction('[Shared Takeoff] Update Takeoff Length', props<{ length: number }>());

// Events

export const takeoffPanelClosed = createAction('[Shared Takeoff] Takeoff Panel Closed');

export const takeoffDetailsLoaded = createAction(
  '[Shared Takeoff] Takeoff Details Loaded',
  props<{ takeoff: Takeoff }>()
);

export const takeoffCountUpdated = createAction(
  '[Shared Takeoff] Takeoff Count Updated',
  props<{ count: number }>()
);

export const takeoffLengthUpdated= createAction(
  '[Shared Takeoff] Takeoff Length Updated',
  props<{ length: number }>()
);

export const takeoffCountCleared = createAction('[Shared Takeoff] Takeoff Count Cleared');

export const takeoffLengthCleared = createAction('[Shared Takeoff] Takeoff Length Cleared');

export const measureTypeSelected = createAction(
  '[Shared Takeoff] Measure Type Selected',
  props<{ measureType: ItemMeasureType }>()
);

// Broadcast Events

export const takeoffCommitted = createAction('[Shared Takeoff] Takeoff Committed');

const takeoffCountChanged = createAction('[Shared Takeoff] Takeoff Count Changed', props<{ updatedValue: number }>());

const takeoffLengthChanged = createAction('[Shared Takeoff] Takeoff Length Changed', props<{ updatedValue: number }>());

const takeoffMeasureTypeChanged = createAction(
  '[Shared Takeoff] Measure Type Changed',
  props<{ measureType: ItemMeasureType }>()
);

export const broadcastEvents = {
  startTakeoff,
  takeoffCommitted,
  takeoffCountChanged,
  takeoffLengthChanged,
  takeoffMeasureTypeChanged,
};
