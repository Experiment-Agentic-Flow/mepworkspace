/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';

import {
  Property,
  Manufacturer
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { SelectableProperties } from '@contentselectorworkspacenew/es/util';

export const InitiliazeTreeView = createAction('[TreeView] InitiliazeValues');

export const LoadFail = createAction('Errors', props<{ newError: any }>());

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
  props<{ manufacturers: Manufacturer[], noContent: boolean }>()
  // TODO RAI change with   props< Manufacturer[]>()
);

export const showTreeViewLoadingScreen = createAction(
  '[TreeView] Show tree view loading Succes',
  props<{ showTreeViewLoading: boolean }>()
);

export const showSelectablePropertiesLoadingScreen = createAction(
  '[SelectableProperties] Show Selectable Properties loading Succes',
  props<{ showSelectablePropertiesLoading: boolean }>()
);

export const loadSelectablePropertiesContentSuccess = createAction(
  '[SelectableProperties] Load selectable properties content Success',
  props<{
    selectablePropertiesContent: SelectableProperties;
    components: any[];
    noContent: boolean;
  }>()
);

export const loadSelectablePropertiesHeaderSuccess = createAction(
  '[SelectableProperties] Load selectable properties headers Success',
  props<{ selectablePropertiesHeader: Property[] }>()
);

export const foundTrimbleId = createAction(
  '[TrimbleId] Found Trimble ID',
  props<{ trimbleId: string }>()
);
