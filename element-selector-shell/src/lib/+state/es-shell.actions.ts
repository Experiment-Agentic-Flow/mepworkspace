/* NgRx */
import { createAction, props } from '@ngrx/store';

export const changeUrl = createAction(
  '[SelectableContentLists] ChangeUrl',
  props<{ newUrl: string }>()
);

export const changeFilterAction = createAction(
  '[SelectableTable] ChangeFilterAction',
  props<{ newUrl: string }>()
);
