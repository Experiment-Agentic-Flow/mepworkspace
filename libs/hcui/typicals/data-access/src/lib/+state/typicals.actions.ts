import { createAction, props, union } from '@ngrx/store';

export const savedTypical = createAction('[Typical] Saved Typical', props<{ request: boolean }>());

export const savedTypicalSuccess = createAction('[Typical] Saved Typical Success', props<{ response: boolean }>());

const typicalsActions = union({
  savedTypical,
  savedTypicalSuccess,
});

export type TypicalsActionsUnion = typeof typicalsActions;
