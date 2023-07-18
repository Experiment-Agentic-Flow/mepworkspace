import * as TakeoffPanelAction from '@hcworkspace/hcui/takeoff/shared/data-access';
import { createReducer, on } from '@ngrx/store';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import { Catalog } from '@hcworkspace/data-models/estimate-models';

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
  on(CustomItemsTakeoffAction.contentSelected, (state, action) => ({
    ...state,
    contentCatalog: action.content.catalog,
    contentSize: action.content.sizeString,
    isDisplayTakeoffCustomItemPanel: true,
  })),

  on(CustomItemsTakeoffAction.createCustomItem, (state, action) => ({
    ...state,
    contentCatalog: Catalog.Custom,
    isDisplayCreateCustomItemPanel: true,
  })),

  on(TakeoffPanelAction.takeoffPanelCancelled, TakeoffPanelAction.takeoffPanelClosed, (state) => ({
    ...state,
    isDisplayTakeoffCustomItemPanel: false,
    isDisplayCreateCustomItemPanel: false,
  })),
  on(CustomItemsTakeoffAction.updateSizeDimensions, (state, action) => ({
    ...state,
    sizeDimensions: action.sizeDimensions,
    contentSize: formatSizes(action.sizeDimensions),
  }))
);

const formatSizes = (sizeDimensions: string[]) => {
  let sizesFormat = null;
  if (sizeDimensions?.length) {
    if (sizeDimensions[0]) {
      sizesFormat = sizeDimensions[0];
    }
    if (sizeDimensions[1]) {
      sizesFormat = sizesFormat + 'x' + sizeDimensions[1];
    }
    if (sizeDimensions[2]) {
      sizesFormat = sizesFormat + 'x' + sizeDimensions[2];
    }
  }
  return sizesFormat;
};
