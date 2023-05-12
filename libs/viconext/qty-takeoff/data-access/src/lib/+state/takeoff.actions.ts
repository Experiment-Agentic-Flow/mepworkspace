import { createAction, props } from '@ngrx/store';

export const updateTakeoffItemDescription = createAction('[Takeoff] Update Takeoff Item Description', props<{ value: string }>());

export const updateTakeoffItemType = createAction(
  '[Takeoff] Update Takeoff Item Type',
  props<{ value: string }>()
);

export const commitTakeoff = createAction('[Takeoff] Commit Takeoff');

export const cancelTakeoff = createAction('[Takeoff] Cancel Takeoff');


export const takeoffCommitSuccess = createAction('[Takeoff] Takeoff Commit Success');

export const takeoffCommitFailure = createAction('[Takeoff] Takeoff Commit Failure');

export const addTakeoffButtonClick = createAction('[Takeoff] Add New Takeoff Button Cliked');