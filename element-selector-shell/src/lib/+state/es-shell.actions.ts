/* NgRx */
import { createAction, props } from '@ngrx/store';

export const changeUrl = createAction(
  '[SelectableContentLists] ChangeUrl',
  props<{ newUrl: string }>()
);

export const changeDisciplineAction = createAction(
  '[SelectableTable] ChangeFilterAction',
  props<{ newDiscipline: string }>()
);

export const changeFittingAction = createAction(
  '[SelectableTable] ChangeFilterAction',
  props<{ newFitting: string }>()
);
