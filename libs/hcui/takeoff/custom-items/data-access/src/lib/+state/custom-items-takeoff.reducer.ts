import * as CoreTakeoffAction from '@hcworkspace/hcui/takeoff/core/data-access';
import { createReducer, on } from '@ngrx/store';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import * as createCustomItemDetailActions from './create-custom-item-detail/create-custom-item-detail.actions';
import * as CustomItemsTakeoffSearchActions from './containers/custom-items-takeoff-search/custom-items-takeoff-search.actions';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import * as TakeoffActions from '@hcworkspace/hcui/takeoff/core/data-access';

export const CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY = 'customItemsTakeoff';

export interface CustomItemsTakeoffState {
  contentCatalog: string;
  contentSize: string;
  sizeDimensions: string[];
  isDisplayTakeoffCustomItemPanel: boolean;
  isDisplayCreateCustomItemPanel: boolean;
}

export const initialState: CustomItemsTakeoffState = {
  contentCatalog: undefined,
  contentSize: undefined,
  sizeDimensions: [],
  isDisplayTakeoffCustomItemPanel: false,
  isDisplayCreateCustomItemPanel: false,
};

export interface CustomItemsTakeoffPartialState {
  readonly [CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY]: CustomItemsTakeoffState;
}

export const customItemsTakeoffReducer = createReducer(
  initialState,
  on(
    CustomItemsTakeoffSearchActions.contentSelected,
    CustomItemsTakeoffAction.recommendedContentSelected,
    (state, action) => ({
      ...state,
      contentCatalog: action.content.catalog,
      contentSize: action.content.sizeString,
      isDisplayTakeoffCustomItemPanel: true,
    })
  ),

  on(CustomItemsTakeoffSearchActions.createCustomItem, (state, action) => ({
    ...state,
    contentCatalog: Catalog.Custom,
    isDisplayCreateCustomItemPanel: true,
  })),

  on(
    CoreTakeoffAction.panelCancelled,
    CoreTakeoffAction.panelClosed,
    TakeoffActions.CoreTakeoffAction.takeoffCommitSuccess,
    TakeoffActions.CoreTakeoffAction.takeoffEditSuccess,
    (state) => ({
      ...state,
      isDisplayTakeoffCustomItemPanel: false,
      isDisplayCreateCustomItemPanel: false,
    })
  ),
  on(createCustomItemDetailActions.updateSizeDimensions, (state, action) => ({
    ...state,
    sizeDimensions: action.sizeDimensions,
    contentSize: action.sizeDimensions.filter(Boolean).join('x'),
  }))
);
