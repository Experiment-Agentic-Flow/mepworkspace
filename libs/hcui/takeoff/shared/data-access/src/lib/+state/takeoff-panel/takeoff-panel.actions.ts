import { createAction } from "@ngrx/store";

export const takeoffPanelCancelled = createAction('[Shared Takeoff] Takeoff Panel Cancelled');

export const takeoffPanelCommitted = createAction('[Shared Takeoff] Takeoff Panel Committed');

export const takeoffPanelClosed = createAction('[Shared Takeoff] Takeoff Panel Closed');

export const takeoffPanelDestroyed = createAction('[Shared Takeoff] Takeoff Panel Destroyed');