/* NgRx */
import { createAction, props } from '@ngrx/store';

export const exampleOfAction = createAction(
  '[SelectableTable] ToBeDeletedAction'
);

export const changeFilterAction = createAction(
  '[SelectableTable] ChangeFilterAction',
  props<{ newUrl: string }>()
);
