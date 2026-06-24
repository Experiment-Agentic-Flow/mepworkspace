import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { Action, createReducer, on } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import * as GridViewsActions from './grid-views.actions';

export const GRID_VIEWS_FEATURE_KEY = 'gridViews';

// Per-grid state slice
export interface GridViewsSlice {
  views: View[];
  selectedViewId: string;
  gridViewUpdated: boolean;
  isApplicationSettingsGroupExists: boolean | undefined;
  defaultView?: View;
}

// Feature state: global dialog flag + per-grid slices
export interface ViewsState {
  createViewPopupVisible: boolean;
  grids: Record<string, GridViewsSlice>;
}

export interface GridViewsPartialState {
  readonly [GRID_VIEWS_FEATURE_KEY]: ViewsState;
}

export const initialGridViewsSlice: GridViewsSlice = {
  views: [],
  selectedViewId: '',
  gridViewUpdated: false,
  isApplicationSettingsGroupExists: undefined,
};

export const initialGridViewsState: ViewsState = {
  createViewPopupVisible: false,
  grids: {},
};

// The gridId ?? '' contract:
// LC3D dispatches with gridId = undefined -> state slot key = '' -> backward-compat.
// HCUI dispatches with gridId = 'bid-breakdown-grid' -> dedicated slot.
function getOrInitSlice(state: ViewsState, gridId: string | undefined): GridViewsSlice {
  return state.grids[gridId ?? ''] ?? { ...initialGridViewsSlice };
}

const reducer = createReducer(
  initialGridViewsState,

  on(GridViewsActions.showCreateViewDialog, (state, { show }) => ({
    ...state,
    createViewPopupVisible: show,
  })),

  on(GridViewsActions.getAllGridViews, (state, { gridId }) => ({
    ...state,
    grids: { ...state.grids, [gridId ?? '']: { ...getOrInitSlice(state, gridId), gridViewUpdated: false } },
  })),

  on(GridViewsActions.getAllGridViewsSuccess, (state, { gridId, views }) => ({
    ...state,
    grids: { ...state.grids, [gridId ?? '']: { ...getOrInitSlice(state, gridId), views } },
  })),

  on(GridViewsActions.saveGridViewSuccess, (state, { gridId, view }) => {
    const slice = getOrInitSlice(state, gridId);
    return {
      ...state,
      grids: { ...state.grids, [gridId ?? '']: { ...slice, views: [...slice.views, view], selectedViewId: view.id } },
    };
  }),

  on(GridViewsActions.updateGridView, (state, { gridId }) => ({
    ...state,
    grids: { ...state.grids, [gridId ?? '']: { ...getOrInitSlice(state, gridId), gridViewUpdated: false } },
  })),

  on(GridViewsActions.updateGridViewSuccess, (state, { gridId, view }) => {
    const slice = getOrInitSlice(state, gridId);
    const views: View[] = cloneDeep(slice.views);
    const idx = views.findIndex((v) => v.id === view.id);
    views[idx] = view;
    return {
      ...state,
      grids: { ...state.grids, [gridId ?? '']: { ...slice, views, selectedViewId: view.id, gridViewUpdated: true } },
    };
  }),

  on(GridViewsActions.setSelectedView, (state, { gridId, view }) => ({
    ...state,
    grids: { ...state.grids, [gridId ?? '']: { ...getOrInitSlice(state, gridId), selectedViewId: view.id } },
  })),

  on(GridViewsActions.checkAppSettingsGroupExists, (state, { gridId }) => ({
    ...state,
    grids: {
      ...state.grids,
      [gridId ?? '']: { ...getOrInitSlice(state, gridId), isApplicationSettingsGroupExists: undefined },
    },
  })),

  on(GridViewsActions.applicationSettingsGroupCheckSuccess, (state, { gridId, isExists }) => {
    const slice = getOrInitSlice(state, gridId);
    return {
      ...state,
      grids: {
        ...state.grids,
        [gridId ?? '']: {
          ...slice,
          isApplicationSettingsGroupExists: isExists,
          ...(isExists ? {} : { views: [] }),
        },
      },
    };
  }),

  on(GridViewsActions.setIsGridUpdated, (state, { gridId, isUpdated }) => ({
    ...state,
    grids: { ...state.grids, [gridId ?? '']: { ...getOrInitSlice(state, gridId), gridViewUpdated: isUpdated } },
  })),

  on(GridViewsActions.deleteGridViewSuccess, (state, { gridId, deletedView }) => {
    const slice = getOrInitSlice(state, gridId);
    const views: View[] = cloneDeep(slice.views).filter((v) => v.id !== deletedView.id);
    return {
      ...state,
      grids: {
        ...state.grids,
        [gridId ?? '']: {
          ...slice,
          views,
          selectedViewId: slice.defaultView?.id ?? views[0]?.id ?? '',
        },
      },
    };
  }),

  on(GridViewsActions.setDefaultView, (state, { gridId, defaultView }) => ({
    ...state,
    grids: { ...state.grids, [gridId ?? '']: { ...getOrInitSlice(state, gridId), defaultView } },
  }))
);

export function gridViewsReducer(state: ViewsState | undefined, action: Action) {
  return reducer(state, action);
}
