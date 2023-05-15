import { createAction, props } from '@ngrx/store';

export const takeoffItemDescriptionUpdated = createAction('[Takeoff Measure] Item Description Updated', props<{ value: string }>());

export const takeoffItemTypeUpdated = createAction(
  '[Takeoff Measure] Item Type Updated',
  props<{ value: string }>()
);

export const setIsItemDescriptionUniqueError = createAction(
  '[EstimateTakeoff] Set Item Description Unique Error',
  props<{ isError: boolean }>()
);