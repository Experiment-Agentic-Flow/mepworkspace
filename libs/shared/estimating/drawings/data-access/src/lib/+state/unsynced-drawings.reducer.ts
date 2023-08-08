import { DrawingsSelection, DrawingsSelectionOptions } from '@hcworkspace/shared/estimating/drawings/model';
import isEqual from 'lodash/isEqual';
import { DrawingsAction, DrawingsActionTypes } from './drawings.actions';

export const UNSYNCED_DRAWINGS_FEATURE_KEY = 'unSyncedDrawings';

export interface UnSyncedDrawingsState {
  currentDrawingsSelection: DrawingsSelection;
}

export const initialUnSyncedDrawingsState: UnSyncedDrawingsState = {
  currentDrawingsSelection: { type: DrawingsSelectionOptions.all },
};

export function unSyncedDrawingsReducer(
  state: UnSyncedDrawingsState = initialUnSyncedDrawingsState,
  action: DrawingsAction
): UnSyncedDrawingsState {
  switch (action.type) {
    case DrawingsActionTypes.SetCurrentDrawingsSelection: {
      if (isEqual(state.currentDrawingsSelection, action.currentDrawingsSelection)) {
        break;
      }

      state = {
        ...state,
        currentDrawingsSelection: action.currentDrawingsSelection,
      };
      break;
    }
  }

  return state;
}
