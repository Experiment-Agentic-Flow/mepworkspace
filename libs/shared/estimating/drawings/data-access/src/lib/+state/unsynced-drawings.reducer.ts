import { DrawingsSelection, DrawingsSelectionOptions } from '@hcworkspace/shared/estimating/drawings/model';
import { Action, createReducer, on } from '@ngrx/store';
import isEqual from 'lodash/isEqual';
import { setCurrentDrawingsSelection } from './drawings.actions';

export const UNSYNCED_DRAWINGS_FEATURE_KEY = 'unSyncedDrawings';

export interface UnSyncedDrawingsState {
  currentDrawingsSelection: DrawingsSelection;
}

export const initialUnSyncedDrawingsState: UnSyncedDrawingsState = {
  currentDrawingsSelection: { type: DrawingsSelectionOptions.all },
};

const reducer = createReducer(
  initialUnSyncedDrawingsState,
  on(setCurrentDrawingsSelection, (state, action) => {
    if (isEqual(state.currentDrawingsSelection, action.currentDrawingsSelection)) {
      return state;
    }

    return {
      ...state,
      currentDrawingsSelection: action.currentDrawingsSelection,
    };
  })
);

export function unSyncedDrawingsReducer(state: UnSyncedDrawingsState | undefined, action: Action) {
  return reducer(state, action);
}
