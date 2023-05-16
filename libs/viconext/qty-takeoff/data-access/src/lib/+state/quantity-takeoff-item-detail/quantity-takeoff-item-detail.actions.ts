import { createAction, props } from '@ngrx/store';

export const quantityTakeoffItemDescriptionUpdated = createAction('[Qunatity Takeoff Item] Item Description Updated', props<{ value: string }>());

export const quantityTakeoffItemTypeUpdated = createAction(
  '[Qunatity Takeoff Item] Item Type Updated',
  props<{ value: string }>()
);

export const setIsItemDescriptionUniqueError = createAction(
  '[Qunatity Takeoff Item] Set Item Description Unique Error',
  props<{ isError: boolean }>()
);