import { createReducer, on, Action } from '@ngrx/store';
import * as MepGridViewsActions from './mep-grid-views.actions';
import { View } from '@hcworkspace/livecount/quantity-takeoff/model';

export const MEP_GRID_VIEWS_FEATURE_KEY = 'mepGridViews';

export interface ViewsState {
  createViewPopupVisible: boolean;
  views: View[];
  selectedView: View;
  selectedViewId: string;
}

export interface MepGridViewsPartialState {
  readonly [MEP_GRID_VIEWS_FEATURE_KEY]: ViewsState;
}

export const initialMepGridViewsState: ViewsState = {
  createViewPopupVisible: false,
  views: [],
  selectedView: null,
  selectedViewId: null,
};

const reducer = createReducer(
  initialMepGridViewsState,
  on(MepGridViewsActions.toggleCreateViewDialog, (state, action) => ({
    ...state,
    createViewPopupVisible: action.state,
  })),
  on(MepGridViewsActions.getAllMepGridViewsSuccess, (state, action) => ({
    ...state,
    views: action.views,
  })),
  on(MepGridViewsActions.saveMepGridViewSuccess, (state, action) => ({
    ...state,
    selectedView: action.view,
  }))
);

export function mepGridViewsReducer(state: ViewsState | undefined, action: Action) {
  return reducer(state, action);
}
