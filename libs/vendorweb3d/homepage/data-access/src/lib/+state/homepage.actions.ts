import { createAction, props } from '@ngrx/store';
import { CategoriesData } from '@hcworkspace/vendorweb3d/homepage/model';
import { HomePageState } from './homepage.reducer';

export const homePageEffectsInit = createAction('[Home Page] Init');
export const updateHomePageState = createAction('[Home Page] Update State', props<{ restoredState: HomePageState }>());
export const resetState = createAction('[Home Page] Reset Home Page State');

export const loadCategories = createAction(
  '[Categories] Load Categories',
  props<{ pageNum: number; pageSize: number; apiVer: string }>()
);

export const loadCategoriesSuccess = createAction(
  '[Categories] Load Categories Success',
  props<{
    categoriesData: CategoriesData;
  }>()
);

export const loadCategoriesFailure = createAction(
  '[Categories] Load Categories Failure',
  props<{
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    errorMessage: any;
  }>()
);
