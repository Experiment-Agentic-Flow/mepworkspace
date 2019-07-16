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

export const selectProductLine = createAction(
  '[Filters] SelectProductLine',
  props<{ selectedProductline: string }>()
);

export const initialLoad = createAction(
  '[Filters] Initial load of manufacturers and Pls',
  props<{ newDiscipline: string; newFitting: string }>()
);

export const loadManufacturersSuccess = createAction(
  '[Filters] Load manufacturers Success',
  props<{ manufacturers: FilterItem[] }>()
);

export const loadProductLinesSuccess = createAction(
  '[Filters] Load product lines Success',
  props<{ productLines: FilterItem[] }>()
);
