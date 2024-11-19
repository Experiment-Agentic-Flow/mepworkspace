import { createAction, props } from '@ngrx/store';
import { CategoriesData } from '@hcworkspace/vendorweb3d/homepage/model';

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
    errorMessage: any;
  }>()
);
