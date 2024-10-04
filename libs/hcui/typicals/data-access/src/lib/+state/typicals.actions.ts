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

export const addItemsToTypical = createAction('[Typicals] Add Items To Typical', props<{ typicalInfo: {typicalHeaderId: string; typicalDefinitionIds: string[] }}>());

export const editTypicalSuccess = createAction('[Typicals] Edit Typical Success', props<{ response: boolean }>());

export const addItemsToTypicalSuccess = createAction('[Typicals] Add Items To Typical Success', props<{ response: boolean }>());

export const typicalError = createAction('[Typicals] Typical Error');

const typicalsActions = union({
  createTypical,
  createTypicalSuccess,
  resetTypicalCreated,
  checkIsExistingTypical,
  isExistingTypical,
  editTypical,
  editTypicalSuccess,
  addItemsToTypical,
  addItemsToTypicalSuccess,
  typicalError,
});

export type TypicalsActionsUnion = typeof typicalsActions;
