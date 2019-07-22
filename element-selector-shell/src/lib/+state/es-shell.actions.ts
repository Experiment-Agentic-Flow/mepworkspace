/* NgRx */
import { createAction, props } from '@ngrx/store';
import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';

export const changeDiscipline = createAction(
  '[Filters] ChangeDiscipline',
  props<{ newDiscipline: string }>()
);

export const changeFitting = createAction(
  '[Filters] ChangeFitting',
  props<{ newFitting: string }>()
);

export const selectProductLine = createAction(
  '[TreeView] SelectProductLine',
  props<{ selectedProductline: string }>()
);
/*
export const initialLoad = createAction(
  '[Filters] Initial load of manufacturers and Pls',
  props<{ newDiscipline: string; newFitting: string }>()
);*/

export const loadManufacturersSuccess = createAction(
  '[TreeView] Load manufacturers Success',
  props<{ manufacturers: FilterItem[] }>()
);

export const loadProductLinesSuccess = createAction(
  '[TreeView] Load product lines Success',
  props<{ productLines: FilterItem[] }>()
);
