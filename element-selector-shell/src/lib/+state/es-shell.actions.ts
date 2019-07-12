/* NgRx */
import { createAction, props } from '@ngrx/store';
import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';

export const changeUrl = createAction(
  '[SelectableContentLists] ChangeUrl',
  props<{ newUrl: string }>()
);

export const changeDiscipline = createAction(
  '[Filters] ChangeDiscipline',
  props<{ newDiscipline: string }>()
);

export const changeFitting = createAction(
  '[Filters] ChangeFitting',
  props<{ newFitting: string }>()
);

export const loadManufacturerAndPlsSuccess = createAction(
  '[Filters] Load manufacturer and Pls Success',
  props<{ manufacturers: FilterItem[] }>()
);
