import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { createAction, props } from '@ngrx/store';
import { Takeoff } from '@hcworkspace/hcui/takeoff/shared/model';

// Commands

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

// Events

export const takeoffPanelClosed = createAction('[Shared Takeoff] Takeoff Panel Closed');

// export const takeoffContentSelected = createAction(
//   '[Shared Takeoff] Takeoff Content Selected',
//   props<{
//     catalog: Catalog;
//     description: string;
//     itemId: string;
//   }>()
// );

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
  startTakeoff,
};
