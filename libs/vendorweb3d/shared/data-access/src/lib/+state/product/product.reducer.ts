import { createReducer, on } from '@ngrx/store';
import { ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';
import * as ProductActions from './product.actions';

export const PRODUCT_FEATURE_KEY = 'product';

export interface ProductState {
  productDetails: ProductDetails;
  loading: boolean;
  errorMessage: any;
}

export interface ProductPartialState {
  readonly [PRODUCT_FEATURE_KEY]: ProductState;
}

export const initialState: ProductState = {
  productDetails: {
    description: null,
    files: [],
    id: null,
    image: null,
    isFergusonApproved: null,
    material: null,
    manufacturer: null,
    path: null,
    productLine: null,
  },
  loading: false,
  errorMessage: null,
};

const emptyStateCopy: ProductState = {
  productDetails: {
    description: null,
    files: [],
    id: null,
    image: null,
    isFergusonApproved: null,
    material: null,
    manufacturer: null,
    path: null,
    productLine: null,
  },
  loading: false,
  errorMessage: null,
};

export const productReducer = createReducer(
  initialState,
  on(ProductActions.updateProductState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),
  on(ProductActions.loadProductDetails, (state, { productId }) => {
    return {
      ...state,
      loading: true,
    };
  }),
  on(ProductActions.loadProductDetailsSuccess, (state, { productDetails }) => {
    return {
      ...state,
      loading: false,
      productDetails,
    };
  }),
  on(ProductActions.loadProductDetailsFailure, (state, { errorMessage }) => {
    return {
      ...state,
      loading: false,
      errorMessage,
    };
  }),
  on(ProductActions.resetState, () => {
    return emptyStateCopy;
  })
);
