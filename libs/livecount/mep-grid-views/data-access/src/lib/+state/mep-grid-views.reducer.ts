import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as MepGridViewsActions from './mep-grid-views.actions';

export const MEP_GRID_VIEWS_FEATURE_KEY = 'mepGridViews';

export interface ViewsState  {
  createViewPopupVisible: boolean;
}

export interface MepGridViewsPartialState {
  readonly [MEP_GRID_VIEWS_FEATURE_KEY]: ViewsState;
}

export const initialMepGridViewsState: ViewsState = {
  createViewPopupVisible: false,
};

const reducer = createReducer(
  initialMepGridViewsState,
  on(MepGridViewsActions.toggleCreateViewDialog, (state, action) => ({
    ...state,
    createViewPopupVisible: action.state,
  })),
);

export function mepGridViewsReducer(state: ViewsState | undefined, action: Action) {
  return reducer(state, action);
}
