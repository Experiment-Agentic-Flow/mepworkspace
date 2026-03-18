import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { Action, createReducer, on } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import * as GridViewsActions from './grid-views.actions';

export const GRID_VIEWS_FEATURE_KEY = 'gridViews';

export interface ViewsState {
  createViewPopupVisible: boolean;
  views: View[];
  selectedViewId: string;
  gridViewUpdated: boolean;
  isApplicationSettingsGroupExists: boolean;
  defaultView?: View;
}

export interface GridViewsPartialState {
  readonly [GRID_VIEWS_FEATURE_KEY]: ViewsState;
}

export const initialGridViewsState: ViewsState = {
  createViewPopupVisible: false,
  views: [],
  selectedViewId: '',
  gridViewUpdated: false,
  isApplicationSettingsGroupExists: undefined,
};

const reducer = createReducer(
  initialGridViewsState,
  on(GridViewsActions.showCreateViewDialog, (state, action) => ({
    ...state,
    createViewPopupVisible: action.show,
  })),
  on(GridViewsActions.getAllMepGridViews, (state, action) => ({
    ...state,
    gridViewUpdated: false,
  })),
  on(GridViewsActions.getAllMepGridViewsSuccess, (state, action) => ({
    ...state,
    views: action.views,
  })),
  on(GridViewsActions.saveMepGridViewSuccess, (state, action) => ({
    ...state,
    views: [...state.views, action.view],
    selectedViewId: action.view.id,
  })),
  on(GridViewsActions.updateMepGridView, (state, _) => ({
    ...state,
    gridViewUpdated: false,
  })),
  on(GridViewsActions.updateMepGridViewSuccess, (state, action) => {
    const views: View[] = cloneDeep(state.views);
    let indexToUpdate = views.findIndex((view) => view.id === action.view.id);
    views[indexToUpdate] = action.view;

    return {
      ...state,
      views,
      selectedViewId: action.view.id,
      gridViewUpdated: true,
    };
  }),
  on(GridViewsActions.setSelectedView, (state, action) => ({
    ...state,
    selectedViewId: action.view.id,
  })),
  on(GridViewsActions.checkAppSettingsGroupExists, (state, action) => ({
    ...state,
    isApplicationSettingsGroupExists: undefined,
  })),
  on(GridViewsActions.applicationSettingsGroupCheckSuccess, (state, action) => ({
    ...state,
    isApplicationSettingsGroupExists: action.isExists,
    // If the application settings group does not exist for the current context
    // we must clear any previously loaded views to avoid showing stale data
    ...(action.isExists
      ? {}
      : {
          views: [],
        }),
  })),
  on(GridViewsActions.setIsGridUpdated, (state, action) => ({
    ...state,
    gridViewUpdated: action.isUpdated,
  })),
  on(GridViewsActions.deleteMepGridViewSuccess, (state, action) => {
    const views: View[] = cloneDeep(state.views).filter((view) => view.id !== action.deletedView.id);
    return {
      ...state,
      views,
      selectedViewId: state.defaultView?.id ?? views[0]?.id,
    };
  }),
  on(GridViewsActions.setDefaultView, (state, { defaultView }) => ({
    ...state,
    defaultView,
  }))
);

export function gridViewsReducer(state: ViewsState | undefined, action: Action) {
  return reducer(state, action);
}
