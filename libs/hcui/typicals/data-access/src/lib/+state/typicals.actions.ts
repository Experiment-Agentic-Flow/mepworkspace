import { createAction, props, union } from '@ngrx/store';

export const createTypical = createAction(
  '[Typicals] Create Typical',
  props<{ typicalData: { estimateId: string; name: string } }>()
);

export const createTypicalSuccess = createAction('[Typicals] Create Typical Success', props<{ response: boolean }>());

export const resetTypicalCreated = createAction('[Typicals] Reset Typical Created');

export const checkIsExistingTypical = createAction('[Typicals] Check Is Existing Typical', props<{ typicalData: { estimateId: string; name: string }  }>());

export const isExistingTypical = createAction('[Typicals] Is Existing Typical', props<{ typicalItemExists: boolean }>());

export const editTypical = createAction(
  '[Typicals] Edit Typical',
  props<{ typicalData: { estimateId: string; name: string } }>()
);

export const editTypicalSuccess = createAction('[Typicals] Edit Typical Success', props<{ response: boolean }>());

export const createTypicalError = createAction('[Typicals] Create typical Error');

const typicalsActions = union({
  createTypical,
  createTypicalSuccess,
  resetTypicalCreated,
  checkIsExistingTypical,
  isExistingTypical,
  editTypical,
  editTypicalSuccess,
  createTypicalError
});

export type TypicalsActionsUnion = typeof typicalsActions;
