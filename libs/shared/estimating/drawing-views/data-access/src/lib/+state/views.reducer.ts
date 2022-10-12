import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as ViewsActions from './views.actions';

export const VIEWS_FEATURE_KEY = 'views';

export interface ViewsState {
  loaded: boolean; // has the Views list been loaded
  views: View[];
}

export interface ViewsPartialState {
  readonly [VIEWS_FEATURE_KEY]: ViewsState;
}

export const initialState: ViewsState = {
  // set initial required properties
  loaded: false,
  views: [],
};

const viewsReducer = createReducer(
  initialState,
  on(ViewsActions.loadViews, (state) => ({ ...state, loaded: false })),
  on(ViewsActions.loadViewsSuccess, (state, { views }) => ({ ...state, loaded: true, views: views })),
  on(ViewsActions.createPinnedViewSuccess, (state, { view }) => ({ ...state, views: [...state.views, view] })),
  on(ViewsActions.createLinkedViewSuccess, (state, { linkedViews }) => ({
    ...state,
    views: [...state.views, ...linkedViews],
  })),
  on(ViewsActions.deletePinnedViewSuccess, (state, { viewId }) => ({
    ...state,
    loaded: true,
    views: state.views.filter((v) => v.id !== viewId),
  }))
);

export function reducer(state: ViewsState | undefined, action: Action) {
  return viewsReducer(state, action);
}
