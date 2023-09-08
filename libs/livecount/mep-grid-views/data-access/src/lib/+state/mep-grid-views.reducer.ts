import { createReducer, on, Action } from '@ngrx/store';
import * as MepGridViewsActions from './mep-grid-views.actions';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import cloneDeep from 'lodash/cloneDeep';

export const MEP_GRID_VIEWS_FEATURE_KEY = 'mepGridViews';

export interface ViewsState {
  createViewPopupVisible: boolean;
  views: View[];
  selectedView: View;
  selectedViewId: string;
  isApplicationSettingsGroupExists: boolean;
}

export interface MepGridViewsPartialState {
  readonly [MEP_GRID_VIEWS_FEATURE_KEY]: ViewsState;
}

export const initialMepGridViewsState: ViewsState = {
  createViewPopupVisible: false,
  views: [],
  selectedView: null,
  selectedViewId: null,
  isApplicationSettingsGroupExists: undefined,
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
    selectedView: action.views[0],
    selectedViewId: action.views[0].id,
  })),
  on(MepGridViewsActions.saveMepGridViewSuccess, (state, action) => ({
    ...state,
    views: [...state.views, action.view],
    selectedView: action.view,
    selectedViewId: action.view.id,
  })),
  on(MepGridViewsActions.updateMepGridViewSuccess, (state, action) => {
    const views: View[] = cloneDeep(state.views);
    let indexToUpdate = views.findIndex(view => view.id === action.view.id);
    views[indexToUpdate] = action.view;

    return {
      ...state,
      views,
      selectedView: action.view,
    }
  }),
  on(MepGridViewsActions.setSelectedView, (state, action) => ({
    ...state,
    selectedView: action.view,
    selectedViewId: action.view.id,
  })),
  on(MepGridViewsActions.isApplicationSettingsGroupExists, (state, action) => ({
    ...state,
    isApplicationSettingsGroupExists: undefined,
  })),
  on(MepGridViewsActions.isApplicationSettingsGroupExistsSuccess, (state, action) => ({
    ...state,
    isApplicationSettingsGroupExists: action.isExists,
  })),
);

export function mepGridViewsReducer(state: ViewsState | undefined, action: Action) {
  return reducer(state, action);
}

