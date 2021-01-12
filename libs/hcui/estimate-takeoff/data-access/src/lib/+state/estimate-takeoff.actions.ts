import { createAction, props, union } from '@ngrx/store';

export const setActivateTakeoff = createAction(
  '[EstimateTakeoff] Set Activate Takeoff',
  props<{ activated: boolean }>()
);

export const toggleAddTakeoffItemSlider = createAction(
  '[EstimateTakeoff] Toggle Add to Takeoff Item Slider',
  props<{ opened: boolean }>()
);

const estimateTakeoffActions = union({
  setActivateTakeoff,
  toggleAddTakeoffItemSlider
});

export type EstimateTakeoffActionsUnion = typeof estimateTakeoffActions;
