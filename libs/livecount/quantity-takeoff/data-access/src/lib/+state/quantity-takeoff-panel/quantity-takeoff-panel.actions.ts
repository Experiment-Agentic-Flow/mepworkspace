import { createAction } from "@ngrx/store";

export const quantityTakeoffPanelCancelled = createAction('[Quantity Takeoff Panel] Panel Cancelled');

export const quantityTakeoffPanelCommitted = createAction('[Quantity Takeoff Panel] Panel Committed');

export const quantityTakeoffPanelOpened = createAction('[Quantity Takeoff Panel] Panel opened');

export const quantityTakeoffPanelClosed = createAction('[Quantity Takeoff Panel] Panel Closed');

export const quantityTakeoffPanelDestroyed = createAction('[Quantity Takeoff Panel] Panel Destroyed');