import { createAction, props } from '@ngrx/store';
import { ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';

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
    errorMessage: any;
  }>()
);
