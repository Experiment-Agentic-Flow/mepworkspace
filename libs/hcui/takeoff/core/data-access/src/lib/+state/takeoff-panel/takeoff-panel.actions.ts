import { createAction } from '@ngrx/store';
// The actions declared within this file are to be dispatched exclusively by the TakeoffPanelComponent via the TakeoffPanelFacade
// No other component or part of the system should be allowed dispatch these actions.
// They should be scoped using suffix [Core Takeoff Panel]

export const panelCancelled = createAction('[Core Takeoff Panel] Panel Cancelled');

export const panelCommitted = createAction('[Core Takeoff Panel] Panel Committed');

export const panelClosed = createAction('[Core Takeoff Panel] Panel Closed');

export const panelDestroyed = createAction('[Core Takeoff Panel] Panel Destroyed');

export const panelSaveChanges = createAction('[Core Takeoff Panel] Panel Save Changes');
 