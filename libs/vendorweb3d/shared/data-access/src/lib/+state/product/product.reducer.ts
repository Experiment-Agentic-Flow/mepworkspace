import { createReducer, on } from '@ngrx/store';
import { ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';
import * as ProductActions from './product.actions';

export const PRODUCT_FEATURE_KEY = 'product';

export interface ProductState {
  productDetails: ProductDetails;
  loading: boolean;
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
    alternativeManufName: null,
    brand: null,
    path: null,
    downloadPath: {
      advanced: null,
      basic: null
    },
    productLine: null,
  },
  loading: false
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
    alternativeManufName: null,
    brand: null,
    path: null,
    downloadPath: {
      advanced: null,
      basic: null
    },
    productLine: null,
  },
  loading: false
};

export const productReducer = createReducer(
  initialState,
  on(ProductActions.updateProductState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),
  on(ProductActions.loadProductDetails, (state) => {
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
  on(ProductActions.loadProductDetailsFailure, (state) => {
    return {
      ...state,
      loading: false
    };
  }),
  on(ProductActions.resetState, () => {
    return emptyStateCopy;
  })
);
