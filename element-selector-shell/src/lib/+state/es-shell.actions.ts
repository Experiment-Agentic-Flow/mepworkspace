/* NgRx */
import { createAction, props } from '@ngrx/store';
import {
  FilterItem,
  ProductLine,
  Property
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { SelectableProperties } from '@contentselectorworkspacenew/es/util';

export const changeDiscipline = createAction(
  '[Filters] ChangeDiscipline',
  props<{ newDiscipline: string }>()
);

export const changeFitting = createAction(
  '[Filters] ChangeFitting',
  props<{ newFitting: string }>()
);

export const changeProductLine = createAction(
  '[TreeView] ChangeProductLine',
  props<{ newSelectedProductLine: string }>()
);

export const loadManufacturersSuccess = createAction(
  '[TreeView] Load manufacturers Success',
  props<{ manufacturers: FilterItem[] }>()
);

export const loadProductLinesSuccess = createAction(
  '[TreeView] Load product lines Success',
  props<{ productLines: ProductLine[] }>()
);

export const loadSelectablePropertiesContentSuccess = createAction(
  '[SelectableProperties] Load selectable properties content Success',
  props<{ selectablePropertiesContent: SelectableProperties }>()
);

export const loadSelectablePropertiesHeaderSuccess = createAction(
  '[SelectableProperties] Load selectable properties headers Success',
  props<{ selectablePropertiesHeader: Property[] }>()
);
