import { createAction, props, union } from '@ngrx/store';

export const createTypical = createAction(
  '[Typicals] Create Typical',
  props<{ typicalData: { estimateId: string; name: string } }>()
);

export const createTypicalSuccess = createAction('[Typicals] Create Typical Success', props<{ response: boolean }>());

export const resetTypicalCreated = createAction('[Typicals] Reset Typical Created');

export const checkTypicalsItemExists = createAction('[Typicals] Check Typicals Item Exists', props<{ typicalData: { estimateId: string; name: string }  }>());

export const typicalsExists = createAction('[Typicals] Typicals Exists', props<{ typicalItemExists: boolean }>());

const typicalsActions = union({
  createTypical,
  createTypicalSuccess,
  resetTypicalCreated,
  checkTypicalsItemExists,
  typicalsExists
});

export type TypicalsActionsUnion = typeof typicalsActions;
