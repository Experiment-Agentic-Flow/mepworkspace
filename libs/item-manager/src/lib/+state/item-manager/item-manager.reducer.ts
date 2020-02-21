import { ItemManagerActionsUnion, loadManagedItems, managedItemsLoadSuccess, managedItemsLoadError } from './item-manager.actions';

export const ITEMMANAGER_FEATURE_KEY = 'itemManager';

export interface Entity {}

export interface ItemManagerState {
  managedItems: Entity[]; 
  managedItemsLoaded: boolean;
}

export interface ItemManagerPartialState {
  readonly [ITEMMANAGER_FEATURE_KEY]: ItemManagerState;
}

export const initialState: ItemManagerState = {
  managedItems: [],
  managedItemsLoaded: false
};

export function itemManagerReducer(state: ItemManagerState = initialState, action: ItemManagerActionsUnion): ItemManagerState {
  switch (action.type) {
    case managedItemsLoadSuccess.type: {
      state = {
        ...state,
        managedItems: [...action.payload],
        managedItemsLoaded: true
      };
      break;
    }
  }
  return state;
}
