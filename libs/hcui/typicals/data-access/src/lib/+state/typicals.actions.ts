import { createAction, props, union } from '@ngrx/store';

export const createTypical = createAction('[Typicals] Create Typical', props<{ request: boolean }>());

export const createTypicalSuccess = createAction('[Typicals] Create Typical Success', props<{ response: boolean }>());

const typicalsActions = union({
  createTypical,
  createTypicalSuccess,
});

export type TypicalsActionsUnion = typeof typicalsActions;
