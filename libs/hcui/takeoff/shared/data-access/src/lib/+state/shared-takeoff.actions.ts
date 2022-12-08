import { createAction, props } from '@ngrx/store';

export const startTakeoff = createAction('[Shared Takeoff] Start Takeoff');
export const takeoffPanelClosed = createAction('[Shared Takeoff] Takeoff Panel Closed');
export const cancelTakeoff = createAction('[Shared Takeoff] Cancel Takeoff');
export const endTakeoff = createAction('[Shared Takeoff] End Takeoff');
 



