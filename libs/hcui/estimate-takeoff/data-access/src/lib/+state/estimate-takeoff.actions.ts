import { createAction, props, union } from '@ngrx/store';


export const setActivateTakeoff = createAction(
  '[EstimateTakeoff] Set Activate Takeoff',
  props<{ activated :boolean }>()
);


const estimateTakeoffActions = union({
  setActivateTakeoff

});

export type EstimateTakeoffActionsUnion = typeof estimateTakeoffActions;
