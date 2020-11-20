import { createAction, props, union } from '@ngrx/store';
import { TakeoffDeleteItem } from '../models/takeoff-delete-item';


export const setActivateTakeoff = createAction(
  '[EstimateTakeoff] Set Activate Takeoff',
  props<{ activated :boolean }>()
);

export const deleteTakeoff = createAction(
  '[EstimateTakeoff] Delete Takeoff',
  props<{ payload :TakeoffDeleteItem }>()
);

export const takeoffDeleted = createAction(
  '[EstimateTakeoff]  Takeoff deleted',
  props<{ payload :any }>()
);

export const takeoffDeleteError = createAction(
  '[EstimateTakeoff]  Takeoff deleted',
  props<{ payload :any }>()
);

const estimateTakeoffActions = union({
  setActivateTakeoff,
  deleteTakeoff,
  takeoffDeleted,
  takeoffDeleteError

});

export type EstimateTakeoffActionsUnion = typeof estimateTakeoffActions;
