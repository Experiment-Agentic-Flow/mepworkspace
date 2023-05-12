import { createAction } from "@ngrx/store";
// The actions declared within this file are to be dispatched exclusively by the TakeoffPanelComponent via the TakeoffPanelFacade
// No other component or part of the system should be allowed dispatch these actions.
// They should be scoped using suffix [Shared Takeoff Panel]

export const takeoffPanelCancelled = createAction('[Shared Takeoff Panel] Takeoff Panel Cancelled');

export const takeoffPanelCommitted = createAction('[Shared Takeoff Panel] Takeoff Panel Committed');

export const takeoffPanelOpened = createAction('[Shared Takeoff Panel] Takeoff Panel opened');

export const takeoffPanelClosed = createAction('[Shared Takeoff Panel] Takeoff Panel Closed');

export const takeoffPanelDestroyed = createAction('[Shared Takeoff Panel] Takeoff Panel Destroyed');