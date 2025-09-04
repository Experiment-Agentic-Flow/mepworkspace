import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { Action, createReducer, on } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import * as MepGridViewsActions from './mep-grid-views.actions';

export const MEP_GRID_VIEWS_FEATURE_KEY = 'mepGridViews';

export interface ViewsState {
  createViewPopupVisible: boolean;
  views: View[];
  selectedViewId: string;
  gridViewUpdated: boolean;
  isApplicationSettingsGroupExists: boolean;
  defaultView?: View;
}

export interface MepGridViewsPartialState {
  readonly [MEP_GRID_VIEWS_FEATURE_KEY]: ViewsState;
}

export const initialMepGridViewsState: ViewsState = {
  createViewPopupVisible: false,
  views: [],
  selectedViewId: '',
  gridViewUpdated: false,
  isApplicationSettingsGroupExists: undefined,
};

const reducer = createReducer(
  initialMepGridViewsState,
  on(MepGridViewsActions.showCreateViewDialog, (state, action) => ({
    ...state,
    createViewPopupVisible: action.show,
  })),
  on(MepGridViewsActions.getAllMepGridViews, (state, action) => ({
    ...state,
    gridViewUpdated: false,
  })),
  on(MepGridViewsActions.getAllMepGridViewsSuccess, (state, action) => ({
    ...state,
    views: action.views,
  })),
  on(MepGridViewsActions.saveMepGridViewSuccess, (state, action) => ({
    ...state,
    views: [...state.views, action.view],
    selectedViewId: action.view.id,
  })),
  on(MepGridViewsActions.updateMepGridView, (state, _) => ({
    ...state,
    gridViewUpdated: false,
  })),
  on(MepGridViewsActions.updateMepGridViewSuccess, (state, action) => {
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
  on(MepGridViewsActions.setSelectedView, (state, action) => ({
    ...state,
    selectedViewId: action.view.id,
  })),
  on(MepGridViewsActions.checkIsApplicationSettingsGroupExists, (state, action) => ({
    ...state,
    isApplicationSettingsGroupExists: undefined,
  })),
  on(MepGridViewsActions.checkIsApplicationSettingsGroupExistsSuccess, (state, action) => ({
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
  on(MepGridViewsActions.setIsGridUpdated, (state, action) => ({
    ...state,
    gridViewUpdated: action.isUpdated,
  })),
  on(MepGridViewsActions.deleteMepGridViewSuccess, (state, action) => {
    const views: View[] = cloneDeep(state.views).filter((view) => view.id !== action.deletedView.id);
    return {
      ...state,
      views,
      selectedViewId: state.defaultView?.id ?? views[0]?.id,
    };
  }),
  on(MepGridViewsActions.setDefaultView, (state, { defaultView }) => ({
    ...state,
    defaultView,
  }))
);

export function mepGridViewsReducer(state: ViewsState | undefined, action: Action) {
  return reducer(state, action);
}
