import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { Action, createReducer, on } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import * as MepGridViewsActions from './mep-grid-views.actions';

export const MEP_GRID_VIEWS_FEATURE_KEY = 'mepGridViews';

export interface ViewsState {
  createViewPopupVisible: boolean;
  views: View[];
  selectedView: View;
  createdView: View;
  gridViewUpdated: boolean;
  isApplicationSettingsGroupExists: boolean;
  deletedView: View;
}

export interface MepGridViewsPartialState {
  readonly [MEP_GRID_VIEWS_FEATURE_KEY]: ViewsState;
}

export const initialMepGridViewsState: ViewsState = {
  createViewPopupVisible: false,
  views: [],
  selectedView: null,
  createdView: null,
  gridViewUpdated: false,
  isApplicationSettingsGroupExists: undefined,
  deletedView: null,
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
    createdView: action.view,
    selectedView: action.view,
  })),
  on(MepGridViewsActions.updateMepGridView, (state, action) => ({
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
      selectedView: action.view,
      gridViewUpdated: true,
    };
  }),
  on(MepGridViewsActions.setSelectedView, (state, action) => ({
    ...state,
    selectedView: action.view,
  })),
  on(MepGridViewsActions.checkIsApplicationSettingsGroupExists, (state, action) => ({
    ...state,
    isApplicationSettingsGroupExists: undefined,
  })),
  on(MepGridViewsActions.checkIsApplicationSettingsGroupExistsSuccess, (state, action) => ({
    ...state,
    isApplicationSettingsGroupExists: action.isExists,
  })),
  on(MepGridViewsActions.setIsGridUpdated, (state, action) => ({
    ...state,
    gridViewUpdated: action.isUpdated,
  })),
  on(MepGridViewsActions.deleteMepGridViewSuccess, (state, action) => {
    const views: View[] = cloneDeep(state.views);
    const indexToDelete = views.findIndex((view) => view.id === action.deletedViewId);
    const deletedView = views[indexToDelete];
    views.splice(indexToDelete, 1);

    return {
      ...state,
      views,
      selectedView: views[0],
      deletedView,
    };
  }),
  on(MepGridViewsActions.clearCreatedView, (state) => ({
    ...state,
    createdView: null,
  })),
);

export function mepGridViewsReducer(state: ViewsState | undefined, action: Action) {
  return reducer(state, action);
}
