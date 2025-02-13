import { createReducer, on } from '@ngrx/store';
import { CategoriesData } from '@hcworkspace/vendorweb3d/homepage/model';
import * as HomePageActions from './homepage.actions';

export const HOMEPAGE_FEATURE_KEY = 'homepage';

export interface HomePageState {
  categoriesData: CategoriesData;
  loading: boolean;
  errorMessage: any;
}

export interface HomePagePartialState {
  readonly [HOMEPAGE_FEATURE_KEY]: HomePageState;
}

export const initialState: HomePageState = {
  categoriesData: {
    itemCount: null,
    totalPages: null,
    totalItems: null,
    items: [],
    pageNumber: null,
    pageSize: null,
  },
  loading: false,
  errorMessage: null,
};

const emptyStateCopy: HomePageState = {
  categoriesData: {
    itemCount: null,
    totalPages: null,
    totalItems: null,
    items: [],
    pageNumber: null,
    pageSize: null,
  },
  loading: false,
  errorMessage: null,
};

export const homePageReducer = createReducer(
  initialState,
  on(HomePageActions.loadCategories, (state, { pageNum, pageSize, apiVer }) => {
    return {
      ...state,
      loading: true,
    };
  }),
  on(HomePageActions.loadCategoriesSuccess, (state, { categoriesData }) => {
    return {
      ...state,
      loading: false,
      categoriesData,
    };
  }),
  on(HomePageActions.loadCategoriesFailure, (state, { errorMessage }) => {
    return {
      ...state,
      loading: false,
      errorMessage,
    };
  }),
  on(HomePageActions.resetState, () => {
    return emptyStateCopy;
  })
);
