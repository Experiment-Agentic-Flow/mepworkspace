import { createReducer, on } from '@ngrx/store';
import * as HomePageActions from './home-page.actions';

export const HOME_PAGE_FEATURE_KEY = 'homePage';

export interface HomePageState {}

export interface HomePagePartialState {
  readonly [HOME_PAGE_FEATURE_KEY]: HomePageState;
}

export const initialState: HomePageState = {
  // Define the initial state properties here
};

const emptyStateCopy: HomePageState = {
  // Define the properties for the empty state copy here
};

const emptyPaginatedState = {
  items: [],
  itemCount: null,
  totalPages: null,
  totalItems: null,
  pageNumber: null,
  pageSize: null,
  loading: false,
};

export const homePageReducer = createReducer(
  initialState,
  on(HomePageActions.updateHomePageState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  }))
);
