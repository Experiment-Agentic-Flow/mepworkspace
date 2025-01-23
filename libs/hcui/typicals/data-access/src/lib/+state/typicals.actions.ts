import { TypicalDefinition } from '@hcworkspace/hcui/typicals/model';
import { createAction, props, union } from '@ngrx/store';

export const createTypical = createAction(
  '[Typicals] Create Typical',
  props<{ typicalData: { estimateId: string; name: string } }>()
);

export const createTypicalSuccess = createAction('[Typicals] Create Typical Success', props<{ response: boolean }>());

export const resetTypical = createAction('[Typicals] Reset Typical');

export const checkIsExistingTypical = createAction('[Typicals] Check Is Existing Typical', props<{ typicalData: { estimateId: string; name: string }  }>());

export const isExistingTypical = createAction('[Typicals] Is Existing Typical', props<{ typicalItemExists: boolean }>());

export const editTypical = createAction(
  '[Typicals] Edit Typical',
  props<{ typicalData: TypicalDefinition, deletedLineItemIdsWithLinkedAnnotations: string[] }>()
);

export const addItemsToTypical = createAction('[Typicals] Add Items To Typical', props<{ typicalInfo: {typicalHeaderId: string; typicalDefinitionIds: string[] }}>());

export const editTypicalSuccess = createAction('[Typicals] Edit Typical Success', props<{ response: boolean }>());

export const addItemsToTypicalSuccess = createAction('[Typicals] Add Items To Typical Success', props<{ response: boolean }>());

export const getTypicalDefinition = createAction('[Typicals] Get Typical Definition',
  props<{ estimateId: string, typicalHeaderId: string }>()
);

export const getTypicalDefinitionSuccess = createAction('[Typicals] Get Typical Definition Success',
   props<{ response: TypicalDefinition }>());

export const typicalError = createAction('[Typicals] Typical Error');

export const deleteTypicalLinkedAnnotation = createAction('[Typicals] Delete Typical Linked Annotations', props<{ deletedLineItemIdsWithLinkedAnnotations: string []}>());

const typicalsActions = union({
  createTypical,
  createTypicalSuccess,
  resetTypical,
  checkIsExistingTypical,
  isExistingTypical,
  editTypical,
  editTypicalSuccess,
  getTypicalDefinition,
  getTypicalDefinitionSuccess,
  addItemsToTypical,
  addItemsToTypicalSuccess,
  typicalError,
  deleteTypicalLinkedAnnotation
});

export type TypicalsActionsUnion = typeof typicalsActions;
