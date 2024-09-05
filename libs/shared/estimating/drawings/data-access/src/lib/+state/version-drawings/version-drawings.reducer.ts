import { DrawingsSelection, DrawingsSelectionOptions } from '@hcworkspace/shared/estimating/drawings/model';
import { Action, createReducer, on } from '@ngrx/store';
import { isEqual } from 'lodash';
import { orchestrateCopyAnnotationsToNewDrawingSuccess, setCurrentDrawingsSelection } from '../drawings.actions';

export const VERSION_DRAWINGS_FEATURE_KEY = 'versionDrawings';

export interface VersionDrawingsState {
  versionDrawingsCompleted: boolean;
}

export const initialVersionDrawingsState: VersionDrawingsState = {
  versionDrawingsCompleted: false,
};

const reducer = createReducer(
  initialVersionDrawingsState,
  on(orchestrateCopyAnnotationsToNewDrawingSuccess, (state, action) => {
    return {
      ...state,
      versionDrawingsCompleted: true
    };
  })
);

export function versionDrawingsReducer(state: VersionDrawingsState | undefined, action: Action) {
  return reducer(state, action);
}
