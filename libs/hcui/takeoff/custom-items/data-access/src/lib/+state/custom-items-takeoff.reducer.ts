import { createReducer, on } from '@ngrx/store';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import * as TakeoffPanelAction from '@hcworkspace/hcui/takeoff/shared/data-access';

export const CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY = 'customItemsTakeoff';

export interface CustomItemsTakeoffState {
  contentCatalog: string;
  isDisplayTakeoffCustomItemPanel: boolean;
  isDisplayCreateCustomItemPanel: boolean;
}

export const initialState: CustomItemsTakeoffState = {
  contentCatalog: undefined,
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
    isDisplayTakeoffCustomItemPanel: true,
    contentSize: action.content.sizeString,
  })),

  on(CustomItemsTakeoffAction.createCustomItem, (state, action) => ({
    ...state,
    contentCatalog: action.content.catalog,
    isDisplayCreateCustomItemPanel: true,
  })),

  on(TakeoffPanelAction.takeoffPanelCancelled, TakeoffPanelAction.takeoffPanelClosed, (state) => ({
    ...state,
    isDisplayTakeoffCustomItemPanel: false,
    isDisplayCreateCustomItemPanel: false,
  }))
);
