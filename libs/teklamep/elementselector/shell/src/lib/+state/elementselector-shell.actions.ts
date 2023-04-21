/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';

import { Property, Manufacturer, FilterItem } from '@hcworkspace/teklamep/shared/content-service';
import { SelectableProperties, SelectedItem } from '@hcworkspace/teklamep/elementselector/util';

/**
 * Initialize Filters action
 */
export const initializeFilters = createAction(
  '[Filters] Init filters',
  props<{ editComponent: any; commonProperties: any }>()
);

/**
 * Reset filters
 */
export const resetFilters = createAction(
  '[Filters] Reset filters',  props<{ editComponent: any; commonProperties: any; disciplines: FilterItem[] }>,
);

/**
 * Load Filters action
 */
export const loadDisciplinesSuccess = createAction(
  '[Filters] Load disciplines',
  props<{ editComponent: any; commonProperties: any; disciplines: FilterItem[] }>()
);

/**
 * Load Shapes action
 */
export const loadShapesSuccess = createAction(
  '[Filters] Load shapes',
  props<{ editComponent: any; commonProperties: any; shapes: FilterItem[], shape:FilterItem }>()
);

/**
 * Load Categories Success action
 */
export const loadFittingsSuccess = createAction(
  '[Filters] Load fittings Success',
  props<{ fittingsMap: Map<string, Property[]>; newFitting: string }>()
);

/** Change Discipline Action */
export const changeDiscipline = createAction('[Filters] ChangeDiscipline', props<{ newDiscipline: string }>());

/** Change Shape Action */
export const changeShape = createAction('[Filters] ChangeShape', props<{ newShape: FilterItem }>());

/** Change Fitting Action */
export const changeFitting = createAction('[Filters] ChangeFitting', props<{ newFitting: string }>());

/** Change Filters Disabled State */
export const changeFiltersDisabledStatus = createAction(
  '[Filters] ChangeFiltersDisabledStatus',
  props<{ newValue: boolean }>()
);


/** Change ProductLine Action */
export const resetTreeView= createAction(
  '[TreeView] ResetTreeView'
);


/** Change ProductLine Action */
export const changeProductLine = createAction(
  '[TreeView] ChangeProductLine',
  props<{ newSelectedProductLine: string }>()
);

/** Load Manufacturers Success Action */
export const loadManufacturersSuccess = createAction(
  '[TreeView] Load manufacturers Success',
  props<{ manufacturers: Manufacturer[]; noContent: boolean }>()
);

/** Show Tree View Loading Screen Action */
export const showTreeViewLoadingScreen = createAction(
  '[TreeView] Show tree view loading Succes',
  props<{
    showTreeViewLoading: boolean;
    manufacturers: Array<Manufacturer>;
    noContent: boolean;
  }>()
);

/** Show Selectable Properties Loading Screen Action */
export const resetSelectableProperties = createAction(
  '[SelectableProperties] Reset Selected Properties'
);

/** Show Selectable Properties Loading Screen Action */
export const showSelectablePropertiesLoadingScreen = createAction(
  '[SelectableProperties] Show Selectable Properties loading Succes',
  props<{ showSelectablePropertiesLoading: boolean }>()
);

/** Load Selectable Properties Content Success Action */
export const loadSelectablePropertiesContentSuccess = createAction(
  '[SelectableProperties] Load selectable properties content Success',
  props<{
    selectablePropertiesContent: SelectableProperties;
    components: any[];
    noContent: boolean;
  }>()
);

/** Load Selectable Properties Header Success Action */
export const loadSelectablePropertiesHeaderSuccess = createAction(
  '[SelectableProperties] Load selectable properties headers Success',
  props<{ selectablePropertiesHeader: Property[] }>()
);

/** Found Trimble Id Action */
export const foundTrimbleId = createAction('[TrimbleId] Found Trimble ID', props<{ trimbleId: string }>());

export const loadToBeEditedComponent = createAction('[EditComponent] Load Edit Component', props<{ id: string }>());

export const loadToBeEditedComponentSuccess = createAction(
  '[EditComponent] Load Edit Component Success',
  props<{ editComponent: any }>()
);

export const resetEditState = createAction(
  '[EditComponent] Reset Edit State'
);

export const loadToBeEditedComponentFail = createAction(
  '[EditComponent] Load Edit Component Fail',
  props<{ errorObject: any; errorType: string }>()
);

export const changePropertiesTableInitialPreselectionState = createAction(
  '[EditComponent] Change Properties Table Initial Preselection State',
  props<{ preselectionState: boolean }>()
);

export const loadCommonProperties = createAction(
  '[CommonProperties] Load Common Properties',
  props<{ commonProperties: any }>()
);

export const changeSelectedItemManufacturer = createAction(
  '[Selected Item] Change manufacturer',
  props<{ manufacturer: string }>()
);

export const resetSelectedItem = createAction(
  '[Selected Item] Reset Selected Item'
);

export const changeSelectedItemProductLine = createAction(
  '[Selected Item] Change productLine',
  props<{ productLine: string }>()
);

export const changeSelectedItemProperties = createAction(
  '[Selected Item] Change Property',
  props<{ item: SelectedItem }>()
);
