import { createAction, props, union } from '@ngrx/store';

export const createTypical = createAction(
  '[Typicals] Create Typical',
  props<{ typicalData: { estimateId: string; name: string } }>()
);

export const createTypicalSuccess = createAction('[Typicals] Create Typical Success', props<{ response: boolean }>());

export const resetTypicalCreated = createAction('[Typicals] Reset Typical Created');

const typicalsActions = union({
  createTypical,
  createTypicalSuccess,
  resetTypicalCreated,
});

export type TypicalsActionsUnion = typeof typicalsActions;
