import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PRODUCT_FEATURE_KEY, ProductState } from './product.reducer';

export const selectProductState = createFeatureSelector<ProductState>(PRODUCT_FEATURE_KEY);

export const selectProductDetails = createSelector(selectProductState, (state) => state.productDetails);

export const selectProductDetailsLoading = createSelector(selectProductState, (state) => state.loading);

export const selectProductDetailsError = createSelector(selectProductState, (state) => state.errorMessage);

export const productQuery = {
  selectProductDetails,
  selectProductDetailsLoading,
  selectProductDetailsError,
};
