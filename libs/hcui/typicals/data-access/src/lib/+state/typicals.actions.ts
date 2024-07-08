import { createAction, props, union } from '@ngrx/store';

export const saveTypical = createAction('[Typicals] Save Typical', props<{ request: boolean }>());

export const saveTypicalSuccess = createAction('[Typicals] Save Typical Success', props<{ response: boolean }>());

const typicalsActions = union({
  saveTypical,
  saveTypicalSuccess,
});

export type TypicalsActionsUnion = typeof typicalsActions;
