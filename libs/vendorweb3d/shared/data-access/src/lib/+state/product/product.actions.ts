import { createAction, props } from '@ngrx/store';
import { ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';
import { ProductState } from './product.reducer';

export const productEffectsInit = createAction('[ProductDetails] Init');
export const updateProductState = createAction(
  '[ProductDetails] Update State',
  props<{ restoredState: ProductState }>()
);
export const resetState = createAction('[ProductDetails] Reset Product Details State');

export const loadProductDetails = createAction(
  '[ProductDetails] Load Product Details',
  props<{ productId: number | string }>()
);

export const loadProductDetailsSuccess = createAction(
  '[ProductDetails] Load Product Details Success',
  props<{
    productDetails: ProductDetails;
  }>()
);

export const loadProductDetailsFailure = createAction(
  '[ProductDetails] Load Product Details Failure',
  props<{
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    errorMessage: any;
  }>()
);
